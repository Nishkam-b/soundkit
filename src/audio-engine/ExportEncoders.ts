import { Mp3Encoder } from '@breezystack/lamejs';
import type { BitDepthOption, ExportFormat } from '@/types/sound';
import { audioBufferToWavBlob } from './WAVEncoder';

export interface EncodedExportResult {
  blob: Blob;
  extension: string;
  mimeType: string;
}

function floatToInt16(samples: Float32Array): Int16Array {
  const out = new Int16Array(samples.length);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    out[i] = s < 0 ? Math.round(s * 32768) : Math.round(s * 32767);
  }
  return out;
}

export function encodeMp3BytesFromAudioBuffer(
  audioBuffer: AudioBuffer,
  kbps = 192
): Uint8Array {
  const channels = Math.min(2, audioBuffer.numberOfChannels);
  const sampleRate = audioBuffer.sampleRate;
  const encoder = new Mp3Encoder(channels, sampleRate, kbps);

  const left = floatToInt16(audioBuffer.getChannelData(0));
  const right =
    channels === 2
      ? floatToInt16(audioBuffer.getChannelData(1))
      : undefined;

  const blockSize = 1152;
  const parts: Uint8Array[] = [];
  let totalBytes = 0;

  for (let i = 0; i < left.length; i += blockSize) {
    const leftChunk = left.subarray(i, i + blockSize);
    const rightChunk = right ? right.subarray(i, i + blockSize) : undefined;
    const encoded = rightChunk
      ? encoder.encodeBuffer(leftChunk, rightChunk)
      : encoder.encodeBuffer(leftChunk);
    if (encoded.length > 0) {
      const chunk = new Uint8Array(encoded);
      parts.push(chunk);
      totalBytes += chunk.byteLength;
    }
  }

  const flushed = encoder.flush();
  if (flushed.length > 0) {
    const chunk = new Uint8Array(flushed);
    parts.push(chunk);
    totalBytes += chunk.byteLength;
  }

  const combined = new Uint8Array(totalBytes);
  let offset = 0;
  for (const part of parts) {
    combined.set(part, offset);
    offset += part.byteLength;
  }
  return combined;
}

export function encodeMp3FromAudioBuffer(
  audioBuffer: AudioBuffer,
  kbps = 192
): Blob {
  const bytes = encodeMp3BytesFromAudioBuffer(audioBuffer, kbps);
  return new Blob([bytes as Uint8Array<ArrayBuffer>], { type: 'audio/mpeg' });
}

export async function encodeOpusWebmFromBuffer(
  audioBuffer: AudioBuffer
): Promise<{ blob: Blob; extension: string; mimeType: string }> {
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('MediaRecorder is not supported in this browser.');
  }

  const candidateTypes = [
    { mime: 'audio/ogg;codecs=opus', ext: 'ogg' },
    { mime: 'audio/webm;codecs=opus', ext: 'webm' },
    { mime: 'audio/webm', ext: 'webm' },
  ];

  const chosen = candidateTypes.find((c) =>
    MediaRecorder.isTypeSupported(c.mime)
  );
  if (!chosen) {
    throw new Error(
      'OGG/WebM Opus recording is not supported in this browser. Please export as WAV or MP3.'
    );
  }

  const ctx = new AudioContext({ sampleRate: audioBuffer.sampleRate });
  const dest = ctx.createMediaStreamDestination();
  const source = ctx.createBufferSource();
  source.buffer = audioBuffer;
  source.connect(dest);

  const recorder = new MediaRecorder(dest.stream, { mimeType: chosen.mime });
  const chunks: BlobPart[] = [];

  const donePromise = new Promise<Blob>((resolve, reject) => {
    recorder.ondataavailable = (ev) => {
      if (ev.data.size > 0) chunks.push(ev.data);
    };
    recorder.onerror = () => reject(new Error('Opus encoding failed.'));
    recorder.onstop = () => {
      resolve(new Blob(chunks, { type: chosen.mime }));
    };
  });

  recorder.start();
  source.start(0);

  await new Promise<void>((resolve) => {
    source.onended = () => {
      setTimeout(() => {
        if (recorder.state !== 'inactive') recorder.stop();
        resolve();
      }, 60);
    };
  });

  const blob = await donePromise;
  await ctx.close();
  return { blob, extension: chosen.ext, mimeType: chosen.mime };
}

export async function encodeAudioBuffer(
  audioBuffer: AudioBuffer,
  format: ExportFormat,
  bitDepth: BitDepthOption = 16
): Promise<EncodedExportResult> {
  if (format === 'wav') {
    return {
      blob: audioBufferToWavBlob(audioBuffer, bitDepth),
      extension: 'wav',
      mimeType: 'audio/wav',
    };
  }

  if (format === 'mp3') {
    return {
      blob: encodeMp3FromAudioBuffer(audioBuffer, 192),
      extension: 'mp3',
      mimeType: 'audio/mpeg',
    };
  }

  return encodeOpusWebmFromBuffer(audioBuffer);
}
