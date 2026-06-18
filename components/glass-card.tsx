import React from "react";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  hover?: boolean;
  glow?: boolean;
}

export function GlassCard({
  children,
  hover = true,
  glow = false,
  className = "",
  ...props
}: GlassCardProps) {
  return (
    <div
      className={`
        rounded-2xl border border-border-glass backdrop-blur-xl p-6
        ${glow ? "shadow-[0_0_25px_rgba(109,93,251,0.15)]" : "shadow-[0_8px_32px_0_rgba(0,0,0,0.3)]"}
        ${hover ? "hover:bg-white/[0.06] hover:border-primary/40 hover:shadow-[0_12px_40px_rgba(109,93,251,0.15)] transition-all duration-300 ease-[cubic-bezier(0.25,0.8,0.25,1)]" : ""}
        bg-white/[0.03]
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
}
