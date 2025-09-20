import { useAuth } from '../contexts/AuthContext';

export const BrandDashboard: React.FC = () => {
  const { user } = useAuth();

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Brand Dashboard
        </h1>
        <p className="text-gray-600 mt-2">
          Welcome back, {user?.full_name}! Find the perfect influencers for your campaigns.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Active Campaigns
          </h3>
          <div className="text-3xl font-bold text-blue-600 mb-2">0</div>
          <p className="text-sm text-gray-600">
            No active campaigns yet
          </p>
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Saved Influencers
          </h3>
          <div className="text-3xl font-bold text-green-600 mb-2">0</div>
          <p className="text-sm text-gray-600">
            Build your influencer list
          </p>
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Total Reach
          </h3>
          <div className="text-3xl font-bold text-purple-600 mb-2">0</div>
          <p className="text-sm text-gray-600">
            Potential audience reach
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">
            Quick Actions
          </h3>
          <div className="space-y-4">
            <button className="w-full btn btn-primary text-left">
              🔍 Find Influencers
              <span className="text-sm opacity-75 block">
                Discover perfect matches for your brand
              </span>
            </button>
            <button className="w-full btn btn-secondary text-left">
              📊 Create Campaign
              <span className="text-sm opacity-75 block">
                Set up a new influencer campaign
              </span>
            </button>
            <button className="w-full btn btn-secondary text-left">
              📈 View Analytics
              <span className="text-sm opacity-75 block">
                Track campaign performance
              </span>
            </button>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">
            Recent Activity
          </h3>
          <div className="space-y-4">
            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <div className="text-2xl">🎉</div>
              <div>
                <p className="font-medium">Welcome to InfluesCO!</p>
                <p className="text-sm text-gray-600">
                  Your account has been created successfully
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 card p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">
          Getting Started
        </h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-3xl mb-2">1️⃣</div>
            <h4 className="font-semibold mb-2">Define Your Campaign</h4>
            <p className="text-sm text-gray-600">
              Set your campaign goals, target audience, and budget
            </p>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-3xl mb-2">2️⃣</div>
            <h4 className="font-semibold mb-2">Find Influencers</h4>
            <p className="text-sm text-gray-600">
              Use our AI-powered matching to find perfect creators
            </p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="text-3xl mb-2">3️⃣</div>
            <h4 className="font-semibold mb-2">Launch & Track</h4>
            <p className="text-sm text-gray-600">
              Launch campaigns and track performance in real-time
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
