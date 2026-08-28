import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', role: 'Farmer', phone: '', location: ''
  });
  const [error, setError] = useState(null);
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(formData.name, formData.email, formData.password, formData.role, formData.phone, formData.location);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-12 bg-white p-8 border border-gray-200 rounded-lg shadow-sm">
      <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Create an Account</h2>
      {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-gray-700 font-medium mb-1">Name</label>
          <input type="text" name="name" className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" onChange={handleChange} required />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 font-medium mb-1">Email</label>
          <input type="email" name="email" className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" onChange={handleChange} required />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 font-medium mb-1">Password</label>
          <input type="password" name="password" className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" onChange={handleChange} required />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 font-medium mb-1">Role</label>
          <select name="role" className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" onChange={handleChange}>
            <option value="Farmer">Farmer / FPO</option>
            <option value="Buyer">Buyer</option>
          </select>
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 font-medium mb-1">Phone Number</label>
          <input type="text" name="phone" className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" onChange={handleChange} required />
        </div>
        <div className="mb-6">
          <label className="block text-gray-700 font-medium mb-1">Location / Village</label>
          <input type="text" name="location" className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" onChange={handleChange} required />
        </div>
        <button type="submit" className="w-full bg-green-600 text-white py-2 rounded-md font-semibold hover:bg-green-700 transition">
          Register
        </button>
      </form>
    </div>
  );
};

export default Register;
