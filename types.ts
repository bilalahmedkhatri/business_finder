export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
  maps?: {
    uri: string;
    title: string;
  };
}

export interface ApiResult {
  text: string;
  sources: GroundingChunk[];
}

export interface StateSearchFormState {
  countryName: string;
  resultsLimit: number;
  userQuery: string;
}

export interface StateSearchResult {
  stateName: string;
  administrativeAreasCount: number;
  population: string;
}

export interface CitySearchFormState {
  stateName: string;
  resultsLimit: number;
  userQuery: string;
}

export interface CitySearchResult {
  cityName: string;
  population: string;
}

export interface BusinessSearchFormState {
  searchQuery: string;
  locationQuery: string;
  stateName: string;
  cityName: string;
  minRating: number;
  minReviews: number;
  businessType: string;
}

export interface BusinessSearchResult {
  name: string;
  address: string;
  phone: string;
  rating: number;
  total_reviews: number;
  google_maps_url: string;
  has_website: boolean;
  latitude?: number;
  longitude?: number;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  businessSearchForm: BusinessSearchFormState;
  result: ApiResult;
}
