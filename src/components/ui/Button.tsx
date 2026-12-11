import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const VARIANT_STYLES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#18181F] text-white hover:bg-[#2B2B36] active:bg-[#101015] border border-[#18181F] shadow-sm',
  secondary:
    'bg-white text-[#18181F] hover:bg-[#FAF8F4] border border-[#18181F]/15 shadow-[0_1px_2px_rgba(24,24,31,0.04)]',
  ghost:
    'bg-transparent text-[#4A4A57] hover:text-[#18181F] hover:bg-[#18181F]/5 border border-transparent',
  danger:
    'bg-[#FFE8E5] text-[#B42318] hover:bg-[#FFD7D2] border border-[#F04438]/25',
};

const SIZE_STYLES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5 rounded-full',
  md: 'h-9 px-4 text-sm gap-2 rounded-full',
  lg: 'h-10 px-5 text-sm gap-2 rounded-full',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'secondary',
  size = 'md',
  leftIcon,
  rightIcon,
  className = '',
  children,
  disabled,
  ...rest
}) => {
  return (
    <button
      type="button"
      disabled={disabled}
      className={`inline-flex items-center justify-center font-medium transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/60 disabled:opacity-45 disabled:pointer-events-none cursor-pointer ${VARIANT_STYLES[variant]} ${SIZE_STYLES[size]} ${className}`}
      {...rest}
    >
      {leftIcon}
      {children}
      {rightIcon}
    </button>
  );
};
