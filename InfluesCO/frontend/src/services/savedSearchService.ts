import api from './api';

export interface SavedSearch {
  id: string;
  user_id: string;
  search_name: string;
  brand_description: string;
  search_results: any[];
  search_params: any;
  created_at: string;
  updated_at: string;
}

export interface SavedSearchCreate {
  search_name: string;
  brand_description: string;
  search_results: any[];
  search_params: any;
}

export interface SavedSearchListResponse {
  searches: SavedSearch[];
  total: number;
  page: number;
  page_size: number;
}

export const savedSearchService = {
  // Save a new search
  async saveSearch(searchData: SavedSearchCreate): Promise<SavedSearch> {
    const response = await api.post('/saved-searches/', searchData);
    return response.data;
  },

  // Get all saved searches for the current user
  async getSavedSearches(page: number = 1, pageSize: number = 10): Promise<SavedSearchListResponse> {
    const response = await api.get(`/saved-searches/?page=${page}&page_size=${pageSize}`);
    return response.data;
  },

  // Get a specific saved search by ID
  async getSavedSearch(searchId: string): Promise<SavedSearch> {
    const response = await api.get(`/saved-searches/${searchId}`);
    return response.data;
  },

  // Update a saved search
  async updateSavedSearch(searchId: string, searchData: Partial<SavedSearchCreate>): Promise<SavedSearch> {
    const response = await api.put(`/saved-searches/${searchId}`, searchData);
    return response.data;
  },

  // Delete a saved search
  async deleteSavedSearch(searchId: string): Promise<void> {
    await api.delete(`/saved-searches/${searchId}`);
  },

  // Rerun a saved search
  async rerunSavedSearch(searchId: string): Promise<any> {
    const response = await api.post(`/saved-searches/${searchId}/rerun`);
    return response.data;
  }
};
