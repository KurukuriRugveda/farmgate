import { useEffect, useState, useContext } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import AuthContext from '../context/AuthContext';
import axios from 'axios';
import { TrendingUp, Info, Activity } from 'lucide-react';

const MarketInsights = () => {
  const { user } = useContext(AuthContext);
  const [data, setData] = useState({ historicalData: [], marketSummaries: [] });
  const [loading, setLoading] = useState(true);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  useEffect(() => {
    const fetchMarketData = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        const response = await axios.get(`${API_URL}/api/market/trends`, config);
        setData(response.data);
      } catch (error) {
        console.error('Failed to fetch market trends', error);
      } finally {
        setLoading(false);
      }
    };
    fetchMarketData();
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-gray-500 flex items-center gap-2">
          <Activity className="animate-spin" /> Fetching latest market intelligence...
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12 mt-4">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-3">
          <TrendingUp className="text-green-600" size={32} />
          Market Intelligence & Trends
        </h1>
        <p className="text-gray-500 mt-2">Track real-time crop demands, historical prices, and AI-powered trading recommendations.</p>
      </div>

      {/* Warning/Info Banner */}
      <div className="bg-blue-50 border border-blue-200 text-blue-800 p-4 rounded-xl flex items-start gap-3">
        <Info className="shrink-0 mt-0.5" size={20} />
        <div>
          <h4 className="font-bold text-sm">Decision Support Tool</h4>
          <p className="text-xs mt-1">The insights below combine historical data and live market signals to provide recommendations. Market conditions change rapidly; use this as a supportive guide rather than a guaranteed prediction.</p>
        </div>
      </div>

      {/* AI Market Summaries Grid */}
      <h2 className="text-xl font-bold text-gray-800 pt-4">Current Market Outlook</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {data.marketSummaries.map((summary) => (
          <div key={summary.crop} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-5 border-b flex justify-between items-center bg-gray-50">
              <h3 className="text-lg font-bold text-gray-800">{summary.crop}</h3>
              <div className="flex items-center gap-3">
                <span className={`px-2.5 py-1 rounded text-xs font-bold ${summary.trend.startsWith('+') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {summary.trend}
                </span>
                <span className="font-bold text-gray-800 text-lg">₹{summary.currentPrice}</span>
              </div>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Market Demand</span>
                <span className={`font-semibold ${summary.demand === 'High' ? 'text-green-600' : summary.demand === 'Low' ? 'text-red-500' : 'text-yellow-600'}`}>
                  {summary.demand}
                </span>
              </div>
              <div className="bg-indigo-50 border border-indigo-100 p-3 rounded-lg text-sm">
                <p className="font-bold text-indigo-800 flex items-center gap-1.5 mb-1">
                  <span>🤖</span> AI Insight
                </p>
                <p className="text-gray-700">{summary.aiInsight}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Historical Trends Chart */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 mt-8">
        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <Activity className="text-indigo-500" />
          7-Day Price Trends (₹ per unit)
        </h2>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.historicalData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
              <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} dx={-10} />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                itemStyle={{ fontWeight: 'bold' }}
              />
              <Legend wrapperStyle={{ paddingTop: '20px' }} />
              <Line type="monotone" dataKey="Wheat" stroke="#eab308" strokeWidth={3} dot={{r: 4}} activeDot={{r: 6}} />
              <Line type="monotone" dataKey="Rice" stroke="#3b82f6" strokeWidth={3} dot={{r: 4}} activeDot={{r: 6}} />
              <Line type="monotone" dataKey="Cotton" stroke="#ec4899" strokeWidth={3} dot={{r: 4}} activeDot={{r: 6}} />
              <Line type="monotone" dataKey="Soybean" stroke="#22c55e" strokeWidth={3} dot={{r: 4}} activeDot={{r: 6}} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default MarketInsights;
