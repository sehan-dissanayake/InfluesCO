import React from 'react';
import { Bookmark, RefreshCw, Trash2 } from 'lucide-react';
import { useThemeContext } from '../../contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { Spinner, ButtonSpinner } from '@/components/ui/spinner';
import type { SavedSearch } from '../../services/savedSearchService';

interface SavedSearchesSheetProps {
  showSavedSearches: boolean;
  setShowSavedSearches: (show: boolean) => void;
  savedSearches: SavedSearch[];
  loadingSavedSearches: boolean;
  onLoadSavedSearches: () => void;
  onLoadSavedSearch: (savedSearch: SavedSearch) => void;
  onDeleteSavedSearch: (searchId: string) => void;
  onRerunSavedSearch: (searchId: string) => void;
}

export const SavedSearchesSheet: React.FC<SavedSearchesSheetProps> = ({
  showSavedSearches,
  setShowSavedSearches,
  savedSearches,
  loadingSavedSearches,
  onLoadSavedSearches,
  onLoadSavedSearch,
  onDeleteSavedSearch,
  onRerunSavedSearch,
}) => {
  const { theme: themeMode } = useThemeContext();

  return (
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
            <h2 className="text-2xl font-bold">Search History</h2>
            <Button
              variant="outline"
              size="sm"
              onClick={onLoadSavedSearches}
              disabled={loadingSavedSearches}
            >
              {loadingSavedSearches ? (
                <ButtonSpinner isLoading={true} />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
            </Button>
          </div>

          {loadingSavedSearches ? (
            <div className="flex items-center justify-center py-8">
              <Spinner size="lg" variant="primary" />
              <span className="text-foreground ml-2">Loading saved searches...</span>
            </div>
          ) : savedSearches.length === 0 ? (
            <div className="text-center py-8">
              <Bookmark className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2 text-foreground">No search history</h3>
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
                          onClick={() => onRerunSavedSearch(search.id)}
                          title="Rerun this search"
                        >
                          <RefreshCw className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onDeleteSavedSearch(search.id)}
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
                      onClick={() => onLoadSavedSearch(search)}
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
  );
};
