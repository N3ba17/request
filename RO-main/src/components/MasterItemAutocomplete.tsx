import React, { useState, useRef, useEffect } from 'react';
import { MasterCatalogItem } from '../types';
import { Search, X, Check } from 'lucide-react';

interface MasterItemAutocompleteProps {
  catalog: MasterCatalogItem[];
  selectedMasterId: string;
  initialText?: string;
  placeholder?: string;
  onSelect: (item: MasterCatalogItem) => void;
  onClear?: () => void;
  onManageMasterData?: () => void;
}

export const MasterItemAutocomplete: React.FC<MasterItemAutocompleteProps> = ({
  catalog,
  selectedMasterId,
  initialText = '',
  placeholder = 'Type item name or SKU (e.g. Cable, Rebar, Crane)...',
  onSelect,
  onClear,
  onManageMasterData
}) => {
  const [query, setQuery] = useState(initialText);
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync display text when selectedMasterId changes externally (e.g. category switch)
  useEffect(() => {
    if (!selectedMasterId) {
      setQuery('');
    } else {
      const matched = catalog.find((c) => c.id === selectedMasterId);
      if (matched) {
        setQuery(matched.name);
      }
    }
  }, [selectedMasterId, catalog]);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Rank & filter suggestions as user types
  const getFilteredSuggestions = (): MasterCatalogItem[] => {
    const q = query.trim().toLowerCase();
    if (!q) return catalog;

    const scored = catalog
      .map((item) => {
        const nameLower = item.name.toLowerCase();
        const codeLower = item.code.toLowerCase();
        const descLower = item.description.toLowerCase();

        // Priority scoring:
        // 3: Name starts with query
        // 2: Any word in name starts with query, or code starts with query
        // 1: Substring match in name, code, or description
        // 0: No match
        let score = 0;
        if (nameLower.startsWith(q)) {
          score = 3;
        } else if (
          nameLower.split(/\s+/).some((word) => word.startsWith(q)) ||
          codeLower.startsWith(q)
        ) {
          score = 2;
        } else if (
          nameLower.includes(q) ||
          codeLower.includes(q) ||
          descLower.includes(q)
        ) {
          score = 1;
        }

        return { item, score };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name));

    return scored.map((s) => s.item);
  };

  const suggestions = getFilteredSuggestions();

  useEffect(() => {
    setHighlightedIndex(0);
  }, [query, isOpen]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    setIsOpen(true);

    // If user edits away from the currently selected item, clear selection until picked
    const currentSelected = catalog.find((c) => c.id === selectedMasterId);
    if (currentSelected && val !== currentSelected.name) {
      onClear?.();
    }
  };

  const handleSelectItem = (item: MasterCatalogItem) => {
    setQuery(item.name);
    setIsOpen(false);
    onSelect(item);
  };

  const handleClearInput = () => {
    setQuery('');
    setIsOpen(true);
    onClear?.();
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setIsOpen(true);
      return;
    }

    if (!isOpen) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (suggestions.length > 0 ? (prev + 1) % suggestions.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        suggestions.length > 0 ? (prev - 1 + suggestions.length) % suggestions.length : 0
      );
    } else if (e.key === 'Enter') {
      if (suggestions.length > 0 && highlightedIndex >= 0 && highlightedIndex < suggestions.length) {
        e.preventDefault();
        handleSelectItem(suggestions[highlightedIndex]);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  // Highlight matching characters in text
  const renderHighlightedText = (text: string, q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return text;
    const idx = text.toLowerCase().indexOf(trimmed.toLowerCase());
    if (idx === -1) return text;

    const before = text.slice(0, idx);
    const match = text.slice(idx, idx + trimmed.length);
    const after = text.slice(idx + trimmed.length);

    return (
      <>
        {before}
        <span className="text-cyan-300 font-bold underline decoration-cyan-500/50">{match}</span>
        {after}
      </>
    );
  };

  const isSelectedValid = Boolean(selectedMasterId);

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative flex items-center">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          value={query}
          onChange={handleInputChange}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={`w-full text-xs pl-8 pr-7 py-1.5 bg-slate-900 border rounded text-slate-100 focus:outline-none focus:ring-1 transition-colors ${
            isSelectedValid
              ? 'border-cyan-500/50 focus:ring-cyan-500'
              : 'border-slate-700 focus:ring-cyan-500'
          }`}
        />
        {query && (
          <button
            type="button"
            onClick={handleClearInput}
            className="absolute right-2 text-slate-400 hover:text-white p-0.5 cursor-pointer"
            title="Clear item search"
            aria-label="Clear item search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Autocomplete Suggestions Popover */}
      {isOpen && (
        <div
          role="listbox"
          className="absolute left-0 right-0 top-full mt-1 z-50 bg-slate-900 border border-slate-700 rounded-lg shadow-2xl max-h-60 overflow-y-auto divide-y divide-slate-800/80"
        >
          {suggestions.length === 0 ? (
            <div className="p-3 text-xs text-slate-400 space-y-2">
              <p>
                No matching items found in Master Data for <span className="text-white font-medium">"{query}"</span>.
              </p>
              {onManageMasterData && (
                <button
                  type="button"
                  onClick={onManageMasterData}
                  className="text-cyan-400 hover:text-cyan-300 font-semibold cursor-pointer"
                >
                  + Add new item to Master Data
                </button>
              )}
            </div>
          ) : (
            suggestions.map((item, idx) => {
              const isHighlighted = idx === highlightedIndex;
              const isSelected = item.id === selectedMasterId;
              const uomSummary = item.allowedUoms.map((u) => u.uom).join(' · ');

              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  onMouseDown={(e) => {
                    // Prevent input blur before selection fires
                    e.preventDefault();
                    handleSelectItem(item);
                  }}
                  className={`w-full text-left px-3 py-2 transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                    isHighlighted ? 'bg-slate-800' : 'hover:bg-slate-800/60'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-medium text-slate-100 truncate">
                      {renderHighlightedText(item.name, query)}
                    </div>
                    <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5 font-mono">
                      <span className="text-cyan-400">{renderHighlightedText(item.code, query)}</span>
                      <span aria-hidden="true" className="text-slate-600 font-sans">·</span>
                      <span className="font-sans text-slate-400 truncate">UOMs: {uomSummary}</span>
                    </div>
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
