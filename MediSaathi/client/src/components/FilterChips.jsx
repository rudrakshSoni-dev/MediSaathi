/**
 * Wrapping row of toggle chips (one selected). Each chip ≥ 48 px tall, icon + text.
 * @param {{ label: string, value: string, options: { value: string, label: string, icon?: import('react').ComponentType<any> }[], onChange: (v: string) => void }} props
 */
export function FilterChips({ label, value, options, onChange }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map(({ value: v, label: l, icon: Icon }) => {
        const on = v === value;
        return (
          <button
            key={v}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(v)}
            className={`inline-flex min-h-12 items-center gap-2 rounded-full border-2 px-4 font-semibold ${on ? 'border-primary bg-primary-soft text-fg' : 'border-border bg-surface text-muted'}`}
          >
            {Icon && <Icon className="size-5" aria-hidden="true" />}
            {l}
          </button>
        );
      })}
    </div>
  );
}
