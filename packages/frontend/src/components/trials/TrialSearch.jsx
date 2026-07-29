import { useState, useEffect, useRef } from 'react';
import useStore from '../../store';

/**
 * TrialSearch — debounced full-text search input (300ms).
 */
export default function TrialSearch() {
  const q = useStore((s) => s.filters.q);
  const setFilter = useStore((s) => s.setFilter);
  const [inputValue, setInputValue] = useState(q);
  const timerRef = useRef(null);

  useEffect(() => {
    setInputValue(q);
  }, [q]);

  const handleChange = (e) => {
    const value = e.target.value;
    setInputValue(value);

    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setFilter('q', value);
    }, 300);
  };

  const handleClear = () => {
    setInputValue('');
    setFilter('q', '');
  };

  return (
    <div className="relative">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <span className="text-[var(--text-muted)] text-sm">🔍</span>
      </div>
      <input
        type="text"
        value={inputValue}
        onChange={handleChange}
        placeholder="Search trials by title, condition, or sponsor..."
        className="w-full pl-9 pr-9 py-2.5 bg-surface-2 border border-[var(--border)] rounded-lg text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[#1D9E75] transition-smooth"
        aria-label="Search trials"
      />
      {inputValue && (
        <button
          onClick={handleClear}
          className="absolute inset-y-0 right-0 pr-3 flex items-center text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-smooth"
          aria-label="Clear search"
        >
          ✕
        </button>
      )}
    </div>
  );
}
