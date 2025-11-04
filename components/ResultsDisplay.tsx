import React from 'react';
import type { ApiResult, GroundingChunk, BusinessSearchFormState } from '../types';
import { DownloadIcon } from './Icons';

interface ResultsDisplayProps {
  result: ApiResult;
  onNewSearch: () => void;
  businessSearchForm: BusinessSearchFormState;
  onDownload: (data: object, filenamePrefix: string) => void;
}

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ result, onNewSearch, businessSearchForm, onDownload }) => {
  const validSources = result.sources.filter(source => source.maps || source.web);

  const handleDownload = () => {
    onDownload({ query: businessSearchForm, result }, 'business-search-results');
  };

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
      
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h2 className="text-xl font-bold text-indigo-600 mb-4">AI Response</h2>
        <p className="text-gray-700 whitespace-pre-wrap">{result.text}</p>
      </div>

      {validSources.length > 0 && (
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h2 className="text-xl font-bold text-indigo-600 mb-4">Sources</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {validSources.map((chunk, index) => {
              const source = chunk.maps || chunk.web;
              if (!source || !source.uri) return null;
              
              return (
                <a
                  key={index}
                  href={source.uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block bg-gray-50 p-4 rounded-lg hover:bg-gray-100 transition-colors duration-200 group border border-gray-200"
                >
                  <p className="font-semibold text-gray-800 truncate group-hover:text-indigo-600">
                    {source.title || 'Untitled Source'}
                  </p>
                  <p className="text-xs text-gray-500 truncate mt-1">
                    {source.uri}
                  </p>
                </a>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default ResultsDisplay;
