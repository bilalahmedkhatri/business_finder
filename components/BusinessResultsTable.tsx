import React, { useState, useMemo } from 'react';
import type { BusinessSearchResult, BusinessSearchFormState } from '../types';
import { ChevronUpIcon, ChevronDownIcon, DownloadIcon } from './Icons';

type SortableKeys = 'name' | 'rating' | 'total_reviews';

interface SortConfig {
  key: SortableKeys;
  direction: 'ascending' | 'descending';
}

interface BusinessResultsTableProps {
  results: BusinessSearchResult[];
  onNewSearch: () => void;
  businessSearchForm: BusinessSearchFormState;
  onDownload: (data: object, filenamePrefix: string) => void;
}

const BusinessResultsTable: React.FC<BusinessResultsTableProps> = ({ results, onNewSearch, businessSearchForm, onDownload }) => {
  const [sortConfig, setSortConfig] = useState<SortConfig | null>(null);
  const [selectedBusiness, setSelectedBusiness] = useState<BusinessSearchResult | null>(null);
  const [hoveredBusiness, setHoveredBusiness] = useState<BusinessSearchResult | null>(null);

  const sortedResults = useMemo(() => {
    let sortableItems = [...results];
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];
        if (aValue === undefined || bValue === undefined) return 0;

        if (aValue < bValue) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [results, sortConfig]);

  const requestSort = (key: SortableKeys) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key: SortableKeys) => {
    if (!sortConfig || sortConfig.key !== key) {
      return <ChevronDownIcon className="w-4 h-4 text-gray-400" />;
    }
    return sortConfig.direction === 'ascending' ? <ChevronUpIcon className="w-4 h-4" /> : <ChevronDownIcon className="w-4 h-4" />;
  };
  
  const handleDownload = () => {
    onDownload({ query: businessSearchForm, results }, 'business-search-results');
  };

  if (results.length === 0) {
    return (
      <div className="text-center bg-white p-8 rounded-lg border border-gray-200 mt-8">
        <h3 className="text-lg font-semibold text-gray-700">No Businesses Found</h3>
        <p className="text-gray-500 mt-2">The AI could not find any businesses matching your criteria that do not have a website.</p>
        <button
          onClick={onNewSearch}
          className="mt-6 bg-indigo-100 hover:bg-indigo-200 text-indigo-800 font-bold py-2 px-6 rounded-md transition duration-200"
        >
          Start New Search
        </button>
      </div>
    );
  }

  return (
    <div className="mt-8 space-y-6">
      <div className="flex justify-center items-center gap-4">
        <button
          onClick={onNewSearch}
          className="bg-indigo-100 hover:bg-indigo-200 text-indigo-800 font-bold py-2 px-6 rounded-md transition duration-200"
        >
          Start New Search
        </button>
        <button
          onClick={handleDownload}
          className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold py-2 px-4 rounded-md transition duration-200 border border-gray-300"
        >
          <DownloadIcon />
          Download JSON
        </button>
      </div>

      <div className="overflow-hidden border border-gray-200 rounded-lg bg-white">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <button onClick={() => requestSort('name')} className="flex items-center gap-1">
                    Business Name {getSortIcon('name')}
                  </button>
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Address
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Phone
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <button onClick={() => requestSort('rating')} className="flex items-center gap-1">
                    Rating {getSortIcon('rating')}
                  </button>
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <button onClick={() => requestSort('total_reviews')} className="flex items-center gap-1">
                    Reviews {getSortIcon('total_reviews')}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sortedResults.map((business) => (
                <tr 
                  key={business.name}
                  id={`business-row-${business.name.replace(/[^a-zA-Z0-9]/g, '-')}`}
                  onClick={() => setSelectedBusiness(business)}
                  onMouseEnter={() => setHoveredBusiness(business)}
                  onMouseLeave={() => setHoveredBusiness(null)}
                  className={`cursor-pointer transition-colors duration-150 ${selectedBusiness?.name === business.name ? 'bg-indigo-100' : 'hover:bg-indigo-50'} ${hoveredBusiness?.name === business.name ? 'bg-indigo-50' : ''}`}
                  tabIndex={0}
                >
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-indigo-600">
                    <a href={business.google_maps_url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                      {business.name}
                    </a>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{business.address}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{business.phone || 'N/A'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{business.rating} ⭐</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{business.total_reviews}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default BusinessResultsTable;
