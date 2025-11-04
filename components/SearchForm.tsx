import React, { useEffect } from 'react';
import type { BusinessSearchFormState } from '../types';
import { SearchIcon, BackIcon } from './Icons';

interface SearchFormProps {
  formState: BusinessSearchFormState;
  setFormState: React.Dispatch<React.SetStateAction<BusinessSearchFormState>>;
  onSearch: () => void;
  onBack: () => void;
  isSearching: boolean;
  initialStateName: string;
  initialCityName: string;
}

const businessTypes = [
  'Any', 'Restaurant', 'Cafe', 'Bar', 'Grocery Store', 'Clothing Store',
  'Electronics Store', 'Bookstore', 'Hardware Store', 'Pharmacy', 'Gym',
  'Hair Salon', 'Barber Shop', 'Nail Salon', 'Spa', 'Hotel', 'Motel',
  'Gas Station', 'Auto Repair Shop', 'Car Wash', 'Pet Store', 'Veterinarian',
  'Florist', 'Bakery', 'Butcher Shop', 'Movie Theater', 'Museum',
  'Art Gallery', 'Park', 'Library', 'Post Office', 'Bank', 'Real Estate Agency',
  'Law Firm', 'Accounting Firm', 'Insurance Agency', "Doctor's Office",
  "Dentist's Office", 'Optometrist', 'Physical Therapist', 'Dry Cleaner',
  'Laundromat', 'Daycare', 'School', 'Tutoring Center', 'Music Store',
  'Sporting Goods Store', 'Toy Store', 'Jewelry Store', 'Gift Shop', 'Furniture Store'
];

const SearchForm: React.FC<SearchFormProps> = ({ formState, setFormState, onSearch, onBack, isSearching, initialStateName, initialCityName }) => {

  useEffect(() => {
    setFormState(prevState => ({
      ...prevState,
      stateName: initialStateName,
      cityName: initialCityName,
      locationQuery: `${initialCityName}, ${initialStateName}`
    }));
  }, [initialStateName, initialCityName, setFormState]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormState(prevState => ({
      ...prevState,
      [name]: (e.target as HTMLInputElement).type === 'number' ? parseFloat(value) : value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="searchQuery" className="block text-sm font-medium text-gray-700 mb-2">What are you looking for?</label>
          <input
            type="text"
            name="searchQuery"
            id="searchQuery"
            value={formState.searchQuery}
            onChange={handleChange}
            className="w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm placeholder-gray-400"
            placeholder="e.g., family-owned, open late"
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            Add keywords to find unique businesses. The AI focuses on finding options without websites. Ex: 'local artisan', 'cash only', 'flea market stall'.
          </p>
        </div>
         <div>
          <label htmlFor="businessType" className="block text-sm font-medium text-gray-700 mb-2">Business Type</label>
          <select
            name="businessType"
            id="businessType"
            value={formState.businessType}
            onChange={handleChange}
            className="w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          >
            {businessTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
      </div>
       <div>
          <label htmlFor="locationQuery" className="block text-sm font-medium text-gray-700 mb-2">Location</label>
          <input
            type="text"
            name="locationQuery"
            id="locationQuery"
            value={formState.locationQuery}
            readOnly
            disabled
            className="w-full bg-gray-100 border border-gray-300 rounded-md shadow-sm py-2 px-3 sm:text-sm"
          />
        </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="minRating" className="block text-sm font-medium text-gray-700 mb-2">Minimum Rating (0-5)</label>
          <input
            type="number"
            name="minRating"
            id="minRating"
            value={formState.minRating}
            onChange={handleChange}
            className="w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            step="0.1"
            min="0"
            max="5"
            placeholder="e.g., 3.5"
          />
        </div>
        <div>
          <label htmlFor="minReviews" className="block text-sm font-medium text-gray-700 mb-2">Minimum Reviews</label>
          <input
            type="number"
            name="minReviews"
            id="minReviews"
            value={formState.minReviews}
            onChange={handleChange}
            className="w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            step="1"
            min="0"
            placeholder="e.g., 50"
          />
        </div>
      </div>
      
      <div className="flex justify-between items-center pt-4">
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
          {isSearching ? 'Searching...' : 'Find Businesses'}
        </button>
      </div>
    </form>
  );
};

export default SearchForm;
