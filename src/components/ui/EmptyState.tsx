import React from 'react';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
}) => {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6 border border-dashed border-[#18181F]/18 rounded-3xl bg-white/75 backdrop-blur-sm">
      <div className="w-12 h-12 rounded-2xl bg-[#EDE9FE] border border-[#7C3AED]/20 flex items-center justify-center text-[#6D28D9] mb-3.5">
        {icon}
      </div>
      <h3 className="text-sm font-semibold text-[#18181F]">{title}</h3>
      <p className="text-xs text-[#5A5A68] max-w-sm mt-1.5 leading-relaxed">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
};
