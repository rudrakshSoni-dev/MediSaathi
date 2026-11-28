import { useEffect, useId, useRef, useState } from 'react';
import Fuse from 'fuse.js';
import { Search } from 'lucide-react';
import brandsData from '@data/brands.json';
import { api } from '../../lib/api.js';
import { useUi } from '../../store/ui.js';
import { useT } from '../../i18n/index.js';

const localFuse = new Fuse(brandsData.brands, { threshold: 0.35, ignoreLocation: true, ignoreFieldNorm: true, keys: ['brand', 'generics'] });
const searchLocal = (q) => localFuse.search(q, { limit: 8 }).map((r) => r.item);

/**
 * Brand search: server Fuse when online, bundled seed list when offline or on error.
 * @param {{ value: string, onChange: (text: string) => void, onSelect: (drug: object) => void, error?: string }} props
 */
export function DrugAutocomplete({ value, onChange, onSelect, error }) {
  const id = useId();
  const t = useT();
  const online = useUi((s) => s.online);
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const skipNext = useRef(false);

  useEffect(() => {
    if (skipNext.current) {
      skipNext.current = false;
      return undefined;
    }
    const q = value.trim();
    if (q.length < 2) {
      setResults([]);
      return undefined;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      let list;
      if (online) {
        try {
          list = (await api(`/api/drugs/search?q=${encodeURIComponent(q)}&limit=8`)).results;
        } catch {
          list = searchLocal(q);
        }
      } else {
        list = searchLocal(q);
      }
      if (!cancelled) {
        setResults(list);
        setOpen(true);
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [value, online]);

  const listId = `${id}-list`;
  const showList = open && results.length > 0;
  const hint = online ? t('form.hintOnline') : t('form.hintOffline');

  return (
    <div className="relative flex flex-col gap-1">
      <label htmlFor={id} className="font-semibold">
        {t('form.name')}
      </label>
      <p className="text-sm text-muted">{hint}</p>
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input
          id={id}
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-invalid={!!error || undefined}
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => results.length && setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          className={`min-h-12 w-full rounded-xl border-2 bg-surface pr-3 pl-10 text-lg text-fg ${error ? 'border-danger' : 'border-border'}`}
        />
      </div>
      {error && (
        <p role="alert" className="text-sm font-semibold text-danger">
          {error}
        </p>
      )}
      {showList && (
        <ul id={listId} role="listbox" className="absolute top-full z-30 mt-1 max-h-80 w-full overflow-y-auto rounded-xl border-2 border-border bg-surface shadow-lg">
          {results.map((d) => (
            <li key={d.id} role="option" aria-selected="false">
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  skipNext.current = true;
                  setOpen(false);
                  onSelect(d);
                }}
                className="flex min-h-14 w-full flex-col items-start justify-center px-4 py-2 text-left hover:bg-surface-2"
              >
                <span className="font-bold">{d.brand}</span>
                <span className="text-sm text-muted">
                  {[d.strength, d.generics.join(' + ')].filter(Boolean).join(' · ')}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
