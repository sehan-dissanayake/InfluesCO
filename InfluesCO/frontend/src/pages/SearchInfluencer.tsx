import React, { useState } from 'react';
import api from '../services/api';

type Item = {
  channel_id: string;
  title: string;
  description: string;
  similarity: number;
  subscriber_count: number;
  view_count: number;
  topics?: string[];
  tags?: string[];
};

export const SearchInfluencer: React.FC = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<Item[]>([]);

  const onSearch = async () => {
    if (query.trim().length < 20) return;
    
    setError(null);
    setLoading(true);
    setItems([]);
    try {
      const res = await api.post('/recommendations/influencers', {
        brand_desc: query.trim(),
        top_k: 12,
        strategy: 'smoothed',
      });
      setItems(res.data.items || []);
    } catch (e: any) {
      setError(e.response?.data?.detail || 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && query.trim().length >= 20) {
      onSearch();
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
          Find Perfect Influencers
        </h1>
        <p className="text-gray-600 dark:text-gray-300 text-lg max-w-2xl mx-auto">
          Describe your brand and campaign goals to discover the most relevant YouTube creators for collaboration
        </p>
      </div>

      {/* Search Section */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 mb-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Brand Description
            </label>
            <textarea
              placeholder="Example: We are a sustainable fashion brand targeting eco-conscious millennials. We want to collaborate with lifestyle influencers who share values around environmental responsibility, ethical fashion, and conscious living. Our products include organic cotton clothing, recycled accessories, and eco-friendly home goods..."
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              rows={4}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={handleKeyPress}
            />
            <div className="flex justify-between items-center mt-2">
              <span className={`text-sm ${query.length < 20 ? 'text-red-500' : 'text-green-500'}`}>
                {query.length}/20 characters minimum
              </span>
              <span className="text-sm text-gray-500">
                {query.length} characters
              </span>
            </div>
          </div>
          
          <button 
            onClick={onSearch} 
            disabled={loading || query.trim().length < 20}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-lg transition duration-200 flex items-center justify-center"
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Finding Influencers...
              </>
            ) : (
              '🔍 Find Influencers'
            )}
          </button>
        </div>
      </div>

      {/* Results Section */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-6">
          <div className="flex">
            <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800 dark:text-red-200">Error</h3>
              <div className="mt-1 text-sm text-red-700 dark:text-red-300">{error}</div>
            </div>
          </div>
        </div>
      )}

      {!loading && items.length === 0 && query.length === 0 && (
        <div className="text-center py-12">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No search yet</h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Enter your brand description above to find relevant influencers.</p>
        </div>
      )}

      {!loading && items.length === 0 && query.length > 0 && (
        <div className="text-center py-12">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0118 12a8 8 0 10-8 8 7.962 7.962 0 015.291-2m-6.291-6.291a7.962 7.962 0 015.291-2m0 0a7.962 7.962 0 015.291 2m-5.291-2v6.291" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No results found</h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Try adjusting your description or search criteria.</p>
        </div>
      )}

      {items.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Recommended Influencers ({items.length})
            </h2>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              Sorted by relevance
            </div>
          </div>
          
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item, index) => (
              <div key={item.channel_id} className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-200">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1 line-clamp-2">
                      {item.title || 'Untitled Channel'}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      #{index + 1} Match
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 px-2 py-1 rounded-full text-sm font-medium">
                      {(item.similarity * 100).toFixed(1)}% match
                    </span>
                  </div>
                </div>

                <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-3">
                  {item.description || 'No description available'}
                </p>

                <div className="grid grid-cols-2 gap-4 mb-4 text-center">
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                    <div className="text-lg font-bold text-gray-900 dark:text-white">
                      {Math.round(Math.exp(item.subscriber_count)).toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">Subscribers</div>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                    <div className="text-lg font-bold text-gray-900 dark:text-white">
                      {Math.round(Math.exp(item.view_count)).toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">Views</div>
                  </div>
                </div>

                {(item.topics && item.topics.length > 0) && (
                  <div className="mb-3">
                    <div className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Topics</div>
                    <div className="flex flex-wrap gap-1">
                      {item.topics.slice(0, 4).map((topic) => (
                        <span key={topic} className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-xs">
                          {topic}
                        </span>
                      ))}
                      {item.topics.length > 4 && (
                        <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full text-xs">
                          +{item.topics.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {(item.tags && item.tags.length > 0) && (
                  <div className="mb-4">
                    <div className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Tags</div>
                    <div className="flex flex-wrap gap-1">
                      {item.tags.slice(0, 3).map((tag) => (
                        <span key={tag} className="px-2 py-1 bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 rounded-full text-xs">
                          {tag}
                        </span>
                      ))}
                      {item.tags.length > 3 && (
                        <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full text-xs">
                          +{item.tags.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                )}

                <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition duration-200">
                  View Channel Details
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};