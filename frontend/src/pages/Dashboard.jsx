import { useContext, useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import axios from 'axios';
import { 
  Sprout, 
  MapPin, 
  Wallet, 
  Package, 
  TrendingUp, 
  Leaf, 
  Inbox, 
  CheckCircle,
  Clock,
  Truck,
  Warehouse
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [lots, setLots] = useState([]);
  
  // AI Simulation State (Farmer)
  const [offerInputs, setOfferInputs] = useState({});
  const [aiResults, setAiResults] = useState({});
  const [analyzingId, setAnalyzingId] = useState(null);

  // Real Offer State
  const [makeOfferInputs, setMakeOfferInputs] = useState({}); // For Buyers
  const [lotOffers, setLotOffers] = useState({}); // For Farmers viewing real offers
  const [sentOffers, setSentOffers] = useState([]); // For Buyers viewing their sent offers
  const [loadingOffers, setLoadingOffers] = useState(null);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    const fetchData = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        const url = user.role === 'Farmer' 
          ? `${API_URL}/api/lots/my-lots` 
          : `${API_URL}/api/lots`;
        const { data } = await axios.get(url, config);
        setLots(data);

        if (user.role === 'Buyer') {
          const sentOffersRes = await axios.get(`${API_URL}/api/offers/sent`, config);
          setSentOffers(sentOffersRes.data);
        }
      } catch (error) {
        console.error('Error fetching data', error);
      }
    };
    fetchData();
  }, [user, navigate]);

  // Derived Stats
  const totalLots = lots.length;
  const estimatedValue = lots.reduce((acc, lot) => acc + (lot.expectedPrice || 0), 0);
  // (In a real app, we'd fetch total pending offers from a global state/endpoint, but for MVP we use local state if fetched)
  const pendingOffersCount = Object.values(lotOffers).flat().filter(o => o.status === 'Pending').length;

  const handleAnalyze = async (lotId) => {
    const offerPrice = offerInputs[lotId];
    if (!offerPrice) return;
    setAnalyzingId(lotId);
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.post(`${API_URL}/api/recommendations/analyze`, { lotId, offerPrice: Number(offerPrice) }, config);
      setAiResults(prev => ({ ...prev, [lotId]: data }));
    } catch (error) {
      console.error(error);
      alert('Failed to analyze offer');
    }
    setAnalyzingId(null);
  };

  const submitRealOffer = async (lotId) => {
    const offeredPrice = makeOfferInputs[lotId];
    if (!offeredPrice) return;
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.post(`${API_URL}/api/offers`, { lotId, offeredPrice: Number(offeredPrice) }, config);
      
      const sentOffersRes = await axios.get(`${API_URL}/api/offers/sent`, config);
      setSentOffers(sentOffersRes.data);

      alert('Offer submitted successfully! The farmer has been notified.');
      setMakeOfferInputs(prev => ({ ...prev, [lotId]: '' }));
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to submit offer');
    }
  };

  const fetchRealOffers = async (lotId) => {
    if (lotOffers[lotId]) {
      // Toggle off if already loaded
      const updated = {...lotOffers};
      delete updated[lotId];
      setLotOffers(updated);
      return;
    }
    
    setLoadingOffers(lotId);
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.get(`${API_URL}/api/offers/${lotId}`, config);
      setLotOffers(prev => ({ ...prev, [lotId]: data }));
    } catch (error) {
      console.error(error);
      alert('Failed to fetch offers');
    }
    setLoadingOffers(null);
  };

  const handleOfferStatus = async (offerId, lotId, status) => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.put(`${API_URL}/api/offers/${offerId}/status`, { status }, config);
      
      setLotOffers(prev => {
        const updatedOffers = prev[lotId].map(offer => 
          offer._id === offerId ? { ...offer, status } : offer
        );
        return { ...prev, [lotId]: updatedOffers };
      });
      alert(`Offer ${status} successfully!`);
    } catch (error) {
      console.error(error);
      alert('Failed to update offer status');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12 mt-4">
      {/* Welcome Hero Section */}
      <div className="bg-gradient-to-r from-green-700 to-green-600 rounded-2xl p-8 text-white shadow-lg flex justify-between items-center">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Welcome back, {user?.name.split(' ')[0]} 👋</h1>
          <p className="text-green-100 text-lg">Make smarter decisions. Get better prices.</p>
        </div>
        {user?.role === 'Farmer' && (
          <Link to="/create-lot" className="hidden md:flex items-center gap-2 bg-white text-green-700 px-5 py-2.5 rounded-lg font-bold shadow hover:bg-gray-50 transition">
            <Sprout size={20} />
            Post New Crop
          </Link>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="bg-green-100 p-3 rounded-lg text-green-600">
            <Package size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">{user?.role === 'Farmer' ? 'Active Crop Lots' : 'Market Lots'}</p>
            <p className="text-2xl font-bold text-gray-800">{totalLots}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="bg-blue-100 p-3 rounded-lg text-blue-600">
            {user?.role === 'Farmer' ? <Inbox size={24} /> : <Clock size={24} />}
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">
              {user?.role === 'Farmer' ? 'Loaded Pending Offers' : 'Market Availability'}
            </p>
            <p className="text-2xl font-bold text-gray-800">
              {user?.role === 'Farmer' ? pendingOffersCount : 'High'}
            </p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="bg-indigo-100 p-3 rounded-lg text-indigo-600">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Estimated Value</p>
            <p className="text-2xl font-bold text-gray-800">
              {user?.role === 'Farmer' ? `₹${estimatedValue.toLocaleString()}` : 'Trending Up'}
            </p>
          </div>
        </div>
      </div>

      {/* Crop Lots Header */}
      <div className="flex justify-between items-end border-b pb-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            {user?.role === 'Farmer' ? 'Your Inventory' : 'Live Marketplace'}
          </h2>
          <p className="text-gray-500 text-sm mt-1">Browse and manage agricultural lots.</p>
        </div>
      </div>

      {/* Crop Lots Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {lots.length === 0 ? (
          <div className="col-span-full bg-gray-50 rounded-2xl border border-dashed border-gray-300 p-12 text-center">
            <Sprout size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-bold text-gray-700 mb-2">No crops found</h3>
            <p className="text-gray-500 mb-6">You don't have any active crop lots right now.</p>
            {user?.role === 'Farmer' && (
              <Link to="/create-lot" className="bg-green-600 text-white px-6 py-2 rounded-lg font-medium shadow hover:bg-green-700">
                Create First Lot
              </Link>
            )}
          </div>
        ) : (
          lots.map((lot) => (
            <div key={lot._id} className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition duration-200 flex flex-col overflow-hidden">
              {/* Lot Header */}
              <div className="p-5 border-b bg-gray-50 flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="bg-green-100 p-2 rounded-full text-green-700">
                    <Leaf size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-800 leading-tight">{lot.cropName}</h3>
                    <p className="text-xs text-gray-500 font-medium">{lot.quality} Grade</p>
                  </div>
                </div>
                <span className="bg-green-100 text-green-800 text-xs px-2.5 py-1 rounded-full font-semibold border border-green-200">
                  Available
                </span>
              </div>

              {/* Lot Details */}
              <div className="p-5 space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-500 flex items-center gap-1.5"><Package size={16}/> Quantity</span>
                  <span className="font-semibold text-gray-800">{lot.quantity}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-500 flex items-center gap-1.5"><Wallet size={16}/> Expected</span>
                  <span className="font-bold text-green-700 text-base">₹{lot.expectedPrice}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-500 flex items-center gap-1.5"><MapPin size={16}/> Location</span>
                  <span className="font-medium text-gray-800">{lot.location}</span>
                </div>
                
                {/* Logistics Badges */}
                <div className="flex gap-2 pt-2 border-t border-gray-100 mt-2">
                  {lot.transportAvailable && (
                    <span className="flex items-center gap-1 text-[10px] uppercase font-bold tracking-wide bg-blue-50 text-blue-700 px-2 py-1 rounded">
                      <Truck size={12} /> Transport
                    </span>
                  )}
                  {lot.storageAvailable && (
                    <span className="flex items-center gap-1 text-[10px] uppercase font-bold tracking-wide bg-purple-50 text-purple-700 px-2 py-1 rounded">
                      <Warehouse size={12} /> Storage
                    </span>
                  )}
                </div>
              </div>

              {/* Interactive Section */}
              <div className="p-5 pt-0 mt-auto flex flex-col gap-3">
                {user?.role === 'Buyer' ? (
                  <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                    <p className="text-xs text-gray-500 mb-2 font-medium">Seller: {lot.farmerId?.name}</p>
                    <div className="flex gap-2">
                      <input 
                        type="number" 
                        placeholder="Offer ₹..." 
                        className="flex-grow border border-gray-300 px-3 py-1.5 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={makeOfferInputs[lot._id] || ''}
                        onChange={(e) => setMakeOfferInputs(prev => ({ ...prev, [lot._id]: e.target.value }))}
                      />
                      <button 
                        onClick={() => submitRealOffer(lot._id)}
                        className="bg-blue-600 text-white px-4 py-1.5 rounded-md text-sm font-medium hover:bg-blue-700 transition"
                      >
                        Send
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    
                    {/* AI Simulator Accordion */}
                    <div className="border border-indigo-100 rounded-lg overflow-hidden">
                      <div className="bg-indigo-50 px-3 py-2 border-b border-indigo-100">
                        <p className="text-xs font-bold text-indigo-800 flex items-center gap-1.5">
                          <span>🤖</span> AI Simulator
                        </p>
                      </div>
                      <div className="p-3 bg-white">
                        <div className="flex gap-2">
                          <input 
                            type="number" 
                            placeholder="Test price..." 
                            className="flex-grow border border-gray-300 px-2 py-1.5 rounded text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            value={offerInputs[lot._id] || ''}
                            onChange={(e) => setOfferInputs(prev => ({ ...prev, [lot._id]: e.target.value }))}
                          />
                          <button 
                            onClick={() => handleAnalyze(lot._id)}
                            disabled={analyzingId === lot._id}
                            className="bg-indigo-600 text-white px-3 py-1.5 rounded text-xs font-medium hover:bg-indigo-700 disabled:opacity-50 transition"
                          >
                            {analyzingId === lot._id ? '...' : 'Analyze'}
                          </button>
                        </div>
                        {aiResults[lot._id] && (
                          <div className="mt-2 p-2 bg-indigo-50 rounded text-xs border border-indigo-100">
                            <div className="flex justify-between items-center mb-1">
                              <p className="font-bold text-indigo-700">{aiResults[lot._id].decision}</p>
                              {aiResults[lot._id].percentageDifference && (
                                <span className={`px-2 py-0.5 rounded font-bold ${Number(aiResults[lot._id].percentageDifference) >= 0 ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}`}>
                                  {Number(aiResults[lot._id].percentageDifference) > 0 ? '+' : ''}{aiResults[lot._id].percentageDifference}%
                                </span>
                              )}
                            </div>
                            <p className="text-gray-700 italic leading-tight mb-2">"{aiResults[lot._id].aiExplanation}"</p>
                            {aiResults[lot._id].suggestedCounter && (
                              <p className="text-indigo-800 font-semibold bg-indigo-100 p-1.5 rounded inline-block">
                                💡 Suggestion: Counter at ₹{aiResults[lot._id].suggestedCounter}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Real Offers Toggle */}
                    <button 
                      onClick={() => fetchRealOffers(lot._id)}
                      className="w-full bg-gray-50 border border-gray-200 text-gray-700 py-2 rounded-lg text-sm font-semibold hover:bg-gray-100 transition flex items-center justify-center gap-2"
                    >
                      <Inbox size={16} />
                      {loadingOffers === lot._id ? 'Loading...' : lotOffers[lot._id] ? 'Hide Real Offers' : 'View Received Offers'}
                    </button>
                    
                    {/* Real Offers List */}
                    {lotOffers[lot._id] && (
                      <div className="space-y-2 mt-2">
                        {lotOffers[lot._id].length === 0 ? (
                          <p className="text-xs text-gray-500 text-center py-2 bg-gray-50 rounded">No offers received yet.</p>
                        ) : (
                          lotOffers[lot._id].map(offer => (
                            <div key={offer._id} className="bg-white p-3 rounded-lg border border-gray-200 shadow-sm text-sm">
                              <div className="flex justify-between items-center mb-1">
                                <span className="font-bold text-gray-800">{offer.buyerId.name}</span>
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-green-700">₹{offer.offeredPrice}</span>
                                  <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-bold ${offer.status === 'Accepted' ? 'bg-green-100 text-green-800' : offer.status === 'Rejected' ? 'bg-red-100 text-red-800' : offer.status === 'Countered' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'}`}>
                                    {offer.status}
                                  </span>
                                </div>
                              </div>
                              <p className="text-gray-500 text-xs mb-2 flex items-center gap-1">
                                <MapPin size={12}/> {offer.buyerId.location}
                              </p>
                              {offer.status === 'Pending' && (
                                <div className="flex gap-2">
                                  <button onClick={() => handleOfferStatus(offer._id, lot._id, 'Accepted')} className="bg-green-600 text-white px-2 py-1.5 rounded text-xs font-medium hover:bg-green-700 flex-1 flex justify-center items-center gap-1 transition"><CheckCircle size={14}/> Accept</button>
                                  <button onClick={() => handleOfferStatus(offer._id, lot._id, 'Countered')} className="bg-yellow-500 text-white px-2 py-1.5 rounded text-xs font-medium hover:bg-yellow-600 flex-1 transition">Counter</button>
                                  <button onClick={() => handleOfferStatus(offer._id, lot._id, 'Rejected')} className="bg-red-500 text-white px-2 py-1.5 rounded text-xs font-medium hover:bg-red-600 flex-1 transition">Reject</button>
                                </div>
                              )}
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Buyer Sent Offers Section */}
      {user?.role === 'Buyer' && (
        <div className="mt-12">
          <div className="flex justify-between items-end border-b pb-4 mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Your Sent Offers</h2>
              <p className="text-gray-500 text-sm mt-1">Track the status of offers you've made.</p>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            {sentOffers.length === 0 ? (
              <div className="p-8 text-center text-gray-500">You haven't made any offers yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-gray-50 text-gray-600 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Crop</th>
                      <th className="px-6 py-4 font-semibold">Your Offer</th>
                      <th className="px-6 py-4 font-semibold">Status</th>
                      <th className="px-6 py-4 font-semibold">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {sentOffers.map(offer => (
                      <tr key={offer._id} className="hover:bg-gray-50 transition">
                        <td className="px-6 py-4 font-medium text-gray-800 flex flex-col">
                          {offer.lotId?.cropName || 'Deleted Crop'}
                          <span className="text-xs text-gray-500 font-normal">{offer.lotId?.location}</span>
                        </td>
                        <td className="px-6 py-4 font-bold text-green-700">₹{offer.offeredPrice}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${offer.status === 'Accepted' ? 'bg-green-100 text-green-800' : offer.status === 'Rejected' ? 'bg-red-100 text-red-800' : offer.status === 'Countered' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'}`}>
                            {offer.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-500">
                          {new Date(offer.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
