import type { ReactNode } from 'react';

interface FrameProps {
  children: ReactNode;
  className?: string;
}

const CORNERS = ['-top-[7px] -left-[7px]', '-top-[7px] -right-[7px]', '-bottom-[7px] -left-[7px]', '-bottom-[7px] -right-[7px]'];

/**
 * Hairline box with small outlined square markers on its corners.
 * Horizontal dashed lines are NOT drawn here — they only appear around the
 * big accent panels (see EdgeLines in site-rails.tsx).
 */
export function Frame({ children, className = '' }: FrameProps) {
  return (
    <div className={`relative border border-[var(--rail)] ${className}`}>
      {children}
      {CORNERS.map((pos) => (
        <span
          key={pos}
          aria-hidden="true"
          className={`absolute ${pos} z-[1] w-[14px] h-[14px] rounded-[3px] border border-[var(--rail)] bg-[var(--bg)]`}
        />
      ))}
    </div>
  );
}
