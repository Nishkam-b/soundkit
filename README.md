# SoundKit by Nishtek

Free, browser-based procedural sound effects generation studio.
**"Create professional sound effects. No expensive software. No AI credits. Just sound."**

Live URL (GitHub Pages): `https://nishtek.in/soundkit/`

## Features

- **Horn OK Please Soundboard (home page)**: 102 real CC0 sound effects (horns, meme reactions, reel transitions, mandir & mela, paisa & games, notifications, everyday sounds) with Indian truck-art design, animated bulb-horn ("bhonpu") buttons, Hinglish labels, search, favourites and one-click MP3 download. Clips come from the [Lots of Sounds](https://github.com/lotsofsounds/free-sound-effects-api) CC0 sample collection and are fetched into `public/sounds/` at build time by `scripts/fetch-sounds.mjs` (run it locally too: `node scripts/fetch-sounds.mjs`).
- The procedural studio below now lives at `#studio`.

- **60 Procedural Sound Presets** across Cinematic, Transitions, Technology, UI Sounds, Cartoon, Fantasy, Environment, Mechanical, and Gaming.
- **Separate CC0 Acoustic Foley Library**: 6 verified CC0 1.0 recordings stored locally under `public/samples/foley/` with source and license metadata.
- **Real-Time & Offline Web Audio Engine**: Modular DSP synthesis (`OfflineAudioContext`, Tone.js, seeded noise, oscillators, FM pairs, dynamic filters, algorithmic reverb, delay, distortion/bitcrusher, stereo panning, peak normalization).
- **WaveSurfer.js Waveform Visualisation**: Real rendered buffer waveforms with click-to-seek and peak dBFS readouts.
- **Multitrack Sound Editor**: Layer sounds on a seconds-based timeline with independent trims, fades, pitch, pan, mute/solo, and reverb sends.
- **Lossless & Compressed Exports**: 16-bit & 24-bit mono/stereo WAV (`44.1 kHz` / `48 kHz`), 192 kbps MP3, and browser-supported Opus WebM/OGG.
- **Local Persistence**: IndexedDB project storage + JSON recipe import/export.

## Development

```bash
npm install
npm run dev
npm test
npm run build
```

## GitHub Pages Deployment (`nishtek.in/soundkit/`)

This repository includes `.github/workflows/pages.yml` configured to build with `VITE_BASE_PATH=/soundkit/` and deploy via GitHub Actions Pages.
