import type { BitDepthOption } from '@/types/sound';

export interface WavHeaderInfo {
  riff: string;
  wave: string;
  channels: number;
  sampleRate: number;
  bitDepth: number;
  dataBytes: number;
}

/**
 * Encodes planar channel Float32Arrays into a standard RIFF PCM WAV Blob (16-bit or 24-bit).
 */
export function encodePcmWav(
  channelsData: Float32Array[],
  sampleRate: number,
  bitDepth: BitDepthOption = 16
): ArrayBuffer {
  const numChannels = Math.max(1, channelsData.length);
  const numFrames = channelsData[0]?.length ?? 0;
  const bytesPerSample = bitDepth === 24 ? 3 : 2;
  const blockAlign = numChannels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = numFrames * blockAlign;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  writeAscii(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeAscii(view, 8, 'WAVE');

  // fmt subchunk
  writeAscii(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format = 1
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitDepth, true);

  // data subchunk
  writeAscii(view, 36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  if (bitDepth === 16) {
    for (let i = 0; i < numFrames; i++) {
      for (let ch = 0; ch < numChannels; ch++) {
        const s = Math.max(-1, Math.min(1, channelsData[ch][i] ?? 0));
        const int16 = s < 0 ? Math.round(s * 32768) : Math.round(s * 32767);
        view.setInt16(offset, int16, true);
        offset += 2;
      }
    }
  } else {
    for (let i = 0; i < numFrames; i++) {
      for (let ch = 0; ch < numChannels; ch++) {
        const s = Math.max(-1, Math.min(1, channelsData[ch][i] ?? 0));
        const int24 = s < 0 ? Math.round(s * 8388608) : Math.round(s * 8388607);
        view.setUint8(offset, int24 & 0xff);
        view.setUint8(offset + 1, (int24 >> 8) & 0xff);
        view.setUint8(offset + 2, (int24 >> 16) & 0xff);
        offset += 3;
      }
    }
  }

  return buffer;
}

export function audioBufferToWavBlob(
  audioBuffer: AudioBuffer,
  bitDepth: BitDepthOption = 16
): Blob {
  const channels: Float32Array[] = [];
  for (let ch = 0; ch < audioBuffer.numberOfChannels; ch++) {
    channels.push(audioBuffer.getChannelData(ch));
  }
  const arrayBuffer = encodePcmWav(channels, audioBuffer.sampleRate, bitDepth);
  return new Blob([arrayBuffer], { type: 'audio/wav' });
}

export function parseWavHeader(buffer: ArrayBuffer): WavHeaderInfo {
  const view = new DataView(buffer);
  const readAscii = (start: number, len: number) =>
    String.fromCharCode(
      ...Array.from({ length: len }, (_, i) => view.getUint8(start + i))
    );

  return {
    riff: readAscii(0, 4),
    wave: readAscii(8, 4),
    channels: view.getUint16(22, true),
    sampleRate: view.getUint32(24, true),
    bitDepth: view.getUint16(34, true),
    dataBytes: view.getUint32(40, true),
  };
}

function writeAscii(view: DataView, offset: number, text: string): void {
  for (let i = 0; i < text.length; i++) {
    view.setUint8(offset + i, text.charCodeAt(i));
  }
}
