import React from 'react';

interface BhonpuProps {
  color: string;
  ink: string;
  honking: boolean;
  playing: boolean;
  size?: number;
  uid: string;
}

/**
 * Hand-drawn bulb horn ("bhonpu"): rubber bulb + brass tube + flared bell.
 * `honking` squeezes the bulb and shakes the bell once; `playing` keeps sound
 * waves pulsing out of the bell for as long as the clip plays.
 */
export const Bhonpu: React.FC<BhonpuProps> = ({ color, ink, honking, playing, size = 150, uid }) => {
  const brass = `brass-${uid}`;
  const bulbG = `bulb-${uid}`;
  return (
    <svg
      className={`bhonpu ${honking ? 'is-honking' : ''} ${playing ? 'is-playing' : ''}`}
      viewBox="0 0 200 110"
      width={size}
      height={(size * 110) / 200}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={brass} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE9A3" />
          <stop offset="0.35" stopColor="#F5B82E" />
          <stop offset="0.7" stopColor="#C98510" />
          <stop offset="1" stopColor="#8A5A06" />
        </linearGradient>
        <radialGradient id={bulbG} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="0.25" stopColor={color} />
          <stop offset="1" stopColor={ink} />
        </radialGradient>
      </defs>

      {/* sound waves */}
      <g className="bhonpu-waves" fill="none" strokeLinecap="round" strokeWidth="5">
        <path d="M168 40 Q178 55 168 70" stroke={color} />
        <path d="M178 30 Q194 55 178 80" stroke="#FFB300" />
        <path d="M188 22 Q208 55 188 88" stroke={color} />
      </g>

      <g className="bhonpu-body">
        {/* tassel ribbon */}
        <g className="bhonpu-tassel">
          <path d="M70 62 L64 92 L72 86 L76 94 L78 62 Z" fill="#FFC72C" stroke="#1B1340" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M78 62 L84 90 L88 82 L94 88 L86 60 Z" fill="#E6007E" stroke="#1B1340" strokeWidth="2.5" strokeLinejoin="round" />
        </g>
        {/* tube */}
        <rect x="74" y="49" width="46" height="12" rx="3" fill={`url(#${brass})`} stroke="#1B1340" strokeWidth="3" />
        {/* bell */}
        <path
          d="M116 48 C134 48 148 34 166 18 L166 92 C148 76 134 62 116 62 Z"
          fill={`url(#${brass})`}
          stroke="#1B1340"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <ellipse cx="166" cy="55" rx="7" ry="37" fill="#7A4A04" stroke="#1B1340" strokeWidth="3" />
        <ellipse cx="166" cy="55" rx="3" ry="28" fill="#2A1A02" />
        {/* collar */}
        <rect x="64" y="42" width="14" height="26" rx="4" fill={`url(#${brass})`} stroke="#1B1340" strokeWidth="3" />
        <line x1="71" y1="44" x2="71" y2="66" stroke="#FFF3C4" strokeWidth="2" opacity="0.7" />
      </g>

      {/* rubber bulb */}
      <g className="bhonpu-bulb">
        <ellipse cx="38" cy="55" rx="30" ry="29" fill={`url(#${bulbG})`} stroke="#1B1340" strokeWidth="3" />
        <path d="M20 40 Q38 30 56 40" fill="none" stroke="#1B1340" strokeOpacity="0.25" strokeWidth="2.5" />
        <path d="M14 56 Q38 46 62 56" fill="none" stroke="#1B1340" strokeOpacity="0.25" strokeWidth="2.5" />
        <path d="M18 71 Q38 63 58 71" fill="none" stroke="#1B1340" strokeOpacity="0.25" strokeWidth="2.5" />
        <ellipse cx="28" cy="42" rx="8" ry="5" fill="#fff" opacity="0.55" transform="rotate(-25 28 42)" />
      </g>
    </svg>
  );
};
