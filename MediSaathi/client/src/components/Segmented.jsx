/**
 * Segmented choice (radio group) with big touch targets. Options wrap onto
 * more rows on narrow screens / large text instead of overlapping.
 * @param {{ label: string, value: string, options: { value: string, label: string, icon?: import('react').ComponentType<any> }[], onChange: (v: string) => void }} props
 */
export function Segmented({ label, value, options, onChange }) {
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">{label}</legend>
      <div role="radiogroup" className="flex flex-wrap gap-2">
        {options.map(({ value: v, label: l, icon: Icon }) => {
          const on = v === value;
          return (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(v)}
              className={`flex min-h-14 min-w-0 grow basis-[5.5rem] flex-col items-center justify-center gap-1 rounded-xl border-2 px-2 py-1 text-center leading-tight font-semibold ${on ? 'border-primary bg-primary-soft text-fg' : 'border-border bg-surface text-muted'}`}
            >
              {Icon && <Icon className="size-5" aria-hidden="true" />}
              <span>{l}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
