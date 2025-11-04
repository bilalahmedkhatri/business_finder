import React from 'react';
import type { CitySearchFormState } from '../types';
import { SearchIcon, BackIcon } from './Icons';

interface CitySearchFormProps {
  formState: CitySearchFormState;
  setFormState: React.Dispatch<React.SetStateAction<CitySearchFormState>>;
  onSearch: () => void;
  onBack: () => void;
  isSearching: boolean;
}

const CitySearchForm: React.FC<CitySearchFormProps> = ({ formState, setFormState, onSearch, onBack, isSearching }) => {

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormState(prevState => ({ 
        ...prevState, 
        [name]: type === 'number' ? parseInt(value, 10) : value 
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <label htmlFor="stateName" className="block text-sm font-medium text-gray-700 mb-2">State / Province</label>
          <input
            type="text"
            name="stateName"
            id="stateName"
            value={formState.stateName}
            className="w-full bg-gray-100 border border-gray-300 rounded-md shadow-sm py-2 px-3 sm:text-sm"
            readOnly
            disabled
          />
        </div>
        <div>
           <label htmlFor="resultsLimit" className="block text-sm font-medium text-gray-700 mb-2">Number of Results</label>
            <input
              type="number"
              name="resultsLimit"
              id="resultsLimit"
              value={formState.resultsLimit}
              onChange={handleChange}
              min="1"
              max="50"
              className="w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              required
            />
        </div>
      </div>

      <div>
        <label htmlFor="userQuery" className="block text-sm font-medium text-gray-700 mb-2">User Query</label>
        <textarea
          name="userQuery"
          id="userQuery"
          rows={2}
          value={formState.userQuery}
          onChange={handleChange}
          className="w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm placeholder-gray-400"
        />
        <p className="text-xs text-gray-500 mt-1">Provide additional context for the AI (e.g., cities with major airports).</p>
      </div>

      <div className="flex justify-between items-center">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center justify-center gap-2 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-md transition duration-200"
        >
          <BackIcon />
          Back
        </button>
        <button
          type="submit"
          disabled={isSearching}
          className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-6 rounded-md transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <SearchIcon />
          {isSearching ? 'Searching...' : 'Search Cities'}
        </button>
      </div>
    </form>
  );
};

export default CitySearchForm;
