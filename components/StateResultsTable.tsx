import React from 'react';
import type { StateSearchResult, StateSearchFormState } from '../types';
import { DownloadIcon } from './Icons';

interface StateResultsTableProps {
  results: StateSearchResult[];
  onSelectState: (stateName: string) => void;
  stateSearchForm: StateSearchFormState;
  onDownload: (data: object, filenamePrefix: string) => void;
}

const StateResultsTable: React.FC<StateResultsTableProps> = ({ results, onSelectState, stateSearchForm, onDownload }) => {
  if (results.length === 0) {
    return (
      <div className="text-center bg-white p-8 rounded-lg border border-gray-200 mt-8">
        <h3 className="text-lg font-semibold text-gray-700">No Results Found</h3>
        <p className="text-gray-500 mt-2">The AI could not find any states matching your query. Please try again with a different country or query.</p>
      </div>
    );
  }

  const handleDownload = () => {
    onDownload({ query: stateSearchForm, results }, 'state-search-results');
  };

  return (
    <div className="mt-8 overflow-hidden border border-gray-200 rounded-lg bg-white">
      <div className="p-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold leading-6 text-gray-900">Select a State to Continue</h3>
          <p className="mt-1 text-sm text-gray-500">Click a row to search for businesses in that state.</p>
        </div>
        <button
          onClick={handleDownload}
          className="flex items-center gap-2 bg-white hover:bg-gray-100 text-gray-800 font-semibold py-2 px-4 rounded-md transition duration-200 border border-gray-300"
          aria-label="Download results as JSON"
        >
          <DownloadIcon />
          Download JSON
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                State Name
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Total Cities/Towns/etc.
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Population
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {results.map((state) => (
              <tr 
                key={state.stateName} 
                onClick={() => onSelectState(state.stateName)}
                className="hover:bg-indigo-50 cursor-pointer transition-colors duration-150"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && onSelectState(state.stateName)}
              >
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-indigo-600">
                  {state.stateName}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {state.administrativeAreasCount}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {state.population}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StateResultsTable;
