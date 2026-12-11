import type { RecipeLayer, SoundRecipe } from '@/types/sound';
import { createRng } from './SeededRandom';
import { createNoiseSource } from './NoiseGenerator';
import { createFmPair, createSweepOscillator } from './OscillatorEngine';
import {
  applyAdsrEnvelope,
  applyRiserEnvelope,
  applySwellEnvelope,
} from './EnvelopeEngine';
import { createDynamicFilter } from './FilterEngine';
import { createReverbBus } from './ReverbEngine';
import { createDelayBus } from './DelayEngine';
import { createBitcrushNode, createDistortionNode } from './DistortionEngine';
import { createStaticPanner, createStereoSweepPanner } from './PanningEngine';

function paramNorm(val: number | undefined, fallback = 50): number {
  return Math.max(0, Math.min(1, (val ?? fallback) / 100));
}

function pitchMultiplier(pitchParam: number): number {
  // 0 -> 0.5x (-1 oct), 50 -> 1.0x, 100 -> 2.0x (+1 oct)
  const norm = paramNorm(pitchParam, 50);
  return Math.pow(2, (norm - 0.5) * 2);
}

/**
 * Builds the complete Web Audio procedural synthesis graph for a SoundRecipe
 * inside any BaseAudioContext (AudioContext or OfflineAudioContext).
 */
export function buildRecipeGraph(
  ctx: BaseAudioContext,
  recipe: SoundRecipe,
  destination: AudioNode,
  startTime = 0
): { stop: () => void } {
  const stopCallbacks: Array<() => void> = [];
  const p = recipe.parameters;
  const rng = createRng(recipe.seed);
  const dur = Math.max(0.05, recipe.duration);

  const intensity = paramNorm(p.intensity, 70);
  const pitchMul = pitchMultiplier(p.pitch);
  const reverbAmt = paramNorm(p.reverb, 35);
  const masterVol = paramNorm(p.volume, 85);
  const brightness = paramNorm(p.brightness, 60);
  const stereoWidth = paramNorm(p.stereoWidth, 70);
  const noiseAmount = paramNorm(p.noiseAmount, 75);

  const masterGain = ctx.createGain();
  masterGain.gain.value = 0.2 + masterVol * 0.78;

  // Safety soft-clipper before destination
  const safetyClipper = createDistortionNode(ctx, 2);
  masterGain.connect(safetyClipper);
  safetyClipper.connect(destination);

  // Shared Reverb Bus
  const reverbDecay =
    recipe.soundType === 'impact'
      ? Math.min(dur * 0.78, 0.35 + (p.decay ?? 65) / 100 * 1.4)
      : Math.min(dur * 0.55, 0.25 + reverbAmt * 1.1);

  const reverbBus = createReverbBus(ctx, masterGain, {
    decaySeconds: Math.max(0.18, reverbDecay),
    damping: recipe.soundType === 'impact' ? 0.62 : 0.42,
    preDelaySeconds: 0.008,
    wetMix: reverbAmt * 0.82,
    seed: recipe.seed + 101,
  });

  // Optional Delay Bus (if recipe specifies delay layer or glitch stutter)
  const hasDelayLayer = recipe.layers.some(
    (l) => l.enabled !== false && l.type === 'delay'
  );
  const delayBus = hasDelayLayer
    ? createDelayBus(ctx, reverbBus.input, {
        delayTime: recipe.soundType === 'glitch' ? 0.042 : 0.14,
        feedback: recipe.soundType === 'glitch' ? 0.42 : 0.32,
        wetMix: recipe.soundType === 'glitch' ? 0.38 : 0.28,
        dampingFreq: 3600,
      })
    : null;

  const dryTarget = delayBus ? delayBus.input : reverbBus.input;

  // Dispatch specialized high-craft synthesis for flagship archetypes,
  // while still honoring layer toggles/settings in recipe.layers
  if (recipe.soundType === 'whoosh') {
    buildWhooshGraph(ctx, recipe, dryTarget, startTime, stopCallbacks, {
      dur,
      intensity,
      pitchMul,
      brightness,
      stereoWidth,
      noiseAmount,
      rngSeed: recipe.seed,
    });
  } else if (recipe.soundType === 'impact') {
    buildImpactGraph(ctx, recipe, dryTarget, startTime, stopCallbacks, {
      dur,
      intensity,
      pitchMul,
      brightness,
      rngSeed: recipe.seed,
    });
  } else if (recipe.soundType === 'riser') {
    buildRiserGraph(ctx, recipe, dryTarget, startTime, stopCallbacks, {
      dur,
      intensity,
      pitchMul,
      brightness,
      rngSeed: recipe.seed,
    });
  } else if (recipe.soundType === 'glitch') {
    buildGlitchGraph(ctx, recipe, dryTarget, startTime, stopCallbacks, {
      dur,
      intensity,
      pitchMul,
      brightness,
      rng,
    });
  } else {
    // General modular layer interpreter for all other presets & custom JSON recipes
    recipe.layers.forEach((layer, idx) => {
      if (layer.enabled === false) return;
      if (layer.type === 'reverb' || layer.type === 'delay') return;
      buildGenericLayer(ctx, layer, recipe, dryTarget, startTime, stopCallbacks, idx);
    });
  }

  return {
    stop: () => {
      stopCallbacks.forEach((fn) => {
        try {
          fn();
        } catch {
          // ignore already stopped nodes
        }
      });
    },
  };
}

function isLayerEnabled(recipe: SoundRecipe, rolePrefix: string): RecipeLayer | undefined {
  return recipe.layers.find(
    (l) => l.enabled !== false && l.role.toLowerCase().includes(rolePrefix)
  );
}

function buildWhooshGraph(
  ctx: BaseAudioContext,
  recipe: SoundRecipe,
  target: AudioNode,
  t0: number,
  stops: Array<() => void>,
  opts: {
    dur: number;
    intensity: number;
    pitchMul: number;
    brightness: number;
    stereoWidth: number;
    noiseAmount: number;
    rngSeed: number;
  }
) {
  const { dur, intensity, pitchMul, brightness, stereoWidth, noiseAmount, rngSeed } =
    opts;
  const dir = recipe.parameters.sweepDirection ?? 'forward';
  // Leave ~18% room at the end for the natural reverb tail to settle cleanly
  const bodyDur = Math.max(0.12, dur * 0.84);
  const peakPos = dir === 'reverse' ? 0.72 : dir === 'bidirectional' ? 0.5 : 0.48;

  // 1. Filtered noise air sweep (Dual pink + white texture)
  const airLayer = isLayerEnabled(recipe, 'air');
  const airGainScale = (airLayer?.gain ?? 1) * (0.25 + noiseAmount * 0.85);
  if (airGainScale > 0.01) {
    const pinkSrc = createNoiseSource(ctx, bodyDur + 0.02, 'pink', rngSeed, true);
    const baseFreq = (220 + brightness * 380) * pitchMul;
    const peakFreq = Math.min(12500, (1800 + brightness * 5200) * pitchMul);
    const endFreq = Math.max(120, (190 + brightness * 240) * pitchMul);

    const bpFilter = createDynamicFilter(ctx, {
      type: 'bandpass',
      startFreq: dir === 'reverse' ? baseFreq * 0.8 : baseFreq,
      midFreq: peakFreq,
      endFreq: dir === 'reverse' ? peakFreq * 0.85 : endFreq,
      midPosition: peakPos,
      startTime: t0,
      duration: bodyDur,
      qStart: 1.1 + intensity * 1.4,
      qEnd: 0.9,
    });

    const lpTame = createDynamicFilter(ctx, {
      type: 'lowpass',
      startFreq: 1800 + brightness * 2400,
      midFreq: 4800 + brightness * 9000,
      endFreq: 1400 + brightness * 1600,
      midPosition: peakPos,
      startTime: t0,
      duration: bodyDur,
      qStart: 0.7,
    });

    const airEnv = ctx.createGain();
    applySwellEnvelope(
      airEnv.gain,
      t0,
      bodyDur,
      (0.32 + intensity * 0.48) * airGainScale,
      peakPos
    );

    const panSpan = stereoWidth * 0.85;
    const panner = createStereoSweepPanner(
      ctx,
      dir === 'reverse' ? panSpan : -panSpan,
      dir === 'reverse' ? -panSpan : panSpan,
      t0,
      bodyDur
    );

    pinkSrc.connect(bpFilter);
    bpFilter.connect(lpTame);
    lpTame.connect(airEnv);
    airEnv.connect(panner);
    panner.connect(target);

    pinkSrc.start(t0);
    pinkSrc.stop(t0 + bodyDur + 0.02);
    stops.push(() => pinkSrc.stop());
  }

  // 2. Low-frequency bass swell
  const bassLayer = isLayerEnabled(recipe, 'bass');
  if (bassLayer || recipe.layers.some((l) => l.type === 'oscillator')) {
    const subStart = 42 * pitchMul;
    const subPeak = 88 * pitchMul;
    const osc = createSweepOscillator(ctx, {
      waveform: 'sine',
      startFreq: subStart,
      endFreq: dir === 'reverse' ? subPeak : subStart * 0.85,
      startTime: t0,
      duration: bodyDur,
    });
    osc.frequency.setValueAtTime(subStart, t0);
    osc.frequency.exponentialRampToValueAtTime(subPeak, t0 + bodyDur * peakPos);
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(24, subStart * 0.75),
      t0 + bodyDur
    );

    const subEnv = ctx.createGain();
    applySwellEnvelope(
      subEnv.gain,
      t0,
      bodyDur,
      (0.28 + intensity * 0.42) * (bassLayer?.gain ?? 1),
      peakPos
    );

    osc.connect(subEnv);
    subEnv.connect(target);
    osc.start(t0);
    osc.stop(t0 + bodyDur + 0.02);
    stops.push(() => osc.stop());
  }

  // 3. High-frequency shimmer
  const shimmerGain = (0.06 + brightness * 0.14) * (0.5 + intensity * 0.5);
  const shimmerOsc = createSweepOscillator(ctx, {
    waveform: 'triangle',
    startFreq: 520 * pitchMul,
    endFreq: 1450 * pitchMul,
    startTime: t0,
    duration: bodyDur,
  });
  const shimmerFilter = createDynamicFilter(ctx, {
    type: 'highpass',
    startFreq: 900,
    endFreq: 2400,
    startTime: t0,
    duration: bodyDur,
    qStart: 1.5,
  });
  const shimmerEnv = ctx.createGain();
  applySwellEnvelope(shimmerEnv.gain, t0, bodyDur, shimmerGain, peakPos);

  shimmerOsc.connect(shimmerFilter);
  shimmerFilter.connect(shimmerEnv);
  shimmerEnv.connect(target);
  shimmerOsc.start(t0);
  shimmerOsc.stop(t0 + bodyDur + 0.02);
  stops.push(() => shimmerOsc.stop());

  // 4. Subtle transient accent near the center of the whoosh
  const accentStart = t0 + bodyDur * (peakPos - 0.06);
  const accentDur = Math.min(0.18, bodyDur * 0.22);
  const accentNoise = createNoiseSource(
    ctx,
    accentDur + 0.01,
    'white',
    rngSeed + 313,
    true
  );
  const accentFilter = createDynamicFilter(ctx, {
    type: 'bandpass',
    startFreq: (1600 + brightness * 1800) * pitchMul,
    endFreq: (750 + brightness * 800) * pitchMul,
    startTime: accentStart,
    duration: accentDur,
    qStart: 1.8,
  });
  const accentEnv = ctx.createGain();
  applyAdsrEnvelope(accentEnv.gain, {
    startTime: accentStart,
    duration: accentDur,
    peakGain: (0.14 + intensity * 0.22) * (0.3 + noiseAmount * 0.7),
    attack: 0.012,
    decay: accentDur * 0.55,
    sustain: 0.1,
    release: accentDur * 0.3,
  });

  accentNoise.connect(accentFilter);
  accentFilter.connect(accentEnv);
  accentEnv.connect(target);
  accentNoise.start(accentStart);
  accentNoise.stop(accentStart + accentDur + 0.01);
  stops.push(() => accentNoise.stop());
}

function buildImpactGraph(
  ctx: BaseAudioContext,
  recipe: SoundRecipe,
  target: AudioNode,
  t0: number,
  stops: Array<() => void>,
  opts: {
    dur: number;
    intensity: number;
    pitchMul: number;
    brightness: number;
    rngSeed: number;
  }
) {
  const { dur, intensity, pitchMul, rngSeed } = opts;
  const p = recipe.parameters;
  const impactStrength = paramNorm(p.impactStrength, 82);
  const bass = paramNorm(p.bass, 85);
  const metallic = paramNorm(p.metallicTexture, 35);
  const decayNorm = paramNorm(p.decay, 65);
  const bodyDur = Math.max(0.18, dur * (0.45 + decayNorm * 0.42));

  // 1. Sub-bass impact drop (135 Hz -> 34 Hz)
  const subOsc = createSweepOscillator(ctx, {
    waveform: 'sine',
    startFreq: Math.max(60, 145 * pitchMul),
    endFreq: Math.max(24, 34 * pitchMul),
    startTime: t0,
    duration: Math.min(0.24, bodyDur * 0.35),
    curve: 'exponential',
  });
  const subEnv = ctx.createGain();
  applyAdsrEnvelope(subEnv.gain, {
    startTime: t0,
    duration: bodyDur,
    peakGain: 0.45 + bass * 0.48,
    attack: 0.004,
    decay: bodyDur * 0.5,
    sustain: 0.22,
    release: bodyDur * 0.42,
  });
  const subDrive = createDistortionNode(ctx, 4 + impactStrength * 14);
  subOsc.connect(subDrive);
  subDrive.connect(subEnv);
  subEnv.connect(target);
  subOsc.start(t0);
  subOsc.stop(t0 + bodyDur + 0.02);
  stops.push(() => subOsc.stop());

  // 2. Low-frequency punch body (triangle wave 260 Hz -> 62 Hz)
  const bodyOsc = createSweepOscillator(ctx, {
    waveform: 'triangle',
    startFreq: 250 * pitchMul,
    endFreq: 58 * pitchMul,
    startTime: t0,
    duration: Math.min(0.18, bodyDur * 0.28),
  });
  const bodyLp = createDynamicFilter(ctx, {
    type: 'lowpass',
    startFreq: 900 * pitchMul,
    endFreq: 160 * pitchMul,
    startTime: t0,
    duration: bodyDur * 0.65,
    qStart: 1.2,
  });
  const bodyEnv = ctx.createGain();
  applyAdsrEnvelope(bodyEnv.gain, {
    startTime: t0,
    duration: bodyDur * 0.72,
    peakGain: 0.25 + impactStrength * 0.38,
    attack: 0.003,
    decay: bodyDur * 0.35,
    sustain: 0.1,
    release: bodyDur * 0.3,
  });
  bodyOsc.connect(bodyLp);
  bodyLp.connect(bodyEnv);
  bodyEnv.connect(target);
  bodyOsc.start(t0);
  bodyOsc.stop(t0 + bodyDur + 0.02);
  stops.push(() => bodyOsc.stop());

  // 3. Noise transient crack
  const transientDur = Math.min(0.28, 0.08 + intensity * 0.14);
  const crackSrc = createNoiseSource(
    ctx,
    transientDur + 0.01,
    'white',
    rngSeed + 71,
    true
  );
  const crackFilter = createDynamicFilter(ctx, {
    type: 'bandpass',
    startFreq: 2600 * pitchMul,
    endFreq: 420 * pitchMul,
    startTime: t0,
    duration: transientDur,
    qStart: 0.85,
  });
  const crackEnv = ctx.createGain();
  applyAdsrEnvelope(crackEnv.gain, {
    startTime: t0,
    duration: transientDur,
    peakGain: 0.28 + impactStrength * 0.42,
    attack: 0.003,
    decay: transientDur * 0.65,
    sustain: 0.05,
    release: transientDur * 0.25,
  });
  crackSrc.connect(crackFilter);
  crackFilter.connect(crackEnv);
  crackEnv.connect(target);
  crackSrc.start(t0);
  crackSrc.stop(t0 + transientDur + 0.01);
  stops.push(() => crackSrc.stop());

  // 4. Metallic accent (inharmonic FM + bell partials)
  if (metallic > 0.04) {
    const ratios = [1.0, 1.48, 2.13, 2.91];
    const metalBase = 190 * pitchMul;
    const metalDur = bodyDur * 0.82;
    ratios.forEach((ratio, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(metalBase * ratio, t0);
      osc.frequency.exponentialRampToValueAtTime(
        metalBase * ratio * 0.94,
        t0 + metalDur
      );
      const env = ctx.createGain();
      applyAdsrEnvelope(env.gain, {
        startTime: t0,
        duration: metalDur / (1 + idx * 0.25),
        peakGain: (metallic * 0.16) / (idx + 1),
        attack: 0.004,
        decay: metalDur * 0.5,
        sustain: 0.08,
        release: metalDur * 0.35,
      });
      const panner = createStaticPanner(ctx, (idx - 1.5) * 0.25);
      osc.connect(env);
      env.connect(panner);
      panner.connect(target);
      osc.start(t0);
      osc.stop(t0 + metalDur + 0.02);
      stops.push(() => osc.stop());
    });
  }
}

function buildRiserGraph(
  ctx: BaseAudioContext,
  recipe: SoundRecipe,
  target: AudioNode,
  t0: number,
  stops: Array<() => void>,
  opts: {
    dur: number;
    intensity: number;
    pitchMul: number;
    brightness: number;
    rngSeed: number;
  }
) {
  const { dur, intensity, pitchMul, brightness, rngSeed } = opts;
  const p = recipe.parameters;
  const pitchRange = paramNorm(p.pitchRange, 75);
  const buildSpeed = paramNorm(p.buildSpeed, 55);
  const hasFinalImpact = p.finalImpact !== false;
  const riseDur = hasFinalImpact ? Math.max(0.2, dur * 0.86) : Math.max(0.2, dur * 0.94);

  // 1. Rising filtered noise
  const noiseSrc = createNoiseSource(ctx, riseDur + 0.02, 'pink', rngSeed + 19, true);
  const startCutoff = (160 + brightness * 180) * pitchMul;
  const endCutoff = Math.min(16000, (3200 + brightness * 9500) * pitchMul);
  const midCutoff =
    startCutoff * Math.pow(endCutoff / startCutoff, 0.25 + buildSpeed * 0.45);

  const riseFilter = createDynamicFilter(ctx, {
    type: 'bandpass',
    startFreq: startCutoff,
    midFreq: midCutoff,
    endFreq: endCutoff,
    midPosition: 0.55,
    startTime: t0,
    duration: riseDur,
    qStart: 1.0,
    qEnd: 3.2 + intensity * 3.0,
  });

  const noiseEnv = ctx.createGain();
  applyRiserEnvelope(noiseEnv.gain, t0, riseDur, 0.22 + intensity * 0.34);

  noiseSrc.connect(riseFilter);
  riseFilter.connect(noiseEnv);
  noiseEnv.connect(target);
  noiseSrc.start(t0);
  noiseSrc.stop(t0 + riseDur + 0.02);
  stops.push(() => noiseSrc.stop());

  // 2. Increasing dual detuned oscillators
  const oscBase = 95 * pitchMul;
  const octaves = 1.2 + pitchRange * 2.4;
  const oscEnd = Math.min(4800, oscBase * Math.pow(2, octaves));

  [-9, 9].forEach((detune, idx) => {
    const osc = createSweepOscillator(ctx, {
      waveform: idx === 0 ? 'sawtooth' : 'triangle',
      startFreq: oscBase,
      endFreq: oscEnd,
      startTime: t0,
      duration: riseDur,
      curve: 'exponential',
      detuneCents: detune,
    });

    const toneFilter = createDynamicFilter(ctx, {
      type: 'lowpass',
      startFreq: 340 * pitchMul,
      endFreq: Math.min(14000, 4200 + brightness * 7500),
      startTime: t0,
      duration: riseDur,
      qStart: 1.8,
    });

    const oscEnv = ctx.createGain();
    applyRiserEnvelope(oscEnv.gain, t0, riseDur, 0.14 + intensity * 0.22);

    const panner = createStaticPanner(ctx, idx === 0 ? -0.25 : 0.25);
    osc.connect(toneFilter);
    toneFilter.connect(oscEnv);
    oscEnv.connect(panner);
    panner.connect(target);
    osc.start(t0);
    osc.stop(t0 + riseDur + 0.02);
    stops.push(() => osc.stop());
  });

  // 3. Optional final climax impact
  if (hasFinalImpact) {
    const hitStart = t0 + riseDur - 0.015;
    const hitDur = Math.max(0.08, dur - riseDur + 0.015);
    const hitOsc = createSweepOscillator(ctx, {
      waveform: 'sine',
      startFreq: 130 * pitchMul,
      endFreq: 38 * pitchMul,
      startTime: hitStart,
      duration: Math.min(0.14, hitDur * 0.7),
    });
    const hitEnv = ctx.createGain();
    applyAdsrEnvelope(hitEnv.gain, {
      startTime: hitStart,
      duration: hitDur,
      peakGain: 0.4 + intensity * 0.35,
      attack: 0.004,
      decay: hitDur * 0.55,
      sustain: 0.05,
      release: hitDur * 0.35,
    });
    hitOsc.connect(hitEnv);
    hitEnv.connect(target);
    hitOsc.start(hitStart);
    hitOsc.stop(hitStart + hitDur + 0.01);
    stops.push(() => hitOsc.stop());
  }
}

function buildGlitchGraph(
  ctx: BaseAudioContext,
  recipe: SoundRecipe,
  target: AudioNode,
  t0: number,
  stops: Array<() => void>,
  opts: {
    dur: number;
    intensity: number;
    pitchMul: number;
    brightness: number;
    rng: ReturnType<typeof createRng>;
  }
) {
  const { dur, intensity, pitchMul, rng } = opts;
  const p = recipe.parameters;
  const density = paramNorm(p.glitchDensity, 68);
  const randomness = paramNorm(p.randomness, 50);
  const distortion = paramNorm(p.distortion, 55);

  const bus = ctx.createGain();
  bus.gain.value = 0.85;

  const bitcrush = createBitcrushNode(ctx, Math.round(10 - distortion * 6));
  const drive = createDistortionNode(ctx, 8 + distortion * 38);
  bus.connect(bitcrush);
  bitcrush.connect(drive);
  drive.connect(target);

  // Designed quantized rhythmic grid (stutter phrases + micro gaps)
  const sliceCount = Math.max(4, Math.round((6 + density * 22) * (dur / 0.8)));
  const stepDur = (dur * 0.9) / sliceCount;

  // Musical / data-packet frequency scale so glitch sounds designed, not random beeps
  const baseScale = [110, 165, 220, 330, 440, 660, 880, 1320, 1760, 2640];
  let cursor = t0;
  let lastFreq = 440 * pitchMul;

  for (let i = 0; i < sliceCount; i++) {
    const isStutter = i > 0 && rng.chance(0.35 + (1 - randomness) * 0.25);
    const isRest = rng.chance(0.18 - density * 0.08);
    const sliceLen = Math.max(0.014, stepDur * rng.range(0.55, 0.95));

    if (!isRest) {
      const freq = isStutter
        ? lastFreq
        : baseScale[rng.int(0, baseScale.length - 1)] *
          pitchMul *
          rng.range(1 - randomness * 0.18, 1 + randomness * 0.22);
      lastFreq = freq;

      const useNoise = rng.chance(0.32);
      const pan = rng.range(-0.7, 0.7);
      const panner = createStaticPanner(ctx, pan);

      if (useNoise) {
        const nSrc = createNoiseSource(
          ctx,
          sliceLen + 0.005,
          'white',
          recipe.seed + i * 97,
          false
        );
        const bp = createDynamicFilter(ctx, {
          type: 'bandpass',
          startFreq: Math.max(180, freq * 1.6),
          endFreq: Math.max(180, freq * 0.7),
          startTime: cursor,
          duration: sliceLen,
          qStart: 3.5,
        });
        const env = ctx.createGain();
        applyAdsrEnvelope(env.gain, {
          startTime: cursor,
          duration: sliceLen,
          peakGain: 0.35 + intensity * 0.35,
          attack: 0.003,
          decay: sliceLen * 0.6,
          sustain: 0.2,
          release: 0.005,
        });
        nSrc.connect(bp);
        bp.connect(env);
        env.connect(panner);
        panner.connect(bus);
        nSrc.start(cursor);
        nSrc.stop(cursor + sliceLen + 0.005);
        stops.push(() => nSrc.stop());
      } else {
        const { carrier, modulator } = createFmPair(ctx, {
          carrierWaveform: rng.chance(0.5) ? 'square' : 'sawtooth',
          modulatorWaveform: 'square',
          carrierFreq: freq,
          carrierEndFreq: rng.chance(0.4) ? freq * 0.5 : freq * 1.25,
          modFreq: freq * rng.range(0.5, 2.5),
          modDepth: freq * (0.3 + distortion * 1.4),
          startTime: cursor,
          duration: sliceLen,
        });
        const env = ctx.createGain();
        applyAdsrEnvelope(env.gain, {
          startTime: cursor,
          duration: sliceLen,
          peakGain: 0.22 + intensity * 0.28,
          attack: 0.003,
          decay: sliceLen * 0.5,
          sustain: 0.35,
          release: 0.005,
        });
        carrier.connect(env);
        env.connect(panner);
        panner.connect(bus);
        carrier.start(cursor);
        modulator.start(cursor);
        carrier.stop(cursor + sliceLen + 0.005);
        modulator.stop(cursor + sliceLen + 0.005);
        stops.push(() => {
          carrier.stop();
          modulator.stop();
        });
      }
    }

    cursor += stepDur;
  }
}

function buildGenericLayer(
  ctx: BaseAudioContext,
  layer: RecipeLayer,
  recipe: SoundRecipe,
  target: AudioNode,
  t0: number,
  stops: Array<() => void>,
  layerIndex: number
) {
  const p = recipe.parameters;
  const intensity = paramNorm(p.intensity, 70);
  const pitchMul = pitchMultiplier(p.pitch);
  const brightness = paramNorm(p.brightness, 60);

  const layerStart = t0 + Math.min(recipe.duration * 0.85, layer.startOffset ?? 0);
  const maxAvail = Math.max(0.03, recipe.duration - (layer.startOffset ?? 0));
  const layerDur = Math.max(
    0.03,
    Math.min(maxAvail, maxAvail * (layer.durationRatio ?? 0.92))
  );
  const peakGain = (layer.gain ?? 0.5) * (0.35 + intensity * 0.65);

  const panner = createStaticPanner(ctx, layer.pan ?? 0);
  panner.connect(target);

  const env = ctx.createGain();
  applyAdsrEnvelope(env.gain, {
    startTime: layerStart,
    duration: layerDur,
    peakGain,
    attack: layer.attack ?? Math.min(0.03, layerDur * 0.15),
    decay: layer.decay ?? layerDur * 0.4,
    sustain: layer.sustain ?? 0.3,
    release: layer.release ?? Math.min(0.25, layerDur * 0.35),
  });
  env.connect(panner);

  if (layer.type === 'filtered_noise' || layer.type === 'noise_burst') {
    const src = createNoiseSource(
      ctx,
      layerDur + 0.02,
      layer.noiseColor ?? 'pink',
      recipe.seed + layerIndex * 409,
      true
    );
    const filter = createDynamicFilter(ctx, {
      type: layer.filterType ?? 'bandpass',
      startFreq: (layer.freqStart ?? 400) * pitchMul * (0.7 + brightness * 0.6),
      endFreq: (layer.freqEnd ?? 2200) * pitchMul * (0.7 + brightness * 0.6),
      startTime: layerStart,
      duration: layerDur,
      qStart: layer.q ?? 1.4,
    });
    src.connect(filter);
    filter.connect(env);
    src.start(layerStart);
    src.stop(layerStart + layerDur + 0.02);
    stops.push(() => src.stop());
    return;
  }

  if (layer.type === 'fm_synth' || layer.type === 'metallic') {
    const cFreq = (layer.freqStart ?? 320) * pitchMul;
    const cEnd = (layer.freqEnd ?? cFreq * 0.85) * pitchMul;
    const { carrier, modulator } = createFmPair(ctx, {
      carrierWaveform: layer.waveform ?? 'sine',
      modulatorWaveform: 'sine',
      carrierFreq: cFreq,
      carrierEndFreq: cEnd,
      modFreq:
        (layer.modulationRate ?? (layer.type === 'metallic' ? cFreq * 1.47 : 18)) *
        pitchMul,
      modDepth: layer.modulationDepth ?? (layer.type === 'metallic' ? 280 : 120),
      startTime: layerStart,
      duration: layerDur,
    });
    carrier.connect(env);
    carrier.start(layerStart);
    modulator.start(layerStart);
    carrier.stop(layerStart + layerDur + 0.02);
    modulator.stop(layerStart + layerDur + 0.02);
    stops.push(() => {
      carrier.stop();
      modulator.stop();
    });
    return;
  }

  // Default oscillator / bitcrush / distortion layer
  const osc = createSweepOscillator(ctx, {
    waveform: layer.waveform ?? 'sine',
    startFreq: (layer.freqStart ?? 220) * pitchMul,
    endFreq: (layer.freqEnd ?? 110) * pitchMul,
    startTime: layerStart,
    duration: layerDur,
  });

  if (layer.modulationRate && layer.modulationDepth) {
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(layer.modulationRate, layerStart);
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(layer.modulationDepth * pitchMul, layerStart);
    lfoGain.gain.exponentialRampToValueAtTime(
      1,
      layerStart + Math.max(0.02, layerDur * 0.9)
    );
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    lfo.start(layerStart);
    lfo.stop(layerStart + layerDur + 0.02);
    stops.push(() => lfo.stop());
  }

  let chainTail: AudioNode = osc;
  if (layer.filterType) {
    const flt = createDynamicFilter(ctx, {
      type: layer.filterType,
      startFreq: (layer.freqStart ?? 800) * pitchMul,
      endFreq: (layer.freqEnd ?? 2400) * pitchMul,
      startTime: layerStart,
      duration: layerDur,
      qStart: layer.q ?? 1.2,
    });
    chainTail.connect(flt);
    chainTail = flt;
  }
  if (layer.type === 'bitcrush' || layer.bitDepth) {
    const bc = createBitcrushNode(ctx, layer.bitDepth ?? 5);
    chainTail.connect(bc);
    chainTail = bc;
  }
  if (layer.type === 'distortion' || layer.drive) {
    const dist = createDistortionNode(ctx, layer.drive ?? 24);
    chainTail.connect(dist);
    chainTail = dist;
  }

  chainTail.connect(env);
  osc.start(layerStart);
  osc.stop(layerStart + layerDur + 0.02);
  stops.push(() => osc.stop());
}
