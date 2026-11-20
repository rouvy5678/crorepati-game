// src/lib/supabase/realtime.ts
import { RealtimeChannel } from '@supabase/supabase-js';
import { getSupabaseBrowserClient } from './client';
import type { GameEventPayload } from '@/utils/syncEngine';

export type RealtimeConnectionStatus = 'CONNECTING' | 'CONNECTED' | 'ERROR' | 'OFFLINE';

export class RealtimeManager {
  private channel: RealtimeChannel | null = null;
  private roomPin: string = '7860';
  private eventCallback: ((event: GameEventPayload) => void) | null = null;
  private statusCallback: ((status: RealtimeConnectionStatus) => void) | null = null;
  private currentVersion: number = 0;
  private initGeneration = 0;
  private tokenRefreshInterval: ReturnType<typeof setInterval> | null = null;
  private visibilityHandler: (() => void) | null = null;

  constructor(roomPin: string = '7860') {
    this.roomPin = roomPin;
  }

  public async init(
    onEvent: (event: GameEventPayload) => void,
    onStatus?: (status: RealtimeConnectionStatus) => void,
  ) {
    const generation = ++this.initGeneration;
    this.eventCallback = onEvent;
    this.statusCallback = onStatus || null;
    const client = getSupabaseBrowserClient();
    if (!client) {
      this.statusCallback?.('OFFLINE');
      return;
    }

    this.statusCallback?.('CONNECTING');

    try {
      // Set the cookie-backed, Supabase-signed JWT before joining the private
      // channel. Relying only on the client's initial auth callback can race
      // with the unauthenticated client bootstrap and send the public API key.
      const tokenResponse = await fetch('/api/auth/realtime-token', {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (!tokenResponse.ok) throw new Error('Realtime session is not authorized.');
      const tokenResult = await tokenResponse.json();
      const accessToken = typeof tokenResult.token === 'string' ? tokenResult.token : null;
      if (!accessToken || generation !== this.initGeneration) return;
      await client.realtime.setAuth(accessToken);
      if (generation !== this.initGeneration) return;

      this.channel = client.channel(`crorepati:room:${this.roomPin}`, {
        config: {
          private: true,
          broadcast: {
            self: false, // Do not echo back to sender
            ack: true, // Surface RLS and delivery errors instead of silently dropping broadcasts.
          },
        },
      });

      this.channel
        .on('broadcast', { event: 'GAME_EVENT' }, (payload) => {
          const gameEvent = payload.payload as GameEventPayload;
          if (gameEvent && this.eventCallback) {
            // Host state changes have a monotonic revision. Guest events such as
            // FFF submissions do not participate in that revision sequence.
            const eventVersion = Number(gameEvent.data?.version);
            if (gameEvent.sender_role !== 'HOST' || !Number.isFinite(eventVersion) || eventVersion >= this.currentVersion) {
              if (gameEvent.sender_role === 'HOST' && Number.isFinite(eventVersion)) {
                this.currentVersion = Math.max(this.currentVersion, eventVersion);
              }
              this.eventCallback(gameEvent);
            }
          }
        })
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            this.statusCallback?.('CONNECTED');
            console.log(`[Supabase Realtime] Connected to room:${this.roomPin}`);
          } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
            this.statusCallback?.('ERROR');
            console.warn(`[Supabase Realtime] ${status} for room:${this.roomPin}`);
          }
        });

      // Room tokens expire after two minutes. Refresh before expiry so a long
      // show does not silently fall back to slower polling across devices.
      this.tokenRefreshInterval = setInterval(() => {
        void this.refreshAccessToken(client, generation);
      }, 90_000);
      this.visibilityHandler = () => {
        if (document.visibilityState === 'visible') {
          void this.refreshAccessToken(client, generation);
        }
      };
      document.addEventListener('visibilitychange', this.visibilityHandler);
    } catch (e) {
      this.statusCallback?.('ERROR');
      console.warn('[Supabase Realtime] Authenticated room connection failed.');
    }
  }

  public broadcast(event: GameEventPayload) {
    // Only hosts send room state. Guest FFF submissions go through the
    // authenticated submission API and never use a client broadcast channel.
    if (!this.channel || event.sender_role !== 'HOST') return;

    try {
      void this.channel.send({
        type: 'broadcast',
        event: 'GAME_EVENT',
        payload: event,
      }).then((result) => {
        if (result === 'ok') {
          this.statusCallback?.('CONNECTED');
        } else {
          this.statusCallback?.('ERROR');
          console.warn(`[Supabase Realtime] Broadcast was not acknowledged (${result}) for room:${this.roomPin}`);
        }
      }).catch(() => {
        this.statusCallback?.('ERROR');
        console.warn(`[Supabase Realtime] Broadcast failed for room:${this.roomPin}`);
      });
    } catch (e) {
      this.statusCallback?.('ERROR');
      console.warn('[Supabase Realtime] Send failed', e);
    }
  }

  public leave() {
    this.initGeneration += 1;
    if (this.tokenRefreshInterval) clearInterval(this.tokenRefreshInterval);
    this.tokenRefreshInterval = null;
    if (this.visibilityHandler) document.removeEventListener('visibilitychange', this.visibilityHandler);
    this.visibilityHandler = null;
    if (this.channel) {
      this.channel.unsubscribe();
      this.channel = null;
    }
    this.statusCallback?.('OFFLINE');
  }

  private async refreshAccessToken(client: NonNullable<ReturnType<typeof getSupabaseBrowserClient>>, generation: number) {
    if (generation !== this.initGeneration) return;
    try {
      const response = await fetch('/api/auth/realtime-token', {
        method: 'GET', credentials: 'same-origin', cache: 'no-store',
      });
      if (!response.ok) throw new Error('Realtime session is no longer authorized.');
      const result = await response.json();
      if (typeof result.token !== 'string' || generation !== this.initGeneration) return;
      await client.realtime.setAuth(result.token);
      if (generation === this.initGeneration) this.statusCallback?.('CONNECTED');
    } catch {
      if (generation === this.initGeneration) {
        this.statusCallback?.('ERROR');
        console.warn('[Supabase Realtime] Room authorization refresh failed.');
      }
    }
  }
}
