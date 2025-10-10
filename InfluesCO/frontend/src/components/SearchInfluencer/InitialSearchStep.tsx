import React from 'react';
import { motion } from 'framer-motion';
import { Search, Bookmark } from 'lucide-react';
import { useThemeContext } from '../../contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { ButtonSpinner } from '@/components/ui/spinner';

interface InitialSearchStepProps {
  query: string;
  setQuery: (query: string) => void;
  generatingQuestions: boolean;
  onSearch: () => void;
  onShowSavedSearches: () => void;
}

export const InitialSearchStep: React.FC<InitialSearchStepProps> = ({
  query,
  setQuery,
  generatingQuestions,
  onSearch,
  onShowSavedSearches,
}) => {
  const { theme: themeMode } = useThemeContext();

  return (
    <>
      {/* Header Section */}
      <motion.div 
        className="text-center mb-8"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -40 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        <motion.h1 
          className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 0.3, ease: "easeOut" }}
        >
          <span className="block mb-1">Find Perfect</span>
          <span className="block bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 drop-shadow-2xl mb-1">
            Sri Lankan Influencers
          </span>
          <span className="block text-2xl md:text-3xl lg:text-4xl font-bold text-foreground/90">
            for Your Brand
          </span>
        </motion.h1>
        
        <motion.p 
          className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
        >
          Describe your brand and campaign goals to discover the most relevant YouTube creators for collaboration
        </motion.p>
      </motion.div>

      {/* Search Form */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -40 }}
        transition={{ duration: 0.5 }}
      >
        <Card
          className="mb-6"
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
              <Textarea
                className="w-full min-h-[120px] p-4 rounded-lg border-2 bg-background text-foreground resize-none transition-all duration-300 focus:outline-none focus:ring-2"
                style={{
                  borderColor: themeMode === 'dark'
                    ? 'rgba(91, 141, 239, 0.3)'
                    : 'rgba(0, 98, 255, 0.2)',
                }}
                placeholder="Example: We are a sustainable fashion brand targeting eco-conscious millennials. We want to collaborate with lifestyle influencers who share values around environmental responsibility, ethical fashion, and conscious living. Our products include organic cotton clothing, recycled accessories, and eco-friendly home goods..."
                value={query}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setQuery(e.target.value)}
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
                onClick={onShowSavedSearches}
                className="py-6 px-6 text-base font-semibold rounded-lg border-2 transition-all hover:-translate-y-0.5"
                style={{
                  borderColor: themeMode === 'dark' ? '#5B8DEF' : '#0062FF',
                  color: themeMode === 'dark' ? '#5B8DEF' : '#0062FF',
                }}
                title="View your search history"
              >
                <Bookmark className="w-5 h-5 mr-2" />
                Search History
              </Button>
              
              <Button
                className="flex-1 py-6 text-lg font-semibold rounded-lg transition-all hover:-translate-y-0.5"
                onClick={onSearch}
                disabled={generatingQuestions || query.trim().length < 20}
                style={{
                  background: themeMode === 'dark'
                    ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                    : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                  boxShadow: themeMode === 'dark'
                    ? '0 8px 20px rgba(91, 141, 239, 0.3)'
                    : '0 8px 20px rgba(0, 98, 255, 0.2)',
                }}
              >
                {generatingQuestions ? (
                  <ButtonSpinner isLoading={true} loadingText="Finding Influencers..." />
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
      </motion.div>
    </>
  );
};
