import express, { type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { SERVER_CONFIG } from './config.js';
import { closeDb } from './db.js';
import { authRouter } from './routes/auth.js';
import { discordRouter } from './routes/discord.js';
import { supportRouter } from './routes/support.js';
import { startDiscordGateway, stopDiscordGateway } from './discordGateway.js';
import { createMemoryRateLimiter } from './security.js';

const app = express();
app.disable('x-powered-by');
if (SERVER_CONFIG.trustProxy) {
  app.set('trust proxy', 1);
}

// Explicit CORS allowlist (never reflect arbitrary origins with credentials)
export const allowedOrigins = new Set<string>([
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
  ...SERVER_CONFIG.allowedOrigins,
]);
try {
  allowedOrigins.add(new URL(SERVER_CONFIG.redirectUri).origin);
} catch {
  // Ignore invalid redirectUri format
}

app.use(
  cors({
    origin(origin, callback) {
      // Allow same-origin / non-browser requests (no Origin header)
      if (!origin || allowedOrigins.has(origin.replace(/\/$/, ''))) {
        callback(null, true);
        return;
      }
      console.warn(`[Security] Blocked CORS request from disallowed origin: ${origin}`);
      callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
  })
);

// Security response headers for all API endpoints
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
  if (SERVER_CONFIG.nodeEnv === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

// Anti-DDoS global API rate limiter (fast bounded in-memory map, skips SSE stream)
app.use(
  '/api',
  createMemoryRateLimiter({
    name: 'global',
    max: 120,
    windowMs: 60_000,
    skip: (req) => req.path === '/discord/events',
  })
);

// Stricter rate limit on auth endpoints to block OAuth flooding
app.use(
  '/api/auth',
  createMemoryRateLimiter({
    name: 'auth',
    max: 25,
    windowMs: 60_000,
  })
);

app.use(cookieParser());
app.use(express.json({ limit: '100kb' }));

// Mount API routes
app.use('/api/auth', authRouter);
app.use('/api/discord', discordRouter);
app.use('/api/support', supportRouter);

// Base API endpoint
app.get('/api', (_req, res) => {
  res.json({
    status: 'healthy',
    message: 'LovePixels API Server is running',
  });
});

// Health check endpoint (minimal metadata in production)
app.get('/api/health', (_req, res) => {
  if (SERVER_CONFIG.nodeEnv === 'production') {
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
    });
    return;
  }
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    environment: SERVER_CONFIG.nodeEnv,
    guildId: SERVER_CONFIG.guildId,
  });
});

// Unknown API route handler (clean JSON 404, no Express HTML fingerprint)
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Endpoint not found.' });
});

// Graceful error handling (e.g. malformed JSON bodies or oversized payloads)
app.use((err: Error & { status?: number; type?: string }, _req: Request, res: Response, _next: NextFunction) => {
  const status = typeof err.status === 'number' ? err.status : 500;
  if (status >= 500) {
    console.error('[LovePixels Server] Unhandled error:', err.message);
  }
  res.status(status).json({
    error: status === 400 ? 'Invalid request payload.' : status === 413 ? 'Request payload too large.' : 'Internal server error.',
  });
});

const server = app.listen(SERVER_CONFIG.port, () => {
  console.log(`[LovePixels Server] Backend listening on port ${SERVER_CONFIG.port}`);
  console.log(`[LovePixels Server] Guild ID: ${SERVER_CONFIG.guildId}`);

  // Initiate real Discord Gateway WebSocket client
  startDiscordGateway();
});

// Slowloris & abusive HTTP connection timeouts
server.headersTimeout = 15_000;
server.requestTimeout = 20_000;
server.keepAliveTimeout = 65_000;
server.maxHeadersCount = 64;

// Graceful shutdown handling
let shuttingDown = false;
function shutdown(signal: string) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`[LovePixels Server] Received ${signal}, shutting down gracefully...`);
  stopDiscordGateway();
  server.close(() => {
    closeDb();
    process.exit(0);
  });
  setTimeout(() => {
    closeDb();
    process.exit(0);
  }, 3000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
