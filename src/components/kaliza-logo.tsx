export function KalizaMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="var(--primary)" />
      <path d="M10 8v16M10 16l9-8M13 13.5L21 24" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function KalizaLogo() {
  return (
    <span className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-foreground">
      <KalizaMark /> Kaliza
    </span>
  );
}
