import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'accent' | 'outline' | 'amber' | 'mint' | 'coral';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  className = '',
}) => {
  const styles =
    variant === 'accent'
      ? 'bg-[#EDE9FE] text-[#5B21B6] border-[#7C3AED]/25'
      : variant === 'amber'
        ? 'bg-[#FEF08A] text-[#18181F] border-[#18181F]/15'
        : variant === 'mint'
          ? 'bg-[#CCFBF1] text-[#115E59] border-[#0F766E]/20'
          : variant === 'coral'
            ? 'bg-[#FFE4DE] text-[#9A3412] border-[#EA580C]/20'
            : variant === 'outline'
              ? 'bg-white/70 text-[#4B4B57] border-[#18181F]/15'
              : 'bg-[#F3EFE6] text-[#2E2E38] border-[#18181F]/12';

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-[11px] font-semibold rounded-full border tracking-wide uppercase ${styles} ${className}`}
    >
      {children}
    </span>
  );
};
