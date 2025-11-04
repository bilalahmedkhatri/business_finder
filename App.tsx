import React, { useState, useEffect } from 'react';
import type {
  StateSearchFormState,
  StateSearchResult,
  CitySearchFormState,
  CitySearchResult,
  BusinessSearchFormState,
  BusinessSearchResult,
  ApiResult,
  HistoryItem
} from './types';
import * as geminiService from './services/geminiService';

// Components
import StateSearchForm from './components/StateSearchForm';
import StateResultsTable from './components/StateResultsTable';
import CitySearchForm from './components/CitySearchForm';
import CityResultsTable from './components/CityResultsTable';
import SearchForm from './components/SearchForm';
import BusinessResultsTable from './components/BusinessResultsTable';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorAlert from './components/ErrorAlert';
import StepNavigation from './components/StepNavigation';
import SearchHistory from './components/SearchHistory';
import DirectNavigationModal from './components/DirectNavigationModal';

type FailedAction = 'state' | 'city' | 'business';

const App: React.FC = () => {
  // Step management
  const [currentStep, setCurrentStep] = useState(1);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [failedAction, setFailedAction] = useState<FailedAction | null>(null);

  // Form states
  const [stateSearchForm, setStateSearchForm] = useState<StateSearchFormState>({
    countryName: 'USA',
    resultsLimit: 10,
    userQuery: '',
  });
  const [citySearchForm, setCitySearchForm] = useState<CitySearchFormState>({
    stateName: '',
    resultsLimit: 10,
    userQuery: '',
  });
  const [businessSearchForm, setBusinessSearchForm] = useState<BusinessSearchFormState>({
    searchQuery: '',
    locationQuery: '',
    stateName: '',
    cityName: '',
    minRating: 0,
    minReviews: 0,
    businessType: 'Any',
  });

  // Results states
  const [stateSearchResults, setStateSearchResults] = useState<StateSearchResult[] | null>(null);
  const [citySearchResults, setCitySearchResults] = useState<CitySearchResult[] | null>(null);
  const [businessSearchResults, setBusinessSearchResults] = useState<BusinessSearchResult[]>([]);
  const [apiResult, setApiResult] = useState<ApiResult | null>(null);

  // History and Modal
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Load history from localStorage
  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem('businessSearchHistory');
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }
    } catch (e) {
      console.error("Failed to load history from localStorage", e);
    }
  }, []);

  // Save history to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('businessSearchHistory', JSON.stringify(history));
    } catch (e) {
      console.error("Failed to save history to localStorage", e);
    }
  }, [history]);

  const resetError = () => {
    setError(null);
    setFailedAction(null);
  };
  
  const handleStateSearch = async () => {
    resetError();
    setIsSearching(true);
    try {
      const results = await geminiService.findStates(stateSearchForm);
      setStateSearchResults(results);
    } catch (err: any) {
      setError(err.message || 'An unknown error occurred.');
      setFailedAction('state');
    } finally {
      setIsSearching(false);
    }
  };

  const handleCitySearch = async () => {
    resetError();
    setIsSearching(true);
    try {
      const results = await geminiService.findCities(citySearchForm);
      setCitySearchResults(results);
    } catch (err: any) {
      setError(err.message || 'An unknown error occurred.');
      setFailedAction('city');
    } finally {
      setIsSearching(false);
    }
  };

  const handleBusinessSearch = async () => {
    resetError();
    setIsSearching(true);
    setBusinessSearchResults([]);
    setApiResult(null);
    try {
      const { businessList, apiResult } = await geminiService.findBusinesses(businessSearchForm);
      setBusinessSearchResults(businessList);
      setApiResult(apiResult);
      
      // Add to history
      const newHistoryItem: HistoryItem = {
        id: new Date().toISOString(),
        timestamp: Date.now(),
        businessSearchForm,
        result: apiResult,
      };
      setHistory(prev => [newHistoryItem, ...prev.slice(0, 49)]); // Keep history to 50 items
    } catch (err: any) {
      setError(err.message || 'An unknown error occurred.');
      setFailedAction('business');
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectState = (stateName: string) => {
    setCitySearchForm(prev => ({ ...prev, stateName }));
    setCurrentStep(2);
    setCitySearchResults(null);
    resetError();
  };
  
  const handleSelectCity = (cityName: string) => {
    setBusinessSearchForm(prev => ({
      ...prev,
      stateName: citySearchForm.stateName,
      cityName: cityName,
      locationQuery: `${cityName}, ${citySearchForm.stateName}`
    }));
    setCurrentStep(3);
    setApiResult(null);
    setBusinessSearchResults([]);
    resetError();
  };

  const handleBack = () => {
    if (currentStep > 1) {
      const previousStep = currentStep - 1;
      setCurrentStep(previousStep);
      resetError();
      if (previousStep === 1) {
        setCitySearchResults(null);
      }
      if (previousStep === 2) {
        setBusinessSearchResults([]);
        setApiResult(null);
      }
    }
  };

  const handleNewSearch = () => {
    setCurrentStep(1);
    setStateSearchResults(null);
    setCitySearchResults(null);
    setBusinessSearchResults([]);
    setApiResult(null);
    resetError();
  };
  
  const handleDirectNavigate = (stateName: string, cityName: string) => {
    setCitySearchForm(prev => ({ ...prev, stateName }));
    setBusinessSearchForm(prev => ({
        ...prev,
        stateName: stateName,
        cityName: cityName,
        locationQuery: `${cityName}, ${stateName}`
    }));
    setCurrentStep(3);
    setIsModalOpen(false);
    resetError();
    setStateSearchResults(null);
    setCitySearchResults(null);
    setBusinessSearchResults([]);
    setApiResult(null);
  };
  
  const handleDownload = (data: object, filenamePrefix: string) => {
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(data, null, 2))}`;
    const link = document.createElement('a');
    link.href = jsonString;
    link.download = `${filenamePrefix}-${new Date().toISOString()}.json`;
    link.click();
  };

  const handleLoadHistory = (item: HistoryItem) => {
    setBusinessSearchForm(item.businessSearchForm);
    setApiResult(item.result);
    setCurrentStep(3);
    setBusinessSearchResults([]); // We don't store business list in history to save space
    setCitySearchForm(prev => ({ ...prev, stateName: item.businessSearchForm.stateName }));
    setStateSearchResults(null);
    setCitySearchResults(null);
    resetError();
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const handleRetry = () => {
    if (failedAction === 'state') {
      handleStateSearch();
    } else if (failedAction === 'city') {
      handleCitySearch();
    } else if (failedAction === 'business') {
      handleBusinessSearch();
    }
  };

  const renderContent = () => {
    if (isSearching) return <LoadingSpinner />;
    if (error) return <ErrorAlert message={error} onRetry={failedAction ? handleRetry : undefined} />;

    switch (currentStep) {
      case 1:
        return (
          <>
            <StateSearchForm formState={stateSearchForm} setFormState={setStateSearchForm} onSearch={handleStateSearch} isSearching={isSearching} />
            {stateSearchResults !== null && <StateResultsTable results={stateSearchResults} onSelectState={handleSelectState} stateSearchForm={stateSearchForm} onDownload={handleDownload} />}
          </>
        );
      case 2:
        return (
          <>
            <CitySearchForm formState={citySearchForm} setFormState={setCitySearchForm} onSearch={handleCitySearch} onBack={handleBack} isSearching={isSearching} />
            {citySearchResults !== null && <CityResultsTable results={citySearchResults} onSelectCity={handleSelectCity} citySearchForm={citySearchForm} onDownload={handleDownload} />}
          </>
        );
      case 3:
        if (apiResult) {
          return (
            <BusinessResultsTable
              results={businessSearchResults}
              onNewSearch={handleNewSearch}
              businessSearchForm={businessSearchForm}
              onDownload={handleDownload}
            />
          );
        }
        return <SearchForm formState={businessSearchForm} setFormState={setBusinessSearchForm} onSearch={handleBusinessSearch} onBack={handleBack} isSearching={isSearching} initialStateName={businessSearchForm.stateName} initialCityName={businessSearchForm.cityName} />;
      default:
        return null;
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen">
        <header className="bg-white shadow-md">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
                 <h1 className="text-3xl font-bold text-indigo-600">
                    GeoBusiness Finder
                </h1>
                <button 
                    onClick={() => setIsModalOpen(true)}
                    className="bg-indigo-100 hover:bg-indigo-200 text-indigo-800 font-semibold py-2 px-4 rounded-md transition duration-200 text-sm"
                >
                    Jump to City/State
                </button>
            </div>
        </header>
      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto bg-white p-8 rounded-2xl shadow-lg">
          <StepNavigation currentStep={currentStep} setStep={setCurrentStep} />
          {renderContent()}
        </div>
        <div className="max-w-7xl mx-auto">
            <SearchHistory history={history} onLoadHistory={handleLoadHistory} onClearHistory={handleClearHistory} />
        </div>
      </main>
      <DirectNavigationModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onNavigate={handleDirectNavigate} />
    </div>
  );
};

export default App;
