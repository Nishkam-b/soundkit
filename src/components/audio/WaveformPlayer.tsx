import React, { useEffect, useImperativeHandle, useRef } from 'react';
import WaveSurfer from 'wavesurfer.js';

export interface WaveformPlayerHandle {
  playPause: () => void;
  stop: () => void;
  isPlaying: () => boolean;
}

interface WaveformPlayerProps {
  audioBlob: Blob | null;
  onReady?: (duration: number) => void;
  onPlayStateChange?: (playing: boolean) => void;
  onTimeUpdate?: (time: number) => void;
}

export const WaveformPlayer = React.forwardRef<
  WaveformPlayerHandle,
  WaveformPlayerProps
>(({ audioBlob, onReady, onPlayStateChange, onTimeUpdate }, ref) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const wsRef = useRef<WaveSurfer | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const ws = WaveSurfer.create({
      container,
      height: 112,
      waveColor: '#C4B5FD',
      progressColor: '#6D28D9',
      cursorColor: '#18181F',
      cursorWidth: 2,
      barWidth: 3,
      barGap: 2,
      barRadius: 3,
      normalize: false,
      interact: true,
    });

    ws.on('ready', (duration) => {
      onReady?.(duration);
    });
    ws.on('play', () => onPlayStateChange?.(true));
    ws.on('pause', () => onPlayStateChange?.(false));
    ws.on('finish', () => {
      onPlayStateChange?.(false);
      onTimeUpdate?.(0);
    });
    ws.on('timeupdate', (currentTime) => {
      onTimeUpdate?.(currentTime);
    });

    wsRef.current = ws;

    return () => {
      ws.destroy();
      wsRef.current = null;
    };
  }, []);

  useEffect(() => {
    const ws = wsRef.current;
    if (!ws || !audioBlob) return;
    const url = URL.createObjectURL(audioBlob);
    ws.load(url)
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (
          typeof err === 'object' &&
          err !== null &&
          'name' in err &&
          (err as { name: string }).name === 'AbortError'
        ) {
          return;
        }
      })
      .finally(() => {
        URL.revokeObjectURL(url);
      });
  }, [audioBlob]);

  useImperativeHandle(ref, () => ({
    playPause: () => {
      wsRef.current?.playPause();
    },
    stop: () => {
      wsRef.current?.stop();
    },
    isPlaying: () => wsRef.current?.isPlaying() ?? false,
  }));

  return (
    <div className="w-full relative">
      <div ref={containerRef} className="w-full min-h-[112px]" />
      {!audioBlob && (
        <div className="absolute inset-0 flex items-center justify-center text-xs text-[#6B6B78] pointer-events-none">
          Rendering procedural waveform...
        </div>
      )}
    </div>
  );
});

WaveformPlayer.displayName = 'WaveformPlayer';
