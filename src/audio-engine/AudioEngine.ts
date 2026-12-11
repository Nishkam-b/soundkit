import * as Tone from 'tone';
import type { SoundRecipe } from '@/types/sound';
import { renderRecipeOffline } from './OfflineRenderer';

/**
 * Live playback & AudioContext lifecycle manager.
 * Guarantees single active playback session (unless explicitly stopped)
 * and properly handles browser autoplay unlock & node disposal.
 */
class SoundKitAudioEngine {
  private ctx: AudioContext | null = null;
  private activeSource: AudioBufferSourceNode | null = null;
  private rafId: number | null = null;
  private startedAt = 0;

  async ensureContext(): Promise<AudioContext> {
    if (!this.ctx || this.ctx.state === 'closed') {
      this.ctx = new AudioContext();
      try {
        Tone.setContext(this.ctx);
      } catch {
        // Tone context sync optional fallback
      }
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    return this.ctx;
  }

  stopPlayback(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.activeSource) {
      try {
        this.activeSource.onended = null;
        this.activeSource.stop();
        this.activeSource.disconnect();
      } catch {
        // already stopped
      }
      this.activeSource = null;
    }
  }

  async playBuffer(
    buffer: AudioBuffer,
    callbacks?: {
      onTimeUpdate?: (seconds: number) => void;
      onEnded?: () => void;
    }
  ): Promise<void> {
    this.stopPlayback();
    const ctx = await this.ensureContext();

    // Clone buffer into live context if sample rates differ
    const playBuf = ctx.createBuffer(
      buffer.numberOfChannels,
      buffer.length,
      buffer.sampleRate
    );
    for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
      playBuf.copyToChannel(
        buffer.getChannelData(ch) as Float32Array<ArrayBuffer>,
        ch
      );
    }

    const source = ctx.createBufferSource();
    source.buffer = playBuf;
    source.connect(ctx.destination);

    this.activeSource = source;
    this.startedAt = ctx.currentTime;

    const tick = () => {
      if (!this.activeSource || !this.ctx) return;
      const elapsed = Math.min(
        playBuf.duration,
        Math.max(0, this.ctx.currentTime - this.startedAt)
      );
      callbacks?.onTimeUpdate?.(elapsed);
      if (elapsed < playBuf.duration) {
        this.rafId = requestAnimationFrame(tick);
      }
    };

    source.onended = () => {
      if (this.activeSource === source) {
        this.stopPlayback();
        callbacks?.onTimeUpdate?.(0);
        callbacks?.onEnded?.();
      }
    };

    source.start(0);
    this.rafId = requestAnimationFrame(tick);
  }

  async previewRecipe(
    recipe: SoundRecipe,
    callbacks?: {
      onTimeUpdate?: (seconds: number) => void;
      onEnded?: () => void;
    }
  ): Promise<void> {
    const result = await renderRecipeOffline(recipe, {
      sampleRate: 48000,
      channels: 2,
      normalize: true,
    });
    await this.playBuffer(result.buffer, callbacks);
  }

  dispose(): void {
    this.stopPlayback();
    if (this.ctx && this.ctx.state !== 'closed') {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

export const audioEngine = new SoundKitAudioEngine();
export { SoundKitAudioEngine };
