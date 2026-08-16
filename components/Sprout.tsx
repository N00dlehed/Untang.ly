/** A tiny two-leaf sprout, used as the app mark and for gentle empty states. */
export function Sprout({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M32 58 V30" stroke="var(--bark)" strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M32 34 C 18 34 14 22 14 14 C 26 14 32 22 32 34 Z" fill="var(--moss-light)" />
      <path d="M32 28 C 46 28 50 16 50 8 C 38 8 32 16 32 28 Z" fill="var(--moss)" />
      <path d="M32 34 C 24 32 20 26 18 20" stroke="var(--moss-deep)" strokeWidth={1.4} fill="none" opacity={0.5} />
      <path d="M32 28 C 40 26 44 20 46 14" stroke="var(--moss-deep)" strokeWidth={1.4} fill="none" opacity={0.5} />
    </svg>
  );
}
