import { ReactNode } from "react";

export type HealthStatusVariant = 'connected' | 'info-needed' | 'multiple-paths';

interface HealthStatusProps {
  variant: HealthStatusVariant;
  className?: string;
}

export function HealthStatus({ variant, className = '' }: HealthStatusProps) {
  const config: Record<HealthStatusVariant, { label: string; indicator: ReactNode; textClass: string }> = {
    'connected': {
      label: 'Connected Context',
      indicator: (
        <span className="relative flex h-1.5 w-1.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#3D8B7A] opacity-40"></span>
          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#3D8B7A]"></span>
        </span>
      ),
      textClass: 'text-[var(--text-primary)] opacity-80'
    },
    'info-needed': {
      label: 'Information Needed',
      indicator: (
        <span className="w-1.5 h-1.5 rounded-full border border-[#C96778] bg-transparent flex items-center justify-center">
          <span className="w-0.5 h-0.5 rounded-full bg-[#C96778]"></span>
        </span>
      ),
      textClass: 'text-[#C96778] opacity-90'
    },
    'multiple-paths': {
      label: 'Multiple Reasoning Paths',
      indicator: (
        <div className="flex gap-[2px]">
          <span className="w-1 h-1 rounded-full bg-[#D9A441] opacity-60"></span>
          <span className="w-1 h-1 rounded-full bg-[#D9A441] opacity-80"></span>
          <span className="w-1 h-1 rounded-full bg-[#D9A441]"></span>
        </div>
      ),
      textClass: 'text-[#D9A441] opacity-90'
    }
  };

  const { label, indicator, textClass } = config[variant];

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <div className="flex items-center justify-center w-3 h-3 shrink-0">
        {indicator}
      </div>
      <span className={`text-[10px] font-mono font-medium tracking-wide uppercase ${textClass}`}>
        {label}
      </span>
    </div>
  );
}
