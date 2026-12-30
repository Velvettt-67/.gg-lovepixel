import type { Request, Response, NextFunction } from 'express';
import { SERVER_CONFIG } from './config.js';

interface RateBucket {
  count: number;
  resetAt: number;
}

const MAX_DEFAULT_BUCKETS = 10_000;
const TICKET_ID_RE = /^tick_[a-f0-9]{16}$/;
const SNOWFLAKE_RE = /^\d{17,20}$/;

export function getClientIp(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

export function isValidTicketId(id: string): boolean {
  return TICKET_ID_RE.test(id);
}

export function isValidSnowflake(id: string): boolean {
  return SNOWFLAKE_RE.test(id);
}

/**
 * Strip configured secrets from any string before logging or returning diagnostics.
 */
export function redactSecrets(input: string): string {
  let out = input;
  if (SERVER_CONFIG.botToken) {
    out = out.split(SERVER_CONFIG.botToken).join('[REDACTED_BOT_TOKEN]');
  }
  if (SERVER_CONFIG.clientSecret) {
    out = out.split(SERVER_CONFIG.clientSecret).join('[REDACTED_CLIENT_SECRET]');
  }
  return out;
}

export interface MemoryRateLimiterOptions {
  name: string;
  max: number;
  windowMs: number;
  maxBuckets?: number;
  skip?: (req: Request) => boolean;
}

/**
 * Lightweight, bounded-memory per-IP rate limiter for Express routes.
 * Prevents flooding and OOM attacks without adding SQLite write load on read endpoints.
 */
export function createMemoryRateLimiter(opts: MemoryRateLimiterOptions) {
  const buckets = new Map<string, RateBucket>();
  const maxBuckets = opts.maxBuckets ?? MAX_DEFAULT_BUCKETS;
  let lastLogAt = 0;

  // Periodic sweep of expired buckets (unref so it never blocks graceful shutdown)
  const sweepTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= now) {
        buckets.delete(key);
      }
    }
  }, Math.max(opts.windowMs, 30_000));
  sweepTimer.unref();

  return (req: Request, res: Response, next: NextFunction): void => {
    if (opts.skip?.(req)) {
      next();
      return;
    }

    const now = Date.now();
    const ip = getClientIp(req);
    let bucket = buckets.get(ip);

    if (!bucket || bucket.resetAt <= now) {
      // Bound map growth under distributed random-IP floods
      if (buckets.size >= maxBuckets) {
        for (const [key, b] of buckets) {
          if (b.resetAt <= now) buckets.delete(key);
        }
        if (buckets.size >= maxBuckets) {
          const oldestKey = buckets.keys().next().value;
          if (oldestKey !== undefined) buckets.delete(oldestKey);
        }
      }
      bucket = { count: 1, resetAt: now + opts.windowMs };
      buckets.set(ip, bucket);
    } else {
      bucket.count += 1;
    }

    const remaining = Math.max(0, opts.max - bucket.count);
    res.setHeader('X-RateLimit-Limit', String(opts.max));
    res.setHeader('X-RateLimit-Remaining', String(remaining));

    if (bucket.count > opts.max) {
      const retryAfterSec = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));

      // Throttle security log lines so a flood cannot exhaust disk space
      if (now - lastLogAt > 5_000) {
        lastLogAt = now;
        console.warn(`[Security][RateLimit:${opts.name}] Blocked IP ${ip} (retry in ${retryAfterSec}s)`);
      }

      res.status(429).json({
        error: `Too many requests. Please try again in ${retryAfterSec}s.`,
      });
      return;
    }

    next();
  };
}
