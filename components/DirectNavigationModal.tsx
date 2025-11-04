import React, { useState } from 'react';
import { SearchIcon } from './Icons';

interface DirectNavigationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (stateName: string, cityName: string) => void;
}

const DirectNavigationModal: React.FC<DirectNavigationModalProps> = ({ isOpen, onClose, onNavigate }) => {
  const [stateName, setStateName] = useState('');
  const [cityName, setCityName] = useState('');

  if (!isOpen) {
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (stateName && cityName) {
      onNavigate(stateName, cityName);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
      <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Jump to Search</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-3xl leading-none">&times;</button>
        </div>
        <p className="text-gray-600 mb-6">Already know the state and city? Enter them below to jump directly to the business search step.</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="modalStateName" className="block text-sm font-medium text-gray-700">State / Province</label>
            <input
              type="text"
              id="modalStateName"
              value={stateName}
              onChange={(e) => setStateName(e.target.value)}
              className="mt-1 w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              placeholder="e.g., California"
              required
            />
          </div>
          <div>
            <label htmlFor="modalCityName" className="block text-sm font-medium text-gray-700">City</label>
            <input
              type="text"
              id="modalCityName"
              value={cityName}
              onChange={(e) => setCityName(e.target.value)}
              className="mt-1 w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              placeholder="e.g., San Francisco"
              required
            />
          </div>
          <div className="flex justify-end pt-4">
            <button
              type="button"
              onClick={onClose}
              className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-md transition duration-200 mr-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-md transition duration-200"
            >
              <SearchIcon />
              Go
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DirectNavigationModal;
