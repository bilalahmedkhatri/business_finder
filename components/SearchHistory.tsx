import React, { useState } from 'react';
import type { HistoryItem } from '../types';
import { HistoryIcon, TrashIcon, ChevronDownIcon } from './Icons';

interface SearchHistoryProps {
  history: HistoryItem[];
  onLoadHistory: (item: HistoryItem) => void;
  onClearHistory: () => void;
}

const SearchHistory: React.FC<SearchHistoryProps> = ({ history, onLoadHistory, onClearHistory }) => {
  const [isOpen, setIsOpen] = useState(false);

  if (history.length === 0) {
    return null; // Don't render if there's no history
  }

  return (
    <div className="my-8 bg-white border border-gray-200 rounded-xl shadow-lg shadow-indigo-500/10">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex justify-between items-center p-4 text-left font-semibold text-gray-800"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-3">
          <HistoryIcon />
          <span>Search History ({history.length})</span>
        </div>
        <div className="flex items-center gap-4">
          {isOpen && (
            <button
              onClick={(e) => {
                e.stopPropagation(); // prevent collapsing the panel
                if (window.confirm("Are you sure you want to clear all search history? This cannot be undone.")) {
                  onClearHistory();
                }
              }}
              className="flex items-center gap-2 text-sm text-red-600 hover:text-red-800 font-semibold"
              aria-label="Clear all search history"
            >
              <TrashIcon className="w-4 h-4" />
              Clear History
            </button>
          )}
          <ChevronDownIcon className={`w-5 h-5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </button>

      {isOpen && (
        <div className="border-t border-gray-200">
          <ul className="divide-y divide-gray-200 max-h-72 overflow-y-auto">
            {history.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => onLoadHistory(item)}
                  className="w-full text-left p-4 hover:bg-indigo-50 transition-colors duration-150"
                >
                  <p className="font-medium text-indigo-700 truncate">
                    {item.businessSearchForm.searchQuery}
                  </p>
                  <p className="text-sm text-gray-600 truncate">
                    in {item.businessSearchForm.locationQuery}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(item.timestamp).toLocaleString()}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default SearchHistory;