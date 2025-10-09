import React, { useState } from 'react';
import {
  Search,
  TrendingUp,
  Eye,
  Users,
  Hash,
  Tag,
  CheckCircle,
  AlertCircle,
  Wand2,
  Loader2,
  Bookmark,
  Trash2,
  RefreshCw,
} from 'lucide-react';
import { useThemeContext } from '../contexts/ThemeContext';
import api from '../services/api';
import { savedSearchService } from '../services/savedSearchService';
import type { SavedSearch } from '../services/savedSearchService';
import ProductDescriptionRefinement from '../components/ProductDescriptionRefinement';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Sheet, SheetContent } from '@/components/ui/sheet';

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
  const { theme: themeMode } = useThemeContext();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [showRefinement, setShowRefinement] = useState(false);
  
  // Saved searches state
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);
  const [showSavedSearches, setShowSavedSearches] = useState(false);
  const [loadingSavedSearches, setLoadingSavedSearches] = useState(false);
  const [autoSaving, setAutoSaving] = useState(false);
  const [lastSavedSearchId, setLastSavedSearchId] = useState<string | null>(null);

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
      const searchResults = res.data.items || [];
      setItems(searchResults);
      
      // Auto-save the search
      await autoSaveSearch(searchResults, {
        top_k: 12,
        strategy: 'smoothed',
      });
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

  const handleRefineDescription = () => {
    if (query.trim().length < 10) {
      setError('Please provide a longer description before refining (minimum 10 characters).');
      return;
    }
    setShowRefinement(true);
  };

  const handleAutoSearch = async (refinedDescription: string) => {
    setQuery(refinedDescription);
    setShowRefinement(false);
    
    // Automatically trigger search with the refined description
    setError(null);
    setLoading(true);
    setItems([]);
    
    try {
      const res = await api.post('/recommendations/influencers', {
        brand_desc: refinedDescription.trim(),
        top_k: 12,
        strategy: 'smoothed',
      });
      const searchResults = res.data.items || [];
      setItems(searchResults);
      
      // Auto-save the search
      await autoSaveSearch(searchResults, {
        top_k: 12,
        strategy: 'smoothed',
      });
    } catch (e: any) {
      setError(e.response?.data?.detail || 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelRefinement = () => {
    setShowRefinement(false);
  };

  // Auto-save search function
  const autoSaveSearch = async (searchResults: Item[], searchParams: any) => {
    if (searchResults.length === 0) return;

    setAutoSaving(true);
    try {
      // Generate a default name based on the search query
      const defaultName = query.length > 50 
        ? `${query.substring(0, 47)}...` 
        : query;
      
      const savedSearch = await savedSearchService.saveSearch({
        search_name: `Search: ${defaultName}`,
        brand_description: query,
        search_results: searchResults,
        search_params: searchParams
      });
      
      setLastSavedSearchId(savedSearch.id);
      // Reload saved searches to show the new one
      await loadSavedSearches();
    } catch (e: any) {
      console.error('Failed to auto-save search:', e);
      // Don't show error to user for auto-save failures
    } finally {
      setAutoSaving(false);
    }
  };

  // Saved searches functions
  const loadSavedSearches = async () => {
    setLoadingSavedSearches(true);
    try {
      const response = await savedSearchService.getSavedSearches();
      setSavedSearches(response.searches);
    } catch (e: any) {
      setError(e.response?.data?.detail || 'Failed to load saved searches');
    } finally {
      setLoadingSavedSearches(false);
    }
  };

  const handleLoadSavedSearch = async (savedSearch: SavedSearch) => {
    setQuery(savedSearch.brand_description);
    setItems(savedSearch.search_results);
    setShowSavedSearches(false);
    setError(null);
    setLastSavedSearchId(savedSearch.id);
  };

  const handleDeleteSavedSearch = async (searchId: string) => {
    try {
      await savedSearchService.deleteSavedSearch(searchId);
      await loadSavedSearches();
    } catch (e: any) {
      setError(e.response?.data?.detail || 'Failed to delete search');
    }
  };

  const handleRerunSavedSearch = async (searchId: string) => {
    try {
      const response = await savedSearchService.rerunSavedSearch(searchId);
      setItems(response.results);
      await loadSavedSearches(); // Refresh the saved searches list
    } catch (e: any) {
      setError(e.response?.data?.detail || 'Failed to rerun search');
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background decoration */}
      <div
        className="absolute top-[10%] right-[5%] w-[40%] h-[60%] pointer-events-none z-0"
        style={{
          background: themeMode === 'dark'
            ? 'radial-gradient(circle, rgba(91, 141, 239, 0.08) 0%, rgba(91, 141, 239, 0) 70%)'
            : 'radial-gradient(circle, rgba(0, 98, 255, 0.04) 0%, rgba(0, 98, 255, 0) 70%)',
        }}
      />

      <div className="container mx-auto px-4 py-8 max-w-7xl relative z-10">
        {/* Header Section */}
        <div className="text-center mb-8 animate-[fadeIn_0.8s_ease-out]">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
            Find Perfect Influencers
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed animate-[fadeIn_0.8s_ease-out_0.2s_both]">
            Describe your brand and campaign goals to discover the most relevant YouTube creators for collaboration
          </p>
        </div>

        {/* Search Section */}
        <Card
          className="mb-6 animate-[scaleIn_0.5s_ease-out]"
          style={{
            background: themeMode === 'dark'
              ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
              : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
            borderColor: themeMode === 'dark'
              ? 'rgba(91, 141, 239, 0.15)'
              : 'rgba(0, 98, 255, 0.08)',
            boxShadow: themeMode === 'dark'
              ? '0 20px 40px rgba(0, 0, 0, 0.2)'
              : '0 20px 40px rgba(0, 98, 255, 0.1)',
          }}
        >
          <CardContent className="p-6 md:p-12">
            <div className="mb-8">
              <h3 className="text-xl font-semibold mb-6">Brand Description</h3>
              <textarea
                className="w-full min-h-[120px] p-4 rounded-lg border-2 bg-background text-foreground resize-none transition-all duration-300 focus:outline-none focus:ring-2"
                style={{
                  borderColor: themeMode === 'dark'
                    ? 'rgba(91, 141, 239, 0.3)'
                    : 'rgba(0, 98, 255, 0.2)',
                }}
                placeholder="Example: We are a sustainable fashion brand targeting eco-conscious millennials. We want to collaborate with lifestyle influencers who share values around environmental responsibility, ethical fashion, and conscious living. Our products include organic cotton clothing, recycled accessories, and eco-friendly home goods..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyPress={handleKeyPress}
              />
              <div className="flex justify-between items-center mt-4">
                <p
                  className={`text-sm font-medium ${
                    query.length < 20 ? 'text-red-500' : 'text-green-500'
                  }`}
                >
                  {query.length}/20 characters minimum
                </p>
                <p className="text-sm text-muted-foreground">
                  {query.length} characters
                </p>
              </div>
              {query.length > 0 && query.length < 20 && (
                <div className="mt-2 h-1 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-red-500 rounded-full transition-all duration-300"
                    style={{ width: `${(query.length / 20) * 100}%` }}
                  />
                </div>
              )}
              {query.length >= 20 && (
                <div className="mt-2 h-1 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-green-500 rounded-full w-full" />
                </div>
              )}
            </div>

            <div className="flex gap-4">
              <Button
                variant="outline"
                onClick={handleRefineDescription}
                disabled={loading || query.trim().length < 10}
                className="py-6 px-6 text-base font-semibold rounded-lg border-2 transition-all hover:-translate-y-0.5"
                style={{
                  borderColor: themeMode === 'dark' ? '#5B8DEF' : '#0062FF',
                  color: themeMode === 'dark' ? '#5B8DEF' : '#0062FF',
                }}
                title="Refine your description with AI to get better matches"
              >
                <Wand2 className="w-5 h-5 mr-2" />
                Refine with AI
              </Button>
              
              <Button
                variant="outline"
                onClick={() => {
                  setShowSavedSearches(true);
                  loadSavedSearches();
                }}
                className="py-6 px-6 text-base font-semibold rounded-lg border-2 transition-all hover:-translate-y-0.5"
                style={{
                  borderColor: themeMode === 'dark' ? '#5B8DEF' : '#0062FF',
                  color: themeMode === 'dark' ? '#5B8DEF' : '#0062FF',
                }}
                title="View your saved searches"
              >
                <Bookmark className="w-5 h-5 mr-2" />
                Saved Searches
              </Button>
              
              <Button
                className="flex-1 py-6 text-lg font-semibold rounded-lg transition-all hover:-translate-y-0.5"
                onClick={onSearch}
                disabled={loading || query.trim().length < 20}
                style={{
                  background: themeMode === 'dark'
                    ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                    : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                  boxShadow: themeMode === 'dark'
                    ? '0 8px 20px rgba(91, 141, 239, 0.3)'
                    : '0 8px 20px rgba(0, 98, 255, 0.2)',
                }}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Finding Influencers...
                  </>
                ) : (
                  <>
                    <Search className="w-5 h-5 mr-2" />
                    Find Influencers
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Error Alert */}
        {error && (
          <Alert
            variant="destructive"
            className="mb-8 animate-[fadeIn_0.3s_ease-out] rounded-lg"
            style={{
              boxShadow: themeMode === 'dark'
                ? '0 4px 12px rgba(255, 59, 59, 0.2)'
                : '0 4px 12px rgba(255, 59, 59, 0.1)',
            }}
          >
            <AlertCircle className="h-5 w-5" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Empty State - No search yet */}
        {!loading && items.length === 0 && query.length === 0 && (
          <Card
            className="p-16 text-center"
            style={{
              background: themeMode === 'dark'
                ? 'rgba(28, 33, 70, 0.3)'
                : 'rgba(248, 250, 255, 0.5)',
              borderColor: themeMode === 'dark'
                ? 'rgba(91, 141, 239, 0.1)'
                : 'rgba(0, 98, 255, 0.05)',
            }}
          >
            <Search className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-semibold mb-2">No search yet</h3>
            <p className="text-sm text-muted-foreground">
              Enter your brand description above to find relevant influencers.
            </p>
          </Card>
        )}

        {/* Empty State - No results */}
        {!loading && items.length === 0 && query.length > 0 && (
          <Card
            className="p-16 text-center"
            style={{
              background: themeMode === 'dark'
                ? 'rgba(28, 33, 70, 0.3)'
                : 'rgba(248, 250, 255, 0.5)',
              borderColor: themeMode === 'dark'
                ? 'rgba(91, 141, 239, 0.1)'
                : 'rgba(0, 98, 255, 0.05)',
            }}
          >
            <TrendingUp className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-semibold mb-2">No results found</h3>
            <p className="text-sm text-muted-foreground">
              Try adjusting your description or search criteria.
            </p>
          </Card>
        )}

        {/* Results Section */}
        {items.length > 0 && (
          <div className="animate-[fadeIn_0.5s_ease-out]">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl md:text-4xl font-bold">
                Recommended Influencers ({items.length})
              </h2>
              <div className="flex items-center gap-4">
                <Badge
                  variant="outline"
                  className="text-sm"
                  style={{
                    borderColor: themeMode === 'dark' ? '#5B8DEF' : '#0062FF',
                    color: themeMode === 'dark' ? '#5B8DEF' : '#0062FF',
                  }}
                >
                  Sorted by relevance
                </Badge>
                
                {autoSaving ? (
                  <Badge
                    variant="outline"
                    className="text-sm"
                    style={{
                      borderColor: themeMode === 'dark' ? '#10B981' : '#059669',
                      color: themeMode === 'dark' ? '#10B981' : '#059669',
                    }}
                  >
                    <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                    Auto-saving...
                  </Badge>
                ) : lastSavedSearchId ? (
                  <Badge
                    variant="outline"
                    className="text-sm"
                    style={{
                      borderColor: themeMode === 'dark' ? '#10B981' : '#059669',
                      color: themeMode === 'dark' ? '#10B981' : '#059669',
                    }}
                  >
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Auto-saved
                  </Badge>
                ) : null}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {items.map((item, index) => (
                <Card
                  key={item.channel_id}
                  className="h-full transition-all duration-300 hover:-translate-y-1"
                  style={{
                    background: themeMode === 'dark'
                      ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
                      : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
                    borderColor: themeMode === 'dark'
                      ? 'rgba(91, 141, 239, 0.15)'
                      : 'rgba(0, 98, 255, 0.08)',
                    boxShadow: themeMode === 'dark'
                      ? '0 4px 6px rgba(0, 0, 0, 0.3)'
                      : '0 2px 4px rgba(0, 0, 0, 0.1)',
                  }}
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-6">
                      <div className="flex-1">
                        <h3
                          className="text-lg font-semibold mb-1 line-clamp-2 leading-tight"
                        >
                          {item.title || 'Untitled Channel'}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          #{index + 1} Match
                        </p>
                      </div>
                      <Badge
                        className="ml-2 font-semibold bg-green-500 text-white"
                      >
                        {(item.similarity * 100).toFixed(1)}% match
                      </Badge>
                    </div>

                    <p className="text-sm text-muted-foreground mb-6 line-clamp-3">
                      {item.description || 'No description available'}
                    </p>

                    <div className="flex gap-4 mb-6">
                      <div
                        className="flex-1 p-4 text-center rounded-lg"
                        style={{
                          background: themeMode === 'dark'
                            ? 'rgba(255, 255, 255, 0.05)'
                            : 'rgba(0, 98, 255, 0.05)',
                        }}
                      >
                        <p className="text-xl font-bold mb-1">
                          {Math.round(Math.exp(item.subscriber_count)).toLocaleString()}
                        </p>
                        <p className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                          <Users className="w-3.5 h-3.5" />
                          Subscribers
                        </p>
                      </div>
                      <div
                        className="flex-1 p-4 text-center rounded-lg"
                        style={{
                          background: themeMode === 'dark'
                            ? 'rgba(255, 255, 255, 0.05)'
                            : 'rgba(0, 98, 255, 0.05)',
                        }}
                      >
                        <p className="text-xl font-bold mb-1">
                          {Math.round(Math.exp(item.view_count)).toLocaleString()}
                        </p>
                        <p className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                          <Eye className="w-3.5 h-3.5" />
                          Views
                        </p>
                      </div>
                    </div>

                    {item.topics && item.topics.length > 0 && (
                      <div className="mb-4">
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mb-2">
                          <Hash className="w-3.5 h-3.5" />
                          Topics
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {item.topics.slice(0, 4).map((topic) => (
                            <Badge
                              key={topic}
                              variant="outline"
                              className="text-xs h-6"
                              style={{
                                borderColor: themeMode === 'dark'
                                  ? '#5B8DEF'
                                  : '#0062FF',
                                color: themeMode === 'dark'
                                  ? '#5B8DEF'
                                  : '#0062FF',
                              }}
                            >
                              {topic}
                            </Badge>
                          ))}
                          {item.topics.length > 4 && (
                            <Badge
                              variant="secondary"
                              className="text-xs h-6"
                            >
                              +{item.topics.length - 4} more
                            </Badge>
                          )}
                        </div>
                      </div>
                    )}

                    {item.tags && item.tags.length > 0 && (
                      <div className="mb-6">
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mb-2">
                          <Tag className="w-3.5 h-3.5" />
                          Tags
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {item.tags.slice(0, 3).map((tag) => (
                            <Badge
                              key={tag}
                              className="text-xs h-6"
                              style={{
                                background: themeMode === 'dark'
                                  ? 'rgba(156, 39, 176, 0.3)'
                                  : 'rgba(156, 39, 176, 0.2)',
                                color: themeMode === 'dark'
                                  ? 'rgba(186, 104, 200, 1)'
                                  : 'rgba(123, 31, 162, 1)',
                              }}
                            >
                              {tag}
                            </Badge>
                          ))}
                          {item.tags.length > 3 && (
                            <Badge
                              variant="secondary"
                              className="text-xs h-6"
                            >
                              +{item.tags.length - 3} more
                            </Badge>
                          )}
                        </div>
                      </div>
                    )}

                    <Button
                      className="w-full font-semibold rounded-lg transition-all hover:-translate-y-0.5"
                      style={{
                        background: themeMode === 'dark'
                          ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                          : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                      }}
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      View Channel Details
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Product Description Refinement Sheet */}
      <Sheet open={showRefinement} onOpenChange={setShowRefinement}>
        <SheetContent
          side="bottom"
          className="h-[90vh] overflow-y-auto p-0"
          style={{
            background: 'transparent',
            border: 'none',
          }}
        >
          <ProductDescriptionRefinement
            initialDescription={query}
            onAutoSearch={handleAutoSearch}
            onCancel={handleCancelRefinement}
          />
        </SheetContent>
      </Sheet>

      {/* Saved Searches Sheet */}
      <Sheet open={showSavedSearches} onOpenChange={setShowSavedSearches}>
        <SheetContent
          side="right"
          className="w-[400px] sm:w-[540px] overflow-y-auto bg-background border-l"
          style={{
            backgroundColor: themeMode === 'dark' 
              ? 'rgba(15, 15, 23, 0.95)' 
              : 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
          }}
        >
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Saved Searches</h2>
              <Button
                variant="outline"
                size="sm"
                onClick={loadSavedSearches}
                disabled={loadingSavedSearches}
              >
                {loadingSavedSearches ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <RefreshCw className="w-4 h-4" />
                )}
              </Button>
            </div>

            {loadingSavedSearches ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin mr-2 text-foreground" />
                <span className="text-foreground">Loading saved searches...</span>
              </div>
            ) : savedSearches.length === 0 ? (
              <div className="text-center py-8">
                <Bookmark className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2 text-foreground">No saved searches</h3>
                <p className="text-sm text-muted-foreground">
                  Your searches are automatically saved here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {savedSearches.map((search) => (
                  <Card 
                    key={search.id} 
                    className="p-4 border-2"
                    style={{
                      backgroundColor: themeMode === 'dark' 
                        ? 'rgba(28, 33, 70, 0.8)' 
                        : 'rgba(248, 250, 255, 0.9)',
                      borderColor: themeMode === 'dark' 
                        ? 'rgba(91, 141, 239, 0.3)' 
                        : 'rgba(0, 98, 255, 0.2)',
                      backdropFilter: 'blur(5px)',
                    }}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <h3 className="font-semibold text-lg">{search.search_name}</h3>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleRerunSavedSearch(search.id)}
                            title="Rerun this search"
                          >
                            <RefreshCw className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteSavedSearch(search.id)}
                            title="Delete this search"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {search.brand_description}
                      </p>
                      
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>{search.search_results.length} results</span>
                        <span>{new Date(search.created_at).toLocaleDateString()}</span>
                      </div>
                      
                      <Button
                        className="w-full"
                        onClick={() => handleLoadSavedSearch(search)}
                        style={{
                          background: themeMode === 'dark'
                            ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                            : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                        }}
                      >
                        Load Search
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};