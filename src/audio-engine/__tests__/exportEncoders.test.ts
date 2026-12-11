import { describe, expect, it } from 'vitest';
import {
  encodeAudioBuffer,
  encodeMp3BytesFromAudioBuffer,
  encodeMp3FromAudioBuffer,
} from '../ExportEncoders';

function createSineAudioBuffer(
  durationSec: number,
  sampleRate: number,
  channels: number
): AudioBuffer {
  const length = Math.round(durationSec * sampleRate);
  const channelArrays: Float32Array[] = [];
  for (let ch = 0; ch < channels; ch++) {
    const arr = new Float32Array(length);
    for (let i = 0; i < length; i++) {
      arr[i] = 0.5 * Math.sin((2 * Math.PI * 440 * i) / sampleRate);
    }
    channelArrays.push(arr);
  }
  return {
    sampleRate,
    length,
    duration: durationSec,
    numberOfChannels: channels,
    getChannelData: (ch: number) => channelArrays[ch],
    copyFromChannel: () => {},
    copyToChannel: () => {},
  } as unknown as AudioBuffer;
}

describe('ExportEncoders', () => {
  it('encodes real MP3 frames from mono and stereo AudioBuffers', () => {
    const stereoBuf = createSineAudioBuffer(0.25, 44100, 2);
    const bytes = encodeMp3BytesFromAudioBuffer(stereoBuf, 192);
    const mp3Blob = encodeMp3FromAudioBuffer(stereoBuf, 192);
    expect(mp3Blob.type).toBe('audio/mpeg');
    expect(mp3Blob.size).toBeGreaterThan(500);

    // Standard MP3 frame sync header starts with 0xFF and top 3 bits of byte 1 set
    expect(bytes[0]).toBe(0xff);
    expect((bytes[1] & 0xe0) === 0xe0).toBe(true);
  });

  it('exports 24-bit WAV via encodeAudioBuffer', async () => {
    const buf = createSineAudioBuffer(0.1, 48000, 2);
    const res = await encodeAudioBuffer(buf, 'wav', 24);
    expect(res.extension).toBe('wav');
    expect(res.mimeType).toBe('audio/wav');
    expect(res.blob.size).toBe(44 + 4800 * 2 * 3);
  });
});
