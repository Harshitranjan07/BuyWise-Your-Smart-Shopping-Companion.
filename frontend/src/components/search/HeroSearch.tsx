import React, { useEffect, useId, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Link2, Loader2, Search, X } from 'lucide-react';
import { api } from '@/lib/api';
import { cn, formatInr, resolveAssetUrl } from '@/lib/utils';
import { Button } from '../ui/primitives';

interface AutocompleteItem {
  id: string;
  title: string;
  brand: string;
  variant: string;
  categorySlug: string;
  imageUrl: string | null;
  lowestPrice: number | null;
  source: 'live' | 'demo';
}

const POPULAR_SEARCHES = [
  'Bedsheet',
  'Coffee Maker',
  'Office Chair',
  'iPhone 17',
  'Nike Pegasus 41',
  'Perfume',
  'Sony WH-1000XM5',
];

export function HeroSearch({
  initialQuery = '',
  showPopular = true,
}: {
  initialQuery?: string;
  showPopular?: boolean;
}) {
  const navigate = useNavigate();
  const [value, setValue] = useState(initialQuery);
  const [urlMode, setUrlMode] = useState(false);
  const [suggestions, setSuggestions] = useState<AutocompleteItem[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();

  useEffect(() => {
    setValue(initialQuery);
  }, [initialQuery]);

  const looksLikeUrl = (text: string) => /^https?:\/\//i.test(text.trim());

  useEffect(() => {
    const trimmed = value.trim();
    if (!trimmed || urlMode || looksLikeUrl(trimmed)) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(() => {
      api
        .getAutocomplete(trimmed)
        .then((res) => setSuggestions(res.suggestions))
        .catch(() => setSuggestions([]));
    }, 150);

    return () => clearTimeout(timer);
  }, [value, urlMode]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setShowDropdown(false);
    const trimmed = value.trim();
    if (!trimmed) {
      navigate('/search');
      return;
    }

    if (urlMode || looksLikeUrl(trimmed)) {
      setLoading(true);
      try {
        const res = await api.resolveUrl(trimmed);
        if (res.success && res.product) {
          navigate(`/product/${encodeURIComponent(res.product.id)}`, {
            state: {
              resolvedFromUrl: trimmed,
              sourceRetailer: res.parsed?.retailerName,
              urlNotice: res.notice,
            },
          });
        } else {
          setError(res.error || 'Could not resolve a matching product from that link.');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to process this URL.');
      } finally {
        setLoading(false);
      }
      return;
    }

    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const handlePasteUrlClick = async () => {
    setError(null);
    setUrlMode((prev) => !prev);
    try {
      if (!urlMode && navigator.clipboard?.readText) {
        const clip = await navigator.clipboard.readText();
        if (looksLikeUrl(clip)) {
          setValue(clip.trim());
        }
      }
    } catch {
      // Clipboard read not permitted
    }
    inputRef.current?.focus();
  };

  return (
    <div ref={containerRef} className="w-full">
      <div className="relative">
        <form
          onSubmit={handleSubmit}
          className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 rounded-lg border border-surface-border bg-surface-card p-1.5 focus-within:border-brand-primary transition-colors"
        >
          <div className="flex flex-1 items-center gap-2 min-w-0 pl-2">
            {urlMode || looksLikeUrl(value) ? (
              <Link2 className="h-4 w-4 text-brand-primary shrink-0" />
            ) : (
              <Search className="h-4 w-4 text-ink-muted shrink-0" />
            )}
            <input
              ref={inputRef}
              type="text"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setError(null);
                setShowDropdown(true);
              }}
              onFocus={() => setShowDropdown(true)}
              aria-label="Search any product or paste a product link"
              aria-autocomplete="list"
              aria-controls={listboxId}
              placeholder={
                urlMode
                  ? 'Paste URL from amazon.in, flipkart.com, myntra.com...'
                  : 'Search any product or paste a link...'
              }
              className="w-full bg-transparent py-1.5 text-sm text-ink-primary placeholder:text-ink-muted focus:outline-none"
            />
            {value && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setValue('');
                  setError(null);
                  setSuggestions([]);
                  inputRef.current?.focus();
                }}
                className="rounded p-1 text-ink-muted hover:text-ink-primary"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 w-full sm:w-auto justify-end border-t sm:border-t-0 pt-1.5 sm:pt-0 border-surface-border">
            <button
              type="button"
              onClick={handlePasteUrlClick}
              className={cn(
                'inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors',
                urlMode
                  ? 'border-brand-primary bg-brand-primary/10 text-brand-primary'
                  : 'border-surface-border bg-surface-elevated text-ink-muted hover:text-ink-primary'
              )}
            >
              <Link2 className="h-3.5 w-3.5" />
              <span>URL</span>
            </button>

            <Button type="submit" disabled={loading} size="sm">
              {loading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Searching</span>
                </>
              ) : (
                <span>Search</span>
              )}
            </Button>
          </div>
        </form>

        {showDropdown && suggestions.length > 0 && !urlMode && !looksLikeUrl(value) && (
          <ul
            id={listboxId}
            role="listbox"
            className="absolute left-0 right-0 top-full z-30 mt-1.5 max-h-72 overflow-auto rounded-lg border border-surface-border bg-surface-card divide-y divide-surface-border"
          >
            {suggestions.map((item) => (
              <li key={item.id} role="option" aria-selected={false}>
                <button
                  type="button"
                  onClick={() => {
                    setShowDropdown(false);
                    navigate(`/product/${encodeURIComponent(item.id)}`);
                  }}
                  className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left hover:bg-surface-elevated transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {item.imageUrl && (
                      <img
                        src={resolveAssetUrl(item.imageUrl)}
                        alt={item.title}
                        className="h-8 w-8 rounded object-cover border border-surface-border shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-ink-primary">{item.title}</p>
                      <p className="text-[11px] text-ink-muted">
                        {item.brand} · {item.variant}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-ink-primary tabular-nums shrink-0">
                    {formatInr(item.lowestPrice)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="mt-2 flex items-start gap-2 rounded-md border border-red-500/30 bg-red-500/5 px-3 py-2 text-xs text-red-600 dark:text-red-400"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {showPopular && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-ink-muted mr-1">Try:</span>
          {POPULAR_SEARCHES.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => navigate(`/search?q=${encodeURIComponent(term)}`)}
              className="rounded-md border border-surface-border bg-surface-elevated/60 px-2.5 py-1 text-ink-muted hover:border-brand-primary/50 hover:text-ink-primary transition-colors"
            >
              {term}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
