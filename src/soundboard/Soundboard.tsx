import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Bhonpu } from './Bhonpu';
import {
  BOARD_CATEGORIES,
  BOARD_SOUNDS,
  categoryInfo,
  type BoardCategory,
  type BoardSound,
} from './manifest';
import './soundboard.css';

const FAV_KEY = 'soundkit.board.favs';
const POPS = ['पीं पीं!', 'पों पों!', 'Honk!', 'भोंपू!', 'Peep!', 'ढिंचक!'];

function loadFavs(): Set<string> {
  try {
    const raw = localStorage.getItem(FAV_KEY);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

interface PlayState {
  duration: number;
  startedAt: number;
}

type Filter = BoardCategory | 'all' | 'favs';

export const Soundboard: React.FC = () => {
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [favs, setFavs] = useState<Set<string>>(loadFavs);
  const [playing, setPlaying] = useState<Record<string, PlayState>>({});
  const [honking, setHonking] = useState<Record<string, number>>({});
  const [pops, setPops] = useState<Record<string, string>>({});
  const audios = useRef<Map<string, HTMLAudioElement>>(new Map());

  useEffect(() => {
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify([...favs]));
    } catch {
      /* storage unavailable */
    }
  }, [favs]);

  const stopOne = useCallback((id: string) => {
    const a = audios.current.get(id);
    if (a) {
      a.pause();
      a.currentTime = 0;
    }
    setPlaying((p) => {
      const n = { ...p };
      delete n[id];
      return n;
    });
  }, []);

  const stopAll = useCallback(() => {
    audios.current.forEach((a) => {
      a.pause();
      a.currentTime = 0;
    });
    setPlaying({});
  }, []);

  const play = useCallback((s: BoardSound) => {
    let a = audios.current.get(s.id);
    if (!a) {
      a = new Audio(s.file);
      a.preload = 'auto';
      audios.current.set(s.id, a);
      a.addEventListener('ended', () =>
        setPlaying((p) => {
          const n = { ...p };
          delete n[s.id];
          return n;
        })
      );
    }
    const el = a;
    el.currentTime = 0;
    const start = () =>
      setPlaying((p) => ({
        ...p,
        [s.id]: { duration: Number.isFinite(el.duration) ? el.duration : 1, startedAt: Date.now() },
      }));
    if (el.readyState >= 1) start();
    else el.addEventListener('loadedmetadata', start, { once: true });
    void el.play().catch(() => undefined);

    const stamp = Date.now();
    setHonking((h) => ({ ...h, [s.id]: stamp }));
    setPops((p) => ({ ...p, [s.id]: POPS[Math.floor(Math.random() * POPS.length)] }));
    setTimeout(() => {
      setHonking((h) => {
        if (h[s.id] !== stamp) return h;
        const n = { ...h };
        delete n[s.id];
        return n;
      });
    }, 700);
  }, []);

  const toggleFav = (id: string) =>
    setFavs((f) => {
      const n = new Set(f);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const randomHorn = useCallback(() => {
    const horns = BOARD_SOUNDS.filter((s) => s.category === 'horn');
    play(horns[Math.floor(Math.random() * horns.length)]);
  }, [play]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      if (e.key === 'Escape') stopAll();
      if (e.key.toLowerCase() === 'h') randomHorn();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [randomHorn, stopAll]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BOARD_SOUNDS.filter((s) => {
      if (filter === 'favs' && !favs.has(s.id)) return false;
      if (filter !== 'all' && filter !== 'favs' && s.category !== filter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.desi.toLowerCase().includes(q) ||
        categoryInfo(s.category).title.toLowerCase().includes(q)
      );
    });
  }, [filter, query, favs]);

  const grouped = useMemo(() => {
    if (filter !== 'all' || query.trim()) return null;
    return BOARD_CATEGORIES.map((c) => ({
      cat: c,
      sounds: visible.filter((s) => s.category === c.id),
    }));
  }, [filter, query, visible]);

  const anyPlaying = Object.keys(playing).length > 0;
  const heroHonk = Object.keys(honking).some((id) => BOARD_SOUNDS.find((s) => s.id === id)?.category === 'horn');

  const renderTile = (s: BoardSound) => {
    const c = categoryInfo(s.category);
    const p = playing[s.id];
    return (
      <div
        key={s.id}
        className={`tile ${p ? 'tile-playing' : ''}`}
        style={{ ['--cat' as string]: c.color, ['--ink' as string]: c.ink }}
      >
        <button
          type="button"
          className="tile-press"
          onClick={() => (p && !honking[s.id] ? stopOne(s.id) : play(s))}
          aria-label={`Play ${s.name}`}
        >
          {honking[s.id] && <span className="tile-pop">{pops[s.id]}</span>}
          <Bhonpu uid={s.id} color={c.color} ink={c.ink} honking={!!honking[s.id]} playing={!!p} />
          <span className="tile-name">{s.name}</span>
          <span className="tile-desi">{s.desi}</span>
        </button>
        <div className="tile-bar">
          {p && (
            <span
              key={p.startedAt}
              className="tile-bar-fill"
              style={{ animationDuration: `${Math.max(p.duration, 0.2)}s` }}
            />
          )}
        </div>
        <div className="tile-actions">
          <button
            type="button"
            className={`chip-btn ${favs.has(s.id) ? 'is-fav' : ''}`}
            onClick={() => toggleFav(s.id)}
            aria-label={favs.has(s.id) ? 'Remove from favourites' : 'Add to favourites'}
            title="Favourite"
          >
            {favs.has(s.id) ? '♥' : '♡'}
          </button>
          <a
            className="chip-btn"
            href={s.file}
            download={`${s.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-soundkit.mp3`}
            title="Download MP3"
            aria-label={`Download ${s.name}`}
          >
            ⬇ MP3
          </a>
        </div>
      </div>
    );
  };

  return (
    <div className="board">
      <Toran />

      <header className="truck">
        <div className="truck-top">
          <span className="truck-brand">
            Nishtek <b>SoundKit</b>
          </span>
          <span className="truck-free">FREE · NO LOGIN · CC0</span>
        </div>

        <div className="truck-panel">
          <div className="truck-copy">
            <p className="truck-kicker">ध्वनि का अड्डा</p>
            <h1 className="truck-title">
              <span>Horn</span> <span className="ok">OK</span> <span>Please</span>
            </h1>
            <p className="truck-sub">
              {BOARD_SOUNDS.length} free sound effects for reels, memes and videos. Dabao, suno,
              download karo. Commercial use bhi free.
            </p>
            <div className="truck-ctas">
              <button type="button" className="cta cta-main" onClick={randomHorn}>
                Bajao random horn
              </button>
              <button type="button" className="cta" onClick={stopAll} disabled={!anyPlaying}>
                Sab band karo
              </button>
            </div>
            <p className="truck-hint">
              Shortcut: <kbd>H</kbd> = horn, <kbd>Esc</kbd> = stop
            </p>
          </div>

          <button type="button" className="hero-horn" onClick={randomHorn} aria-label="Play a random horn">
            <span className="hero-dabao">दबाओ!</span>
            <Bhonpu uid="hero" color="#E8262B" ink="#7A0D10" honking={heroHonk} playing={heroHonk} size={320} />
          </button>
        </div>

        <div className="truck-foot">
          <span className="eye">◉</span>
          <span>Buri nazar wale, tera sound bhi free</span>
          <span className="eye">◉</span>
        </div>
      </header>

      <nav className="filters" aria-label="Sound categories">
        <div className="search">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search: horn, whoosh, taali, patakha..."
            aria-label="Search sounds"
          />
        </div>
        <div className="pills">
          <FilterPill active={filter === 'all'} onClick={() => setFilter('all')} color="#1B1340">
            Sab ({BOARD_SOUNDS.length})
          </FilterPill>
          {BOARD_CATEGORIES.map((c) => (
            <FilterPill key={c.id} active={filter === c.id} onClick={() => setFilter(c.id)} color={c.color}>
              {c.title}
            </FilterPill>
          ))}
          <FilterPill active={filter === 'favs'} onClick={() => setFilter('favs')} color="#E6007E">
            ♥ Favourites ({favs.size})
          </FilterPill>
        </div>
      </nav>

      <main className="sections">
        {grouped
          ? grouped.map(({ cat, sounds }) => (
              <section key={cat.id} className="section" style={{ ['--cat' as string]: cat.color }}>
                <h2 className="section-title">
                  <span className="section-hi">{cat.hindi}</span>
                  {cat.title}
                  <span className="section-count">{sounds.length}</span>
                </h2>
                <div className="grid">{sounds.map(renderTile)}</div>
              </section>
            ))
          : (
              <section className="section">
                {visible.length === 0 ? (
                  <p className="empty">
                    {filter === 'favs'
                      ? 'Abhi koi favourite nahi. Kisi bhi sound pe ♡ dabao.'
                      : 'Kuch nahi mila. Doosra word try karo.'}
                  </p>
                ) : (
                  <div className="grid">{visible.map(renderTile)}</div>
                )}
              </section>
            )}
      </main>

      <footer className="board-foot">
        <div className="foot-card">
          <h3>Apna sound banana hai?</h3>
          <p>Procedural studio mein whoosh, riser aur UI sounds khud design karo, WAV ya MP3 mein export karo.</p>
          <a className="cta cta-main" href="#studio">
            Open Sound Studio
          </a>
        </div>
        <p className="credits">
          All sounds are from the{' '}
          <a href="https://github.com/lotsofsounds/free-sound-effects-api" target="_blank" rel="noreferrer">
            Lots of Sounds
          </a>{' '}
          CC0 collection: free for personal and commercial use, no credit needed.
          <br />
          Made by <a href="https://www.instagram.com/nishkambhatia/" target="_blank" rel="noreferrer">@nishkambhatia</a> · Nishtek
        </p>
      </footer>
    </div>
  );
};

const FilterPill: React.FC<{ active: boolean; onClick: () => void; color: string; children: React.ReactNode }> = ({
  active,
  onClick,
  color,
  children,
}) => (
  <button
    type="button"
    className={`pill ${active ? 'pill-on' : ''}`}
    style={{ ['--cat' as string]: color }}
    onClick={onClick}
    aria-pressed={active}
  >
    {children}
  </button>
);

/** Marigold-and-mango-leaf toran hanging across the top of the page. */
const Toran: React.FC = () => {
  const n = 26;
  return (
    <div className="toran" aria-hidden="true">
      <svg viewBox={`0 0 ${n * 40} 70`} preserveAspectRatio="xMidYMin slice">
        <path d={`M0 6 Q${n * 20} 30 ${n * 40} 6`} stroke="#5B3A12" strokeWidth="2" fill="none" />
        {Array.from({ length: n }).map((_, i) => {
          const x = i * 40 + 20;
          const t = (x / (n * 40)) * 2 - 1;
          const y = 6 + 24 * (1 - t * t);
          const leaf = i % 2 === 0;
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              {leaf ? (
                <path d="M0 0 C10 10 8 30 0 40 C-8 30 -10 10 0 0 Z" fill="#2E8B3A" stroke="#1D5C24" strokeWidth="1.5" />
              ) : (
                <>
                  <circle cy="9" r="9" fill={i % 4 === 1 ? '#FF8A00' : '#FFC72C'} stroke="#C25E00" strokeWidth="1.5" />
                  <circle cy="25" r="8" fill={i % 4 === 1 ? '#FFC72C' : '#FF8A00'} stroke="#C25E00" strokeWidth="1.5" />
                  <circle cy="9" r="3" fill="#C25E00" opacity="0.5" />
                  <circle cy="25" r="3" fill="#C25E00" opacity="0.5" />
                </>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export default Soundboard;
