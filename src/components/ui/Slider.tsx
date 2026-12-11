import React from 'react';

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  formatValue?: (value: number) => string;
  onChange: (value: number) => void;
  disabled?: boolean;
}

export const StudioSlider: React.FC<SliderProps> = ({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  formatValue,
  onChange,
  disabled = false,
}) => {
  const display = formatValue ? formatValue(value) : `${value}${unit}`;
  const pct = max === min ? 0 : ((value - min) / (max - min)) * 100;

  return (
    <div className={`space-y-1.5 ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
      <div className="flex items-center justify-between text-xs">
        <span className="text-[#3A3A46] font-medium tracking-tight">{label}</span>
        <span className="font-mono text-[11px] font-medium text-[#18181F] tabular-nums bg-[#F4F1EA] px-2 py-0.5 rounded-full border border-[#18181F]/10">
          {display}
        </span>
      </div>
      <div className="relative flex items-center">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(Number(e.target.value))}
          className="studio-slider"
          style={{
            background: `linear-gradient(to right, #7C3AED 0%, #7C3AED ${pct}%, #E5E0D5 ${pct}%, #E5E0D5 100%)`,
          }}
        />
      </div>
    </div>
  );
};
