import React from 'react';

export const SearchInfluencer: React.FC = () => {

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header Section */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
          Search Influencers
        </h1>
        <p className="text-gray-600 dark:text-gray-300 text-lg">
          Discover the perfect influencers for your brand campaigns
        </p>
      </div>

      {/* Search Section */}
      <div className="card p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Search Filters
        </h2>
        <div className="grid md:grid-cols-4 gap-4">
          <div className="md:col-span-3">
            <input
              type="text"
              placeholder="Search influencers by name, niche, or keywords..."
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition duration-200">
              🔍 Search
            </button>
          </div>
        </div>
      </div>

      {/* Categories */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Popular Categories
        </h3>
        <div className="flex flex-wrap gap-2">
          {[
            'Fashion & Beauty',
            'Technology',
            'Food & Lifestyle',
            'Travel',
            'Fitness & Health',
            'Gaming',
            'Business',
            'Art & Design'
          ].map((category) => (
            <span
              key={category}
              className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-sm hover:bg-blue-100 dark:hover:bg-blue-900 cursor-pointer transition duration-200"
            >
              {category}
            </span>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Search Results
        </h3>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <div key={item} className="card p-6 hover:shadow-xl transition duration-300">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full mr-3"></div>
              <div>
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Influencer {item}
                </h4>
                <p className="text-gray-600 dark:text-gray-400">
                  @influencer{item}
                </p>
              </div>
            </div>

            <div className="mb-4">
              <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded text-xs mr-2">
                Fashion & Beauty
              </span>
              <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded text-xs">
                Lifestyle
              </span>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-4 text-center">
              <div>
                <div className="text-lg font-bold text-gray-900 dark:text-white">
                  {Math.floor(Math.random() * 900 + 100)}K
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-400">Followers</div>
              </div>
              <div>
                <div className="text-lg font-bold text-green-600">
                  {(Math.random() * 5 + 1).toFixed(1)}%
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-400">Engagement</div>
              </div>
              <div>
                <div className="text-lg font-bold text-gray-900 dark:text-white">US</div>
                <div className="text-xs text-gray-600 dark:text-gray-400">Location</div>
              </div>
            </div>

            <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition duration-200">
              View Profile
            </button>
          </div>
        ))}
      </div>

      {/* Load More */}
      <div className="flex justify-center mt-8">
        <button className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-semibold py-3 px-6 rounded-lg transition duration-200">
          Load More Results
        </button>
      </div>
    </div>
  );
};