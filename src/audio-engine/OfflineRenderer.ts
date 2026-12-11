import type {
  ChannelOption,
  EditorTrackLayer,
  SampleRateOption,
  SoundRecipe,
} from '@/types/sound';
import { buildRecipeGraph } from './LayerEngine';
import { processAndNormalizeBuffer, type PeakAnalysis } from './AudioNormalizer';
import { createReverbBus } from './ReverbEngine';
import { createDelayBus } from './DelayEngine';
import { createStaticPanner } from './PanningEngine';

export interface RenderOptions {
  sampleRate?: SampleRateOption;
  channels?: ChannelOption;
  normalize?: boolean;
  targetPeakDb?: number;
  signal?: AbortSignal;
  onProgress?: (progress: number) => void;
}

export interface RenderedAudioResult {
  buffer: AudioBuffer;
  peakAnalysis: PeakAnalysis;
  duration: number;
  sampleRate: number;
  channels: number;
}

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    throw new DOMException('Render aborted by user.', 'AbortError');
  }
}

export async function renderRecipeOffline(
  recipe: SoundRecipe,
  options: RenderOptions = {}
): Promise<RenderedAudioResult> {
  throwIfAborted(options.signal);

  const sampleRate = options.sampleRate ?? 48000;
  const channels = options.channels ?? 2;
  const frameCount = Math.max(1, Math.round(recipe.duration * sampleRate));

  options.onProgress?.(0.1);

  const offlineCtx = new OfflineAudioContext(channels, frameCount, sampleRate);
  buildRecipeGraph(offlineCtx, recipe, offlineCtx.destination, 0);

  options.onProgress?.(0.45);
  throwIfAborted(options.signal);

  const rendered = await offlineCtx.startRendering();
  throwIfAborted(options.signal);

  options.onProgress?.(0.85);
  const peakAnalysis = processAndNormalizeBuffer(rendered, {
    normalize: options.normalize ?? true,
    targetPeakDb: options.targetPeakDb ?? -1.0,
    fadeEdgeMs: 4,
  });

  options.onProgress?.(1);

  return {
    buffer: rendered,
    peakAnalysis,
    duration: rendered.duration,
    sampleRate: rendered.sampleRate,
    channels: rendered.numberOfChannels,
  };
}

/**
 * Renders a multitrack timeline composition by first rendering each active layer
 * independently and then mixing them with trim, fades, pitch shift, pan, volume,
 * and per-layer reverb/delay sends into a master OfflineAudioContext.
 */
export async function renderCompositionOffline(
  tracks: EditorTrackLayer[],
  options: RenderOptions = {}
): Promise<RenderedAudioResult> {
  throwIfAborted(options.signal);

  const sampleRate = options.sampleRate ?? 48000;
  const channels = options.channels ?? 2;

  const hasSolo = tracks.some((t) => t.solo);
  const activeTracks = tracks.filter((t) =>
    hasSolo ? t.solo && !t.muted : !t.muted
  );

  if (activeTracks.length === 0) {
    const emptyCtx = new OfflineAudioContext(channels, sampleRate, sampleRate);
    const emptyBuf = await emptyCtx.startRendering();
    return {
      buffer: emptyBuf,
      peakAnalysis: processAndNormalizeBuffer(emptyBuf, { normalize: false }),
      duration: 1,
      sampleRate,
      channels,
    };
  }

  let maxEnd = 0.25;
  const prepared: Array<{ track: EditorTrackLayer; clipBuffer: AudioBuffer; playDur: number }> =
    [];

  for (let i = 0; i < activeTracks.length; i++) {
    throwIfAborted(options.signal);
    const track = activeTracks[i];
    const subResult = await renderRecipeOffline(track.recipe, {
      sampleRate,
      channels: 2,
      normalize: false,
      signal: options.signal,
    });
    const pitchRate = Math.pow(2, track.pitchSemitones / 12);
    const rawClipDur = Math.max(
      0.05,
      subResult.buffer.duration - track.trimStart - track.trimEnd
    );
    const playDur = rawClipDur / pitchRate;
    const tailPad = track.reverbSend > 0 || track.delaySend > 0 ? 0.25 : 0;
    maxEnd = Math.max(maxEnd, track.startTime + playDur + tailPad);
    prepared.push({ track, clipBuffer: subResult.buffer, playDur });
    options.onProgress?.(0.1 + ((i + 1) / activeTracks.length) * 0.5);
  }

  const totalFrames = Math.max(1, Math.ceil(maxEnd * sampleRate));
  const mixCtx = new OfflineAudioContext(channels, totalFrames, sampleRate);

  const masterGain = mixCtx.createGain();
  masterGain.gain.value = 0.92;
  masterGain.connect(mixCtx.destination);

  prepared.forEach(({ track, clipBuffer, playDur }, idx) => {
    const source = mixCtx.createBufferSource();
    source.buffer = clipBuffer;
    const pitchRate = Math.pow(2, track.pitchSemitones / 12);
    source.playbackRate.value = pitchRate;

    const gainNode = mixCtx.createGain();
    const tStart = Math.max(0, track.startTime);
    const vol = Math.max(0, Math.min(1.5, track.volume / 100));
    const fadeIn = Math.min(playDur * 0.45, Math.max(0.004, track.fadeIn));
    const fadeOut = Math.min(playDur * 0.45, Math.max(0.004, track.fadeOut));

    gainNode.gain.setValueAtTime(0.0001, tStart);
    gainNode.gain.linearRampToValueAtTime(Math.max(0.0001, vol), tStart + fadeIn);
    gainNode.gain.setValueAtTime(
      Math.max(0.0001, vol),
      tStart + Math.max(fadeIn, playDur - fadeOut)
    );
    gainNode.gain.linearRampToValueAtTime(0.0001, tStart + playDur);

    const panner = createStaticPanner(mixCtx, track.pan);

    source.connect(gainNode);
    gainNode.connect(panner);

    let outNode: AudioNode = panner;
    if (track.delaySend > 0) {
      const delayBus = createDelayBus(mixCtx, masterGain, {
        delayTime: 0.16,
        feedback: 0.35,
        wetMix: (track.delaySend / 100) * 0.65,
      });
      outNode.connect(delayBus.input);
    } else if (track.reverbSend > 0) {
      const revBus = createReverbBus(mixCtx, masterGain, {
        decaySeconds: 1.1,
        wetMix: (track.reverbSend / 100) * 0.7,
        seed: track.recipe.seed + idx * 71,
      });
      outNode.connect(revBus.input);
    } else {
      outNode.connect(masterGain);
    }

    const offset = Math.max(0, Math.min(clipBuffer.duration - 0.05, track.trimStart));
    const rawPlayDur = Math.max(0.05, clipBuffer.duration - offset - track.trimEnd);
    source.start(tStart, offset, rawPlayDur);
  });

  throwIfAborted(options.signal);
  const mixed = await mixCtx.startRendering();
  options.onProgress?.(0.9);

  const peakAnalysis = processAndNormalizeBuffer(mixed, {
    normalize: options.normalize ?? true,
    targetPeakDb: options.targetPeakDb ?? -1.0,
    fadeEdgeMs: 4,
  });
  options.onProgress?.(1);

  return {
    buffer: mixed,
    peakAnalysis,
    duration: mixed.duration,
    sampleRate: mixed.sampleRate,
    channels: mixed.numberOfChannels,
  };
}
