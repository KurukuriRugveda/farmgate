import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center px-4">
      <h1 className="text-5xl font-extrabold text-gray-900 mb-6">
        Smart Decisions for <span className="text-green-600">Better Yields</span>
      </h1>
      <p className="text-xl text-gray-600 mb-8 max-w-2xl">
        FarmGate Intelligence helps farmers and FPOs connect with buyers, analyze market opportunities, and make explainable, smart selling decisions.
      </p>
      <div className="flex gap-4">
        <Link to="/register" className="bg-green-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-green-700 transition shadow-sm">
          Get Started
        </Link>
        <Link to="/login" className="bg-white text-green-600 border border-green-600 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-green-50 transition shadow-sm">
          Log In
        </Link>
      </div>
    </div>
  );
};

export default Home;
