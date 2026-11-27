export function Wordmark({ name, className = '' }: { name: string; className?: string }) {
  return (
    <span className={`display text-[1.05rem] leading-none tracking-[0.28em] text-ink ${className}`}>{name}</span>
  );
}
