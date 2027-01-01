import type { Response } from 'express';
import { SERVER_CONFIG, SUPPORTED_CHANNEL_IDS } from './config.js';
import {
  normalizeDiscordMessage,
  getCachedMessages,
  upsertCachedMessage,
  removeCachedMessage,
  fetchChannelMessages,
  fetchDiscordCommunityStats,
  setGatewayGuildSnapshot,
  applyGatewayVoiceStateUpdate,
  upsertGatewayChannel,
  deleteGatewayChannel,
  updateGatewayPresenceCache,
  buildLiveVoiceSalonsFromGateway,
  adjustGatewayMemberCount,
  buildFreshStatsFromCache,
} from './discordRest.js';
import {
  fetchLiveManagementTeam,
  MANAGEMENT_USER_IDS,
  setGatewayLiveState,
  updateMemberPresenceFromGateway,
  updateMemberProfileFromGateway,
} from './managementService.js';
import { recordMemberActivity } from './db.js';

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

// Full intents for live presence, member profile events, voice & messages
// GUILDS (1) | GUILD_MEMBERS (2) | GUILD_VOICE_STATES (128) | GUILD_PRESENCES (256) | GUILD_MESSAGES (512) | MESSAGE_CONTENT (32768)
const FULL_GATEWAY_INTENTS = (1 << 0) | (1 << 1) | (1 << 7) | (1 << 8) | (1 << 9) | (1 << 15);
const STANDARD_GATEWAY_INTENTS = (1 << 0) | (1 << 7) | (1 << 9);
let useStandardIntentsOnly = false;

// Set of connected Server-Sent Events (SSE) clients (global + per-IP capped against DDoS)
const MAX_SSE_CLIENTS = 200;
const MAX_SSE_PER_IP = 5;
const sseClients = new Set<Response>();
const sseCountByIp = new Map<string, number>();

function writeSseSafe(res: Response, payload: string): boolean {
  if (res.writableEnded || res.destroyed) {
    sseClients.delete(res);
    return false;
  }
  try {
    res.write(payload);
    return true;
  } catch {
    sseClients.delete(res);
    return false;
  }
}

export function addSseClient(res: Response, clientIp = 'unknown'): boolean {
  if (sseClients.size >= MAX_SSE_CLIENTS) {
    console.warn(`[Security][SSE] Rejected SSE client; global capacity reached (${MAX_SSE_CLIENTS})`);
    return false;
  }
  const currentIpCount = sseCountByIp.get(clientIp) || 0;
  if (currentIpCount >= MAX_SSE_PER_IP) {
    console.warn(`[Security][SSE] Rejected SSE client; per-IP limit (${MAX_SSE_PER_IP}) reached for ${clientIp}`);
    return false;
  }

  sseCountByIp.set(clientIp, currentIpCount + 1);

  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });

  sseClients.add(res);
  // Send initial connection handshake
  writeSseSafe(res, `data: ${JSON.stringify({ type: 'status', data: status })}\n\n`);

  // Deliver current community stats immediately upon SSE connection
  fetchDiscordCommunityStats()
    .then((stats) => {
      writeSseSafe(res, `data: ${JSON.stringify({ type: 'community:stats', data: stats })}\n\n`);
    })
    .catch(() => {});

  // Deliver current management team data immediately upon SSE connection
  fetchLiveManagementTeam()
    .then((data) => {
      writeSseSafe(res, `data: ${JSON.stringify({ type: 'management:team', data: data.team })}\n\n`);
    })
    .catch(() => {});

  // Deliver exact live voice salons (open + locked only, hidden excluded) immediately
  writeSseSafe(res, `data: ${JSON.stringify({ type: 'voice:salons', data: buildLiveVoiceSalonsFromGateway() })}\n\n`);

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    sseClients.delete(res);
    const left = (sseCountByIp.get(clientIp) || 1) - 1;
    if (left <= 0) {
      sseCountByIp.delete(clientIp);
    } else {
      sseCountByIp.set(clientIp, left);
    }
  };
  res.on('close', cleanup);
  res.on('error', cleanup);
  return true;
}

export function broadcastSse(event: { type: string; channelId?: string; [key: string]: any }): void {
  const payload = `data: ${JSON.stringify(event)}\n\n`;
  for (const client of sseClients) {
    writeSseSafe(client, payload);
  }
}

// Throttled broadcaster so bursts of voice/channel events stay ultra fast and smooth
let voiceBroadcastTimer: NodeJS.Timeout | null = null;
function scheduleVoiceBroadcast(): void {
  if (voiceBroadcastTimer || sseClients.size === 0) return;
  voiceBroadcastTimer = setTimeout(() => {
    voiceBroadcastTimer = null;
    if (sseClients.size === 0) return;
    broadcastSse({ type: 'voice:salons', data: buildLiveVoiceSalonsFromGateway() });
    const fresh = buildFreshStatsFromCache();
    if (fresh) broadcastSse({ type: 'community:stats', data: fresh });
  }, 250);
}

// Push cached/live community stats & management updates every 10s
// (Voice, presence, profile, and message updates are already pushed instantaneously by Gateway events.)
const statsPushInterval = setInterval(async () => {
  if (sseClients.size === 0) return;
  try {
    const stats = await fetchDiscordCommunityStats();
    broadcastSse({ type: 'community:stats', data: stats });
    broadcastSse({ type: 'voice:salons', data: buildLiveVoiceSalonsFromGateway() });
  } catch {
    // Ignore periodic stats error
  }

  try {
    const data = await fetchLiveManagementTeam();
    broadcastSse({ type: 'management:team', data: data.team });
  } catch {
    // Ignore periodic management error
  }
}, 10000);

// SSE Keep-Alive Heartbeat every 20 seconds
const keepAliveInterval = setInterval(() => {
  for (const client of sseClients) {
    writeSseSafe(client, ': keepalive\n\n');
  }
}, 20000);

let ws: WebSocket | null = null;
let heartbeatTimer: NodeJS.Timeout | null = null;
let reconnectTimer: NodeJS.Timeout | null = null;
let invalidSessionTimer: NodeJS.Timeout | null = null;
let awaitingHeartbeatAck = false;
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
  if (invalidSessionTimer) {
    clearTimeout(invalidSessionTimer);
    invalidSessionTimer = null;
  }
  awaitingHeartbeatAck = false;
}

function sendJson(payload: any) {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

function scheduleReconnect(delay = 5000) {
  clearTimers();
  setGatewayLiveState(false);
  if (status.state !== 'unconfigured') {
    status.state = 'disconnected';
    broadcastSse({ type: 'status', data: status });
  }

  reconnectTimer = setTimeout(() => {
    startDiscordGateway();
  }, delay);
}

export function stopDiscordGateway(): void {
  isExpectedClose = true;
  setGatewayLiveState(false);
  if (voiceBroadcastTimer) {
    clearTimeout(voiceBroadcastTimer);
    voiceBroadcastTimer = null;
  }
  clearInterval(statsPushInterval);
  clearInterval(keepAliveInterval);
  clearTimers();
  if (ws) {
    try {
      ws.onopen = null;
      ws.onmessage = null;
      ws.onerror = null;
      ws.onclose = null;
      ws.close(1000, 'Server shutdown');
    } catch {
      // Ignore cleanup error
    }
    ws = null;
  }
  for (const client of sseClients) {
    try {
      client.end();
    } catch {
      // Ignore end error
    }
  }
  sseClients.clear();
}

export function startDiscordGateway(): void {
  if (!SERVER_CONFIG.botToken) {
    status.state = 'unconfigured';
    status.error = 'DISCORD_BOT_TOKEN is not configured in .env';
    return;
  }

  isExpectedClose = false;
  clearTimers();
  if (ws) {
    try {
      ws.onopen = null;
      ws.onmessage = null;
      ws.onerror = null;
      ws.onclose = null;
      ws.close();
    } catch {
      // Ignore cleanup error
    }
    ws = null;
  }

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
        case 1: {
          // Opcode 1: Server-requested heartbeat
          sendJson({ op: 1, d: lastSequence });
          break;
        }

        case 10: {
          // Opcode 10: HELLO -> Setup heartbeats & identify
          const heartbeatInterval = d.heartbeat_interval;

          // Start heartbeat loop with zombie-connection detection
          awaitingHeartbeatAck = false;
          heartbeatTimer = setInterval(() => {
            if (awaitingHeartbeatAck) {
              console.warn('[DiscordGateway] Missed heartbeat ACK; reconnecting zombie socket.');
              ws?.close(4000, 'Heartbeat ACK timeout');
              return;
            }
            awaitingHeartbeatAck = true;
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
            // Identify: Include GUILD_PRESENCES (256) & GUILD_MEMBERS (2) for live Spotify & member updates
            const intents = useStandardIntentsOnly ? STANDARD_GATEWAY_INTENTS : FULL_GATEWAY_INTENTS;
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
          awaitingHeartbeatAck = false;
          status.lastHeartbeatAck = Date.now();
          break;
        }

        case 9: {
          // Opcode 9: Invalid Session -> Re-identify (clear resume state unless resumable)
          if (!d) {
            sessionId = null;
            lastSequence = null;
          }
          if (invalidSessionTimer) clearTimeout(invalidSessionTimer);
          invalidSessionTimer = setTimeout(() => {
            invalidSessionTimer = null;
            if (sessionId && lastSequence !== null) {
              sendJson({
                op: 6,
                d: {
                  token: SERVER_CONFIG.botToken,
                  session_id: sessionId,
                  seq: lastSequence,
                },
              });
            } else {
              const intents = useStandardIntentsOnly ? STANDARD_GATEWAY_INTENTS : FULL_GATEWAY_INTENTS;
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
        setGatewayLiveState(false);
        status.state = 'error';
        status.error = 'Discord rejected Bot token (4004 Authentication Failed). Check DISCORD_BOT_TOKEN.';
        broadcastSse({ type: 'status', data: status });
        return; // Don't infinite loop reconnect with bad token
      }
      // If disallowed intents (4014) - Privileged intents not enabled in Developer Portal
      if (event.code === 4014) {
        console.warn(
          '[DiscordGateway] Privileged intents (GuildPresences/GuildMembers) not enabled in Discord Developer Portal. Falling back to standard intents.'
        );
        status.error =
          'Privileged intents (GuildPresences) not enabled in Discord Developer Portal. Enable them at discord.com/developers/applications.';
        useStandardIntentsOnly = true;
        scheduleReconnect(5000);
        return;
      }
      scheduleReconnect(5000);
    }
  };

  ws.onerror = () => {
    status.state = 'error';
    status.error = 'WebSocket connection error';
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
      setGatewayLiveState(!useStandardIntentsOnly);
      broadcastSse({ type: 'status', data: status });

      // Trigger initial management profile & presence refresh
      fetchLiveManagementTeam(true)
        .then((m) => broadcastSse({ type: 'management:team', data: m.team }))
        .catch(() => {});

      // Pre-warm all 4 public channels so visitors get instant ~1ms message history
      Promise.allSettled(
        SUPPORTED_CHANNEL_IDS.map((chId) => fetchChannelMessages(chId, 50, true))
      ).catch(() => {});
      break;
    }

    case 'GUILD_CREATE': {
      // Seed exact guild member count, channels (with @everyone overwrites), voice states & presences
      if (data.id === SERVER_CONFIG.guildId) {
        setGatewayGuildSnapshot(
          typeof data.member_count === 'number' ? data.member_count : null,
          Array.isArray(data.voice_states) ? data.voice_states : [],
          Array.isArray(data.channels) ? data.channels : [],
          Array.isArray(data.members) ? data.members : [],
          Array.isArray(data.presences) ? data.presences : []
        );
        fetchDiscordCommunityStats(true)
          .then((stats) => {
            broadcastSse({ type: 'community:stats', data: stats });
            broadcastSse({ type: 'voice:salons', data: buildLiveVoiceSalonsFromGateway() });
          })
          .catch(() => {});
      }

      // Ingest live presences dispatched on initial guild connection
      if (Array.isArray(data.presences)) {
        for (const p of data.presences) {
          if (p.user?.id) {
            const updated = updateMemberPresenceFromGateway(p.user.id, p);
            if (updated) {
              broadcastSse({ type: 'management:update', member: updated });
            }
          }
        }
      }

      // Explicitly request exact live profiles + presences + activities for ALL 8 management members
      // (OP 8 works even on 40k+ member guilds where GUILD_CREATE omits offline/non-chunked members!)
      if (data.id === SERVER_CONFIG.guildId && !useStandardIntentsOnly) {
        sendJson({
          op: 8,
          d: {
            guild_id: SERVER_CONFIG.guildId,
            user_ids: MANAGEMENT_USER_IDS,
            presences: true,
          },
        });
      }
      break;
    }

    case 'GUILD_MEMBERS_CHUNK': {
      if (data.guild_id === SERVER_CONFIG.guildId) {
        if (Array.isArray(data.members)) {
          for (const m of data.members) {
            if (m?.user?.id) {
              const updated = updateMemberProfileFromGateway(m.user.id, {
                nick: m.nick ?? null,
                avatar: m.avatar ?? null,
                isGuildAvatar: Boolean(m.avatar),
                guildId: SERVER_CONFIG.guildId,
                banner: m.banner ?? null,
                isGuildBanner: Boolean(m.banner),
                avatar_decoration_data: m.avatar_decoration_data || null,
                user: m.user,
              });
              if (updated) {
                broadcastSse({ type: 'management:update', member: updated });
              }
            }
          }
        }
        if (Array.isArray(data.presences)) {
          for (const p of data.presences) {
            if (p?.user?.id) {
              updateGatewayPresenceCache(p.user.id, p.status);
              const updated = updateMemberPresenceFromGateway(p.user.id, p);
              if (updated) {
                broadcastSse({ type: 'management:update', member: updated });
              }
            }
          }
        }
      }
      break;
    }

    case 'GUILD_MEMBER_ADD': {
      if (data.guild_id === SERVER_CONFIG.guildId) {
        adjustGatewayMemberCount(1);
        const fresh = buildFreshStatsFromCache();
        if (fresh) broadcastSse({ type: 'community:stats', data: fresh });
      }
      break;
    }

    case 'GUILD_MEMBER_REMOVE': {
      if (data.guild_id === SERVER_CONFIG.guildId) {
        adjustGatewayMemberCount(-1);
        const fresh = buildFreshStatsFromCache();
        if (fresh) broadcastSse({ type: 'community:stats', data: fresh });
      }
      break;
    }

    case 'RESUMED': {
      status.state = 'connected';
      setGatewayLiveState(!useStandardIntentsOnly);
      broadcastSse({ type: 'status', data: status });
      break;
    }

    case 'MESSAGE_CREATE': {
      // Record 24h activity for active human chatters (no message content stored)
      if (data.author && !data.author.bot) {
        recordMemberActivity(
          data.author.id,
          data.author.global_name || data.author.username,
          data.author.avatar
            ? `https://cdn.discordapp.com/avatars/${data.author.id}/${data.author.avatar}.png`
            : null,
          'message',
          false
        );
      }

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

    case 'CHANNEL_CREATE':
    case 'CHANNEL_UPDATE': {
      if (data.guild_id === SERVER_CONFIG.guildId) {
        upsertGatewayChannel(data);
        scheduleVoiceBroadcast();
      }
      break;
    }

    case 'CHANNEL_DELETE': {
      if (data.guild_id === SERVER_CONFIG.guildId && data.id) {
        deleteGatewayChannel(data.id);
        scheduleVoiceBroadcast();
      }
      break;
    }

    case 'VOICE_STATE_UPDATE': {
      // Keep exact real-time voice salons & visible VC count in sync instantaneously
      if (data.guild_id === SERVER_CONFIG.guildId && data.user_id) {
        applyGatewayVoiceStateUpdate(data.user_id, data.channel_id || null, data);
        scheduleVoiceBroadcast();
      }

      // Record 24h activity for voice salon participants
      if (data.user_id && data.member?.user && !data.member.user.bot) {
        recordMemberActivity(
          data.user_id,
          data.member.user.global_name || data.member.user.username,
          data.member.user.avatar
            ? `https://cdn.discordapp.com/avatars/${data.user_id}/${data.member.user.avatar}.png`
            : null,
          'voice',
          false
        );
      }
      break;
    }

    case 'PRESENCE_UPDATE': {
      if (data.user?.id) {
        updateGatewayPresenceCache(data.user.id, data.status);
        const updated = updateMemberPresenceFromGateway(data.user.id, data);
        if (updated) {
          broadcastSse({
            type: 'management:update',
            member: updated,
          });
        }
      }
      break;
    }

    case 'GUILD_MEMBER_UPDATE': {
      if (data.user?.id) {
        const updated = updateMemberProfileFromGateway(data.user.id, {
          nick: data.nick ?? null,
          avatar: data.avatar ?? null,
          isGuildAvatar: Boolean(data.avatar),
          guildId: data.guild_id || SERVER_CONFIG.guildId,
          banner: data.banner ?? null,
          isGuildBanner: Boolean(data.banner),
          avatar_decoration_data: data.avatar_decoration_data || null,
          user: data.user,
        });
        if (updated) {
          broadcastSse({
            type: 'management:update',
            member: updated,
          });
        }
      }
      break;
    }

    case 'USER_UPDATE': {
      if (data.id) {
        const updated = updateMemberProfileFromGateway(data.id, {
          user: data,
        });
        if (updated) {
          broadcastSse({
            type: 'management:update',
            member: updated,
          });
        }
      }
      break;
    }

    case 'MESSAGE_UPDATE': {
      const channelId = data.channel_id;
      if (SUPPORTED_CHANNEL_IDS.includes(channelId)) {
        // Discord MESSAGE_UPDATE events can be partial (e.g. embeds only without author/content)
        const existing = getCachedMessages(channelId).find((m) => m.id === data.id);
        let normalized;
        if (!data.author && existing) {
          const mergedRaw = {
            id: existing.id,
            channel_id: channelId,
            author: existing.author,
            content: data.content !== undefined ? data.content : existing.content,
            timestamp: existing.timestamp,
            edited_timestamp: data.edited_timestamp || existing.editedTimestamp,
            attachments: data.attachments !== undefined ? data.attachments : existing.attachments,
            embeds: data.embeds !== undefined ? data.embeds : existing.embeds,
          };
          normalized = normalizeDiscordMessage(mergedRaw);
          // Preserve already-resolved avatar URL
          normalized.author = existing.author;
        } else {
          normalized = normalizeDiscordMessage(data);
        }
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
