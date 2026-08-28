import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import axios from 'axios';

const CreateLot = () => {
  const [formData, setFormData] = useState({
    cropName: '', quantity: '', quality: '', expectedPrice: '', location: '',
    storageAvailable: false, transportAvailable: false, harvestDate: ''
  });
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.post(`${API_URL}/api/lots`, formData, config);
      navigate('/'); 
    } catch (error) {
      console.error(error);
      alert('Failed to create lot. Check console.');
    }
  };

  if (!user || user.role !== 'Farmer') {
    return <div className="p-8 text-center text-red-600 font-bold">Access Denied: Only Farmers can create crop lots.</div>;
  }

  return (
    <div className="max-w-xl mx-auto bg-white p-8 border border-gray-200 rounded-2xl shadow-sm mt-4">
      <h2 className="text-2xl font-bold mb-6 text-gray-800 border-b pb-4">Add New Crop Lot</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-700 text-sm font-semibold mb-1">Crop Name</label>
            <input type="text" name="cropName" placeholder="e.g. Wheat, Apples" className="w-full border border-gray-300 px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500" onChange={handleChange} required />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-semibold mb-1">Quality/Grade</label>
            <input type="text" name="quality" placeholder="e.g. Grade A" className="w-full border border-gray-300 px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500" onChange={handleChange} required />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-700 text-sm font-semibold mb-1">Quantity (Unit)</label>
            <input type="number" name="quantity" placeholder="e.g. 500" className="w-full border border-gray-300 px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500" onChange={handleChange} required />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-semibold mb-1">Expected Price (₹ per unit)</label>
            <input type="number" name="expectedPrice" placeholder="e.g. 2500" className="w-full border border-gray-300 px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500" onChange={handleChange} required />
          </div>
        </div>

        <div>
          <label className="block text-gray-700 text-sm font-semibold mb-1">Location</label>
          <input type="text" name="location" placeholder="Your farm's village/district" className="w-full border border-gray-300 px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500" onChange={handleChange} required />
        </div>

        <div className="border-t pt-4 mt-4">
          <h3 className="font-bold text-gray-800 mb-3">Logistics & Storage</h3>
          
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-semibold mb-1">Harvest Date</label>
            <input type="date" name="harvestDate" className="w-full md:w-1/2 border border-gray-300 px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500" onChange={handleChange} />
          </div>

          <div className="flex flex-col gap-3 bg-gray-50 p-4 rounded-lg border border-gray-200">
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" name="transportAvailable" onChange={handleChange} className="w-5 h-5 text-green-600 rounded focus:ring-green-500" />
              <div>
                <span className="block font-semibold text-gray-800 text-sm">Transport Available</span>
                <span className="text-xs text-gray-500">I can arrange delivery to the buyer.</span>
              </div>
            </label>
            
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" name="storageAvailable" onChange={handleChange} className="w-5 h-5 text-green-600 rounded focus:ring-green-500" />
              <div>
                <span className="block font-semibold text-gray-800 text-sm">Storage Available</span>
                <span className="text-xs text-gray-500">I have warehouse storage to hold the crop.</span>
              </div>
            </label>
          </div>
        </div>

        <button type="submit" className="w-full bg-green-600 text-white py-3 mt-4 rounded-lg font-bold hover:bg-green-700 shadow transition">
          List Crop on Marketplace
        </button>
      </form>
    </div>
  );
};

export default CreateLot;
