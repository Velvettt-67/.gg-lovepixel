type SseListener = (event: Record<string, any>) => void;

// Shared multiplexed Server-Sent Events (SSE) client.
// Prevents opening multiple concurrent EventSource streams per tab
// (which can exhaust HTTP/1.1's 6-connection-per-origin limit on localhost).
class DiscordEventStream {
  private es: EventSource | null = null;
  private listeners = new Set<SseListener>();
  private retryTimer: ReturnType<typeof setTimeout> | null = null;
  private retryDelay = 3000;
  private latestFrames = new Map<string, Record<string, any>>();

  subscribe(listener: SseListener): () => void {
    this.listeners.add(listener);

    // Immediately replay cached snapshot frames so UI doesn't flash on route switch
    for (const frame of this.latestFrames.values()) {
      try {
        listener(frame);
      } catch {
        // Ignore subscriber error during replay
      }
    }

    this.ensureConnected();

    return () => {
      this.listeners.delete(listener);
      if (this.listeners.size === 0) {
        this.disconnect();
      }
    };
  }

  private ensureConnected(): void {
    if (typeof window === 'undefined' || !('EventSource' in window)) return;
    if (this.es || this.retryTimer) return;

    try {
      const es = new EventSource('/api/discord/events');
      this.es = es;

      es.onopen = () => {
        this.retryDelay = 3000;
      };

      es.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data);
          if (parsed && typeof parsed.type === 'string') {
            if (
              parsed.type === 'status' ||
              parsed.type === 'community:stats' ||
              parsed.type === 'management:team' ||
              parsed.type === 'voice:salons'
            ) {
              this.latestFrames.set(parsed.type, parsed);
            }
            for (const listener of this.listeners) {
              try {
                listener(parsed);
              } catch {
                // Keep broadcasting to remaining listeners
              }
            }
          }
        } catch {
          // Ignore malformed/keepalive frames
        }
      };

      es.onerror = () => {
        this.closeSource();
        if (this.listeners.size > 0 && !this.retryTimer) {
          const delay = this.retryDelay;
          this.retryDelay = Math.min(this.retryDelay * 1.5, 15000);
          this.retryTimer = setTimeout(() => {
            this.retryTimer = null;
            this.ensureConnected();
          }, delay);
        }
      };
    } catch {
      if (this.listeners.size > 0 && !this.retryTimer) {
        this.retryTimer = setTimeout(() => {
          this.retryTimer = null;
          this.ensureConnected();
        }, 8000);
      }
    }
  }

  private closeSource(): void {
    if (this.es) {
      this.es.onopen = null;
      this.es.onmessage = null;
      this.es.onerror = null;
      this.es.close();
      this.es = null;
    }
  }

  private disconnect(): void {
    if (this.retryTimer) {
      clearTimeout(this.retryTimer);
      this.retryTimer = null;
    }
    this.closeSource();
  }
}

export const discordEventStream = new DiscordEventStream();
