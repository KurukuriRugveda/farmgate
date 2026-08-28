const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

// Load environment variables
dotenv.config();

// Connect to the database
connectDB();

// Initialize the Express application
const app = express();

const authRoutes = require('./routes/authRoutes');
const lotRoutes = require('./routes/lotRoutes');
const recommendationRoutes = require('./routes/recommendationRoutes');
const offerRoutes = require('./routes/offerRoutes');
const marketRoutes = require('./routes/marketRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

// Middleware
app.use(express.json()); // Allows us to parse JSON in request bodies
app.use(cors()); // Allows our React frontend to communicate with this backend

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/lots', lotRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/offers', offerRoutes);
app.use('/api/market', marketRoutes);
app.use('/api/notifications', notificationRoutes);

// Basic Health Check Route
app.get('/', (req, res) => {
  res.send('FarmGate Intelligence API is running...');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
