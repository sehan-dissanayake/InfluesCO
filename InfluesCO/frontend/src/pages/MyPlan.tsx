import React from 'react';

export const MyPlan: React.FC = () => {

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header Section */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
          My Plan
        </h1>
        <p className="text-gray-600 dark:text-gray-300 text-lg">
          Manage your subscription and track your campaign usage
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Current Plan - Takes 2 columns */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <div className="flex items-center mb-2">
                  <span className="text-yellow-500 mr-2">⭐</span>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Professional Plan
                  </h2>
                  <span className="ml-3 px-2 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded text-sm font-semibold">
                    Active
                  </span>
                </div>
                <div className="mb-2">
                  <span className="text-3xl font-bold text-blue-600">$99</span>
                  <span className="text-gray-600 dark:text-gray-400">/month</span>
                </div>
                <p className="text-gray-600 dark:text-gray-400">
                  Next billing: December 21, 2025
                </p>
              </div>
              <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition duration-200">
                ⬆️ Upgrade Plan
              </button>
            </div>

            <hr className="border-gray-200 dark:border-gray-700 my-4" />

            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
              Plan Features
            </h3>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex items-center">
                  <span className="text-green-500 mr-2">✅</span>
                  <span className="text-gray-700 dark:text-gray-300">Up to 50 influencer searches/month</span>
                </div>
                <div className="flex items-center">
                  <span className="text-green-500 mr-2">✅</span>
                  <span className="text-gray-700 dark:text-gray-300">Advanced analytics and reports</span>
                </div>
                <div className="flex items-center">
                  <span className="text-green-500 mr-2">✅</span>
                  <span className="text-gray-700 dark:text-gray-300">Campaign management tools</span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center">
                  <span className="text-green-500 mr-2">✅</span>
                  <span className="text-gray-700 dark:text-gray-300">Priority customer support</span>
                </div>
                <div className="flex items-center">
                  <span className="text-green-500 mr-2">✅</span>
                  <span className="text-gray-700 dark:text-gray-300">Export data and reports</span>
                </div>
                <div className="flex items-center">
                  <span className="text-green-500 mr-2">✅</span>
                  <span className="text-gray-700 dark:text-gray-300">Custom branding options</span>
                </div>
              </div>
            </div>
          </div>

          {/* Usage Statistics */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Usage This Month
            </h3>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium text-gray-700 dark:text-gray-300">Influencer Searches</span>
                  <span className="text-gray-600 dark:text-gray-400">23 / 50</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{width: '46%'}}></div>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">27 searches remaining</p>
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium text-gray-700 dark:text-gray-300">Channel Analyses</span>
                  <span className="text-gray-600 dark:text-gray-400">8 / 25</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div className="bg-green-600 h-2 rounded-full" style={{width: '32%'}}></div>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">17 analyses remaining</p>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium text-gray-700 dark:text-gray-300">Active Campaigns</span>
                  <span className="text-gray-600 dark:text-gray-400">3 / 10</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div className="bg-orange-600 h-2 rounded-full" style={{width: '30%'}}></div>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">7 campaign slots available</p>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium text-gray-700 dark:text-gray-300">Report Exports</span>
                  <span className="text-gray-600 dark:text-gray-400">5 / 20</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div className="bg-purple-600 h-2 rounded-full" style={{width: '25%'}}></div>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">15 exports remaining</p>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Stats */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Quick Stats
            </h3>
            
            <div className="text-center mb-4">
              <div className="text-4xl mb-2">📊</div>
              <div className="text-3xl font-bold text-blue-600">3</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Active Campaigns</div>
            </div>

            <hr className="border-gray-200 dark:border-gray-700 my-4" />

            <div className="text-center mb-4">
              <div className="text-4xl mb-2">📈</div>
              <div className="text-3xl font-bold text-green-600">8</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Channels Analyzed</div>
            </div>

            <hr className="border-gray-200 dark:border-gray-700 my-4" />

            <div className="text-center">
              <div className="text-4xl mb-2">🔍</div>
              <div className="text-3xl font-bold text-orange-600">23</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Searches This Month</div>
            </div>
          </div>

          {/* Billing History */}
          <div className="card p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Billing History
              </h3>
              <span className="text-2xl">💳</span>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">Nov 2025</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">$99.00 - Professional Plan</div>
                </div>
                <span className="px-2 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded text-xs font-semibold">
                  Paid
                </span>
              </div>
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">Oct 2025</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">$99.00 - Professional Plan</div>
                </div>
                <span className="px-2 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded text-xs font-semibold">
                  Paid
                </span>
              </div>
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">Sep 2025</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">$99.00 - Professional Plan</div>
                </div>
                <span className="px-2 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded text-xs font-semibold">
                  Paid
                </span>
              </div>
            </div>

            <button className="w-full mt-4 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-semibold py-2 px-4 rounded-lg transition duration-200">
              View All Invoices
            </button>
          </div>

          {/* Upgrade Promotion */}
          <div className="card p-6 bg-gradient-to-r from-blue-500 to-blue-600 text-white">
            <h3 className="text-lg font-semibold mb-2">
              Upgrade Available
            </h3>
            <p className="text-blue-100 text-sm mb-4">
              Get unlimited searches and priority support with our Enterprise plan.
            </p>
            <button className="w-full bg-white text-blue-600 font-semibold py-2 px-4 rounded-lg hover:bg-gray-100 transition duration-200">
              ⬆️ Upgrade to Enterprise
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};