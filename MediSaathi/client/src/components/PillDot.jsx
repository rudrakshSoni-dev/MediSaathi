/** Medicine colour dot (decorative; the name is always shown next to it). */
export function PillDot({ color = 'blue', className = 'size-4' }) {
  return <span aria-hidden="true" className={`inline-block shrink-0 rounded-full ${className}`} style={{ background: `var(--ms-pill-${color})` }} />;
}
