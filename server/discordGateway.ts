import type { Response } from 'express';
import { SERVER_CONFIG, SUPPORTED_CHANNEL_IDS } from './config.js';
import {
  normalizeDiscordMessage,
  upsertCachedMessage,
  removeCachedMessage,
} from './discordRest.js';

export type GatewayConnectionState = 'unconfigured' | 'disconnected' | 'connecting' | 'connected' | 'error';

interface GatewayStatus {
  state: GatewayConnectionState;
  botUser: { id: string; username: string } | null;
  lastHeartbeatAck: number | null;
  connectedSince: number | null;
  error: string | null;
}

const status: GatewayStatus = {
  state: SERVER_CONFIG.botToken ? 'disconnected' : 'unconfigured',
  botUser: null,
  lastHeartbeatAck: null,
  connectedSince: null,
  error: null,
};

export function getGatewayStatus(): GatewayStatus {
  return { ...status };
}

// Set of connected Server-Sent Events (SSE) clients
const sseClients = new Set<Response>();

export function addSseClient(res: Response): void {
  sseClients.add(res);
  // Send initial connection handshake
  res.write(`data: ${JSON.stringify({ type: 'status', data: status })}\n\n`);

  res.on('close', () => {
    sseClients.delete(res);
  });
}

export function broadcastSse(event: { type: string; channelId?: string; [key: string]: any }): void {
  const payload = `data: ${JSON.stringify(event)}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(payload);
    } catch {
      sseClients.delete(client);
    }
  }
}

// SSE Keep-Alive Heartbeat every 20 seconds
setInterval(() => {
  for (const client of sseClients) {
    try {
      client.write(': keepalive\n\n');
    } catch {
      sseClients.delete(client);
    }
  }
}, 20000);

let ws: WebSocket | null = null;
let heartbeatTimer: NodeJS.Timeout | null = null;
let reconnectTimer: NodeJS.Timeout | null = null;
let lastSequence: number | null = null;
let sessionId: string | null = null;
let resumeGatewayUrl: string | null = null;
let isExpectedClose = false;

function clearTimers() {
  if (heartbeatTimer) {
    clearInterval(heartbeatTimer);
    heartbeatTimer = null;
  }
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
}

function sendJson(payload: any) {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

function scheduleReconnect(delay = 5000) {
  clearTimers();
  if (status.state !== 'unconfigured') {
    status.state = 'disconnected';
    broadcastSse({ type: 'status', data: status });
  }

  reconnectTimer = setTimeout(() => {
    startDiscordGateway();
  }, delay);
}

export function startDiscordGateway(): void {
  if (!SERVER_CONFIG.botToken) {
    status.state = 'unconfigured';
    status.error = 'DISCORD_BOT_TOKEN is not configured in .env';
    return;
  }

  clearTimers();
  status.state = 'connecting';
  status.error = null;
  broadcastSse({ type: 'status', data: status });

  const gatewayEndpoint = resumeGatewayUrl || 'wss://gateway.discord.gg/?v=10&encoding=json';

  try {
    ws = new WebSocket(gatewayEndpoint);
  } catch (err: any) {
    status.state = 'error';
    status.error = err.message || 'Failed to instantiate WebSocket';
    broadcastSse({ type: 'status', data: status });
    scheduleReconnect(8000);
    return;
  }

  ws.onopen = () => {
    // Gateway connection opened, waiting for Opcode 10 (HELLO)
  };

  ws.onmessage = (event) => {
    try {
      const msg = JSON.parse(event.data.toString());
      const { op, d, s, t } = msg;

      if (s !== null && s !== undefined) {
        lastSequence = s;
      }

      switch (op) {
        case 10: {
          // Opcode 10: HELLO -> Setup heartbeats & identify
          const heartbeatInterval = d.heartbeat_interval;

          // Start heartbeat loop
          heartbeatTimer = setInterval(() => {
            sendJson({ op: 1, d: lastSequence });
          }, heartbeatInterval);

          // Identify or Resume
          if (sessionId && lastSequence !== null) {
            // Resume
            sendJson({
              op: 6,
              d: {
                token: SERVER_CONFIG.botToken,
                session_id: sessionId,
                seq: lastSequence,
              },
            });
          } else {
            // Identify: Guilds (1) | GuildMessages (512) | MessageContent (32768) | GuildVoiceStates (128)
            const intents = (1 << 0) | (1 << 9) | (1 << 15) | (1 << 7);
            sendJson({
              op: 2,
              d: {
                token: SERVER_CONFIG.botToken,
                intents,
                properties: {
                  os: process.platform,
                  browser: 'lovepixels-sanctuary',
                  device: 'lovepixels-sanctuary',
                },
              },
            });
          }
          break;
        }

        case 11: {
          // Opcode 11: Heartbeat ACK
          status.lastHeartbeatAck = Date.now();
          break;
        }

        case 9: {
          // Opcode 9: Invalid Session -> Re-identify
          sessionId = null;
          lastSequence = null;
          setTimeout(() => {
            sendJson({
              op: 2,
              d: {
                token: SERVER_CONFIG.botToken,
                intents: (1 << 0) | (1 << 9) | (1 << 15) | (1 << 7),
                properties: {
                  os: process.platform,
                  browser: 'lovepixels-sanctuary',
                  device: 'lovepixels-sanctuary',
                },
              },
            });
          }, 2000);
          break;
        }

        case 7: {
          // Opcode 7: Reconnect request from Discord
          ws?.close(4000, 'Reconnecting');
          break;
        }

        case 0: {
          // Opcode 0: Dispatch event
          handleDispatchEvent(t, d);
          break;
        }
      }
    } catch {
      // Ignore parse errors on malformed payloads
    }
  };

  ws.onclose = (event) => {
    clearTimers();
    if (!isExpectedClose) {
      // If unauthorized (4004)
      if (event.code === 4004) {
        status.state = 'error';
        status.error = 'Discord rejected Bot token (4004 Authentication Failed). Check DISCORD_BOT_TOKEN.';
        broadcastSse({ type: 'status', data: status });
        return; // Don't infinite loop reconnect with bad token
      }
      scheduleReconnect(5000);
    }
  };

  ws.onerror = (err: any) => {
    status.state = 'error';
    status.error = err.message || 'WebSocket connection error';
    broadcastSse({ type: 'status', data: status });
  };
}

function handleDispatchEvent(eventType: string, data: any) {
  switch (eventType) {
    case 'READY': {
      sessionId = data.session_id;
      resumeGatewayUrl = data.resume_gateway_url || null;
      status.state = 'connected';
      status.botUser = {
        id: data.user.id,
        username: data.user.username,
      };
      status.connectedSince = Date.now();
      status.error = null;
      broadcastSse({ type: 'status', data: status });
      break;
    }

    case 'RESUMED': {
      status.state = 'connected';
      broadcastSse({ type: 'status', data: status });
      break;
    }

    case 'MESSAGE_CREATE': {
      const channelId = data.channel_id;
      if (SUPPORTED_CHANNEL_IDS.includes(channelId)) {
        const normalized = normalizeDiscordMessage(data);
        upsertCachedMessage(channelId, normalized);
        broadcastSse({
          type: 'message:create',
          channelId,
          message: normalized,
        });
      }
      break;
    }

    case 'MESSAGE_UPDATE': {
      const channelId = data.channel_id;
      if (SUPPORTED_CHANNEL_IDS.includes(channelId)) {
        const normalized = normalizeDiscordMessage(data);
        upsertCachedMessage(channelId, normalized);
        broadcastSse({
          type: 'message:update',
          channelId,
          message: normalized,
        });
      }
      break;
    }

    case 'MESSAGE_DELETE': {
      const channelId = data.channel_id;
      if (SUPPORTED_CHANNEL_IDS.includes(channelId)) {
        removeCachedMessage(channelId, data.id);
        broadcastSse({
          type: 'message:delete',
          channelId,
          messageId: data.id,
        });
      }
      break;
    }
  }
}
