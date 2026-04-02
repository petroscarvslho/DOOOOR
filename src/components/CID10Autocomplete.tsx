import { useState, useRef, useEffect, memo } from 'react';

interface CID10Entry {
  code: string;
  description: string;
  category: string;
}

let cachedCID10: CID10Entry[] | null = null;
let loadCID10Promise: Promise<CID10Entry[]> | null = null;

function loadCID10(): Promise<CID10Entry[]> {
  if (cachedCID10) return Promise.resolve(cachedCID10);
  if (loadCID10Promise) return loadCID10Promise;
  loadCID10Promise = import('../data/cid10').then(m => {
    cachedCID10 = m.cid10Data;
    return m.cid10Data;
  });
  return loadCID10Promise;
}

interface Props {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
}

export const CID10Autocomplete = memo(function CID10Autocomplete({
  value,
  onChange,
  label,
  placeholder,
}: Props) {
  const [query, setQuery] = useState(value);
  const [suggestions, setSuggestions] = useState<CID10Entry[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [cid10List, setCid10List] = useState<CID10Entry[] | null>(cachedCID10);
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Load CID-10 data on mount
  useEffect(() => {
    if (!cid10List) {
      loadCID10().then(setCid10List);
    }
  }, [cid10List]);

  // Sync value prop with query state
  useEffect(() => {
    setQuery(value);
  }, [value]);

  // Helper to normalize text for accent-insensitive search
  const normalizeText = (text: string): string => {
    return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  };

  // Handle input change and filter suggestions
  const handleInput = (text: string) => {
    setQuery(text);
    onChange(text);
    setHighlightIndex(-1);

    if (!cid10List || text.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const normalized = normalizeText(text);
    const filtered = cid10List
      .filter(item => {
        const code = item.code.toLowerCase();
        const desc = normalizeText(item.description);
        const cat = normalizeText(item.category);
        return (
          code.includes(normalized) ||
          desc.includes(normalized) ||
          cat.includes(normalized)
        );
      })
      .slice(0, 10); // Max 10 suggestions

    setSuggestions(filtered);
    setShowSuggestions(filtered.length > 0);
  };

  // Handle suggestion selection
  const handleSelect = (item: CID10Entry) => {
    // Check if code already exists in comma-separated list
    const codes = value.split(',').map(c => c.trim());
    if (codes.includes(item.code)) {
      setShowSuggestions(false);
      return;
    }

    // Add new code to list
    const newValue = value ? `${value}, ${item.code}` : item.code;
    setQuery(newValue);
    onChange(newValue);
    setShowSuggestions(false);
    setHighlightIndex(-1);
    inputRef.current?.focus();
  };

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightIndex(prev => Math.min(prev + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIndex(prev => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter' && highlightIndex >= 0) {
      e.preventDefault();
      handleSelect(suggestions[highlightIndex]);
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  return (
    <div className="cid10-autocomplete">
      {label && <span className="cid10-label">{label}</span>}
      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={e => handleInput(e.target.value)}
        onFocus={() => {
          if (suggestions.length > 0) setShowSuggestions(true);
        }}
        onBlur={() => {
          setTimeout(() => setShowSuggestions(false), 200);
        }}
        onKeyDown={handleKeyDown}
        placeholder={placeholder || 'Digite o CID-10 ou diagnóstico...'}
        className="cid10-input"
        autoComplete="off"
      />
      {showSuggestions && suggestions.length > 0 && (
        <div className="cid10-dropdown" ref={listRef} role="listbox">
          {suggestions.map((item, idx) => (
            <div
              key={item.code}
              className={`cid10-option ${
                idx === highlightIndex ? 'cid10-option-highlighted' : ''
              }`}
              onMouseDown={() => handleSelect(item)}
              role="option"
              aria-selected={idx === highlightIndex}
            >
              <span className="cid10-option-code">{item.code}</span>
              <span className="cid10-option-desc">{item.description}</span>
              <span className="cid10-option-cat">{item.category}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
});
