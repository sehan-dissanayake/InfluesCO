import React from 'react';

export const AnalyzeChannel: React.FC = () => {

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header Section */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
          Analyze Channel
        </h1>
        <p className="text-gray-600 dark:text-gray-300 text-lg">
          Get deep insights into influencer performance and audience demographics
        </p>
      </div>

      {/* Search Section */}
      <div className="card p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Enter Channel URL or Username
        </h2>
        <div className="grid md:grid-cols-4 gap-4">
          <div className="md:col-span-3">
            <input
              type="text"
              placeholder="Enter YouTube, Instagram, or Twitter URL/username..."
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition duration-200">
              📊 Analyze
            </button>
          </div>
        </div>

        <div className="mt-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            Supported Platforms
          </h3>
          <div className="flex gap-2 flex-wrap">
            <span className="px-3 py-1 bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 rounded text-sm">
              📺 YouTube
            </span>
            <span className="px-3 py-1 bg-pink-100 dark:bg-pink-900 text-pink-800 dark:text-pink-200 rounded text-sm">
              📷 Instagram
            </span>
            <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded text-sm">
              🐦 Twitter
            </span>
          </div>
        </div>
      </div>

      {/* Sample Analysis Results */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Sample Analysis Report
        </h3>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        {/* Channel Overview */}
        <div className="card p-6">
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Channel Overview
          </h4>
          
          <div className="flex items-center mb-4">
            <div className="w-16 h-16 bg-gradient-to-r from-red-400 to-red-600 rounded-full mr-3"></div>
            <div>
              <h5 className="text-lg font-semibold text-gray-900 dark:text-white">
                Sample Channel
              </h5>
              <p className="text-gray-600 dark:text-gray-400">@samplechannel</p>
              <span className="px-2 py-1 bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 rounded text-xs">
                YouTube
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600 dark:text-gray-400">Subscribers</span>
                <span className="font-semibold text-gray-900 dark:text-white">542K</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div className="bg-blue-600 h-2 rounded-full" style={{width: '75%'}}></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600 dark:text-gray-400">Avg. Views</span>
                <span className="font-semibold text-gray-900 dark:text-white">125K</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div className="bg-green-600 h-2 rounded-full" style={{width: '60%'}}></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600 dark:text-gray-400">Engagement Rate</span>
                <span className="font-semibold text-gray-900 dark:text-white">4.2%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div className="bg-orange-600 h-2 rounded-full" style={{width: '84%'}}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="lg:col-span-2 card p-6">
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Performance Metrics
          </h4>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-1">2.1M</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Total Views</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-1">87K</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Total Likes</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 mb-1">12K</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Total Shares</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-600 mb-1">+15%</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Growth Rate</div>
            </div>
          </div>

          <hr className="border-gray-200 dark:border-gray-700 my-4" />

          <h5 className="text-md font-semibold text-gray-900 dark:text-white mb-3">
            Audience Demographics
          </h5>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h6 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Top Countries</h6>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm">United States</span>
                  <div className="flex items-center">
                    <div className="w-16 bg-gray-200 dark:bg-gray-700 rounded-full h-2 mr-2">
                      <div className="bg-blue-600 h-2 rounded-full" style={{width: '45%'}}></div>
                    </div>
                    <span className="text-sm font-medium">45%</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">United Kingdom</span>
                  <div className="flex items-center">
                    <div className="w-16 bg-gray-200 dark:bg-gray-700 rounded-full h-2 mr-2">
                      <div className="bg-green-600 h-2 rounded-full" style={{width: '22%'}}></div>
                    </div>
                    <span className="text-sm font-medium">22%</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Canada</span>
                  <div className="flex items-center">
                    <div className="w-16 bg-gray-200 dark:bg-gray-700 rounded-full h-2 mr-2">
                      <div className="bg-orange-600 h-2 rounded-full" style={{width: '18%'}}></div>
                    </div>
                    <span className="text-sm font-medium">18%</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div>
              <h6 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Age Groups</h6>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm">25-34</span>
                  <div className="flex items-center">
                    <div className="w-16 bg-gray-200 dark:bg-gray-700 rounded-full h-2 mr-2">
                      <div className="bg-blue-600 h-2 rounded-full" style={{width: '38%'}}></div>
                    </div>
                    <span className="text-sm font-medium">38%</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">18-24</span>
                  <div className="flex items-center">
                    <div className="w-16 bg-gray-200 dark:bg-gray-700 rounded-full h-2 mr-2">
                      <div className="bg-green-600 h-2 rounded-full" style={{width: '29%'}}></div>
                    </div>
                    <span className="text-sm font-medium">29%</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">35-44</span>
                  <div className="flex items-center">
                    <div className="w-16 bg-gray-200 dark:bg-gray-700 rounded-full h-2 mr-2">
                      <div className="bg-orange-600 h-2 rounded-full" style={{width: '21%'}}></div>
                    </div>
                    <span className="text-sm font-medium">21%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Videos/Posts */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Recent Content Performance
        </h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="card p-4">
              <div className="w-full h-24 bg-gradient-to-r from-blue-400 to-purple-500 rounded-lg mb-3"></div>
              <h5 className="text-sm font-semibold text-gray-900 dark:text-white mb-1">
                Video Title {item}
              </h5>
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                {Math.floor(Math.random() * 500 + 50)}K views • 2 days ago
              </p>
              <div className="flex justify-between text-xs">
                <span className="text-green-600">👍 {Math.floor(Math.random() * 20 + 5)}K</span>
                <span className="text-blue-600">💬 {Math.floor(Math.random() * 1000 + 100)}</span>
                <span className="text-purple-600">🔄 {Math.floor(Math.random() * 500 + 50)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};