import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export const Home: React.FC = () => {
  const { user } = useAuth();

  if (user) {
    return (
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Welcome back to InfluesCO!
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Your data-driven platform for finding ideal YouTube influencers in Sri Lanka
        </p>
        
        <div className="space-x-4">
          {user.role === 'brand' && (
            <Link
              to="/brand/dashboard"
              className="btn btn-primary text-lg px-8 py-3"
            >
              Go to Dashboard
            </Link>
          )}
          {user.role === 'admin' && (
            <Link
              to="/admin/dashboard"
              className="btn btn-primary text-lg px-8 py-3"
            >
              Go to Admin Panel
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="text-center">
      <h1 className="text-5xl font-bold text-gray-900 mb-6">
        Find Perfect YouTube Influencers
        <br />
        <span className="text-blue-600">in Sri Lanka</span>
      </h1>
      
      <p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto">
        InfluesCO is a data-driven platform designed to help marketers in Sri Lanka 
        find the ideal YouTube influencers for their brand campaigns. Move beyond 
        simple popularity metrics to find the perfect fit.
      </p>

      <div className="grid md:grid-cols-3 gap-8 mb-12">
        <div className="card p-6">
          <div className="text-3xl mb-4">🎯</div>
          <h3 className="text-xl font-semibold mb-2">Smart Matching</h3>
          <p className="text-gray-600">
            Our algorithms analyze content, engagement, and audience demographics 
            to find influencers that truly align with your brand.
          </p>
        </div>
        
        <div className="card p-6">
          <div className="text-3xl mb-4">📊</div>
          <h3 className="text-xl font-semibold mb-2">Data-Driven Insights</h3>
          <p className="text-gray-600">
            Get detailed analytics on engagement rates, audience overlap, 
            and content performance to make informed decisions.
          </p>
        </div>
        
        <div className="card p-6">
          <div className="text-3xl mb-4">🇱🇰</div>
          <h3 className="text-xl font-semibold mb-2">Sri Lankan Focus</h3>
          <p className="text-gray-600">
            Specialized database of Sri Lankan YouTube creators with 
            local market insights and cultural understanding.
          </p>
        </div>
      </div>

      <div className="space-x-4">
        <Link
          to="/brand/register"
          className="btn btn-primary text-lg px-8 py-3"
        >
          Get Started Free
        </Link>
        <Link
          to="/brand/login"
          className="btn btn-secondary text-lg px-8 py-3"
        >
          Sign In
        </Link>
      </div>

      <div className="mt-8 text-sm text-gray-500">
        <p>Already an admin? 
          <Link to="/admin/login" className="text-blue-600 hover:underline ml-1">
            Admin Login
          </Link>
        </p>
      </div>
    </div>
  );
};
