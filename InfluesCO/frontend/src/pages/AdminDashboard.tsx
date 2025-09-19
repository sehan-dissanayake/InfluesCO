import { useAuth } from '../contexts/AuthContext';

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Admin Dashboard
        </h1>
        <p className="text-gray-600 mt-2">
          Welcome, {user?.full_name}! Manage the InfluesCO platform.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Total Brands
          </h3>
          <div className="text-3xl font-bold text-blue-600 mb-2">0</div>
          <p className="text-sm text-gray-600">
            Registered brand accounts
          </p>
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Total Influencers
          </h3>
          <div className="text-3xl font-bold text-green-600 mb-2">0</div>
          <p className="text-sm text-gray-600">
            YouTube creators in database
          </p>
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Active Campaigns
          </h3>
          <div className="text-3xl font-bold text-purple-600 mb-2">0</div>
          <p className="text-sm text-gray-600">
            Currently running campaigns
          </p>
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            System Health
          </h3>
          <div className="text-3xl font-bold text-green-600 mb-2">✅</div>
          <p className="text-sm text-gray-600">
            All systems operational
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">
            Admin Actions
          </h3>
          <div className="space-y-4">
            <button className="w-full btn btn-primary text-left">
              👥 Manage Users
              <span className="text-sm opacity-75 block">
                View and manage brand accounts
              </span>
            </button>
            <button className="w-full btn btn-secondary text-left">
              🎬 Manage Influencers
              <span className="text-sm opacity-75 block">
                Add and update YouTube creator profiles
              </span>
            </button>
            <button className="w-full btn btn-secondary text-left">
              📊 View Analytics
              <span className="text-sm opacity-75 block">
                Platform usage and performance metrics
              </span>
            </button>
            <button className="w-full btn btn-secondary text-left">
              ⚙️ System Settings
              <span className="text-sm opacity-75 block">
                Configure platform settings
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
              <div className="text-2xl">🔧</div>
              <div>
                <p className="font-medium">Admin Access Granted</p>
                <p className="text-sm text-gray-600">
                  You have full administrative privileges
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
              <div className="text-2xl">📊</div>
              <div>
                <p className="font-medium">Database Initialized</p>
                <p className="text-sm text-gray-600">
                  MongoDB connection established
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 card p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">
          Platform Status
        </h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-3xl mb-2">🚀</div>
            <h4 className="font-semibold mb-2">API Status</h4>
            <p className="text-sm text-green-600 font-medium">
              Online & Running
            </p>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-3xl mb-2">💾</div>
            <h4 className="font-semibold mb-2">Database</h4>
            <p className="text-sm text-green-600 font-medium">
              Connected
            </p>
          </div>
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-3xl mb-2">🔐</div>
            <h4 className="font-semibold mb-2">Authentication</h4>
            <p className="text-sm text-blue-600 font-medium">
              JWT + OAuth Active
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
