// src/lib/supabase/realtime.ts
import { RealtimeChannel } from '@supabase/supabase-js';
import { getSupabaseBrowserClient } from './client';
import { GameEventPayload } from '@/utils/syncEngine';

export class RealtimeManager {
  private channel: RealtimeChannel | null = null;
  private roomPin: string = '7860';
  private eventCallback: ((event: GameEventPayload) => void) | null = null;
  private currentVersion: number = 0;

  constructor(roomPin: string = '7860') {
    this.roomPin = roomPin;
  }

  public init(onEvent: (event: GameEventPayload) => void) {
    this.eventCallback = onEvent;
    const client = getSupabaseBrowserClient();
    if (!client) {
      return;
    }

    try {
      this.channel = client.channel(`crorepati:room:${this.roomPin}`, {
        config: {
          private: true,
          broadcast: {
            self: false, // Do not echo back to sender
          },
        },
      });

      this.channel
        .on('broadcast', { event: 'GAME_EVENT' }, (payload) => {
          const gameEvent = payload.payload as GameEventPayload;
          if (gameEvent && this.eventCallback) {
            // Version check for out-of-order suppression
            const eventVersion = (gameEvent.data?.version as number) || 0;
            if (eventVersion >= this.currentVersion) {
              this.currentVersion = eventVersion;
              this.eventCallback(gameEvent);
            }
          }
        })
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            console.log(`[Supabase Realtime] Connected to room:${this.roomPin}`);
          } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
            console.warn(`[Supabase Realtime] ${status} for room:${this.roomPin}`);
          }
        });
    } catch (e) {
      console.warn('[Supabase Realtime] Connection error, falling back to local sync', e);
    }
  }

  public broadcast(event: GameEventPayload) {
    if (!this.channel) return;

    try {
      this.channel.send({
        type: 'broadcast',
        event: 'GAME_EVENT',
        payload: event,
      });
    } catch (e) {
      console.warn('[Supabase Realtime] Send failed', e);
    }
  }

  public leave() {
    if (this.channel) {
      this.channel.unsubscribe();
      this.channel = null;
    }
  }
}
