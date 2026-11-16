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

  constructor(roomPin: string = '7860') {
    this.roomPin = roomPin;
  }

  public init(
    onEvent: (event: GameEventPayload) => void,
    onStatus?: (status: RealtimeConnectionStatus) => void,
  ) {
    this.eventCallback = onEvent;
    this.statusCallback = onStatus || null;
    const client = getSupabaseBrowserClient();
    if (!client) {
      this.statusCallback?.('OFFLINE');
      return;
    }

    this.statusCallback?.('CONNECTING');

    try {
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
    } catch (e) {
      this.statusCallback?.('ERROR');
      console.warn('[Supabase Realtime] Connection error, falling back to local sync', e);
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
    if (this.channel) {
      this.channel.unsubscribe();
      this.channel = null;
    }
    this.statusCallback?.('OFFLINE');
  }
}
