const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');

const connectDB = async () => {
  try {
    // DYNAMIC DEPLOYMENT: 
    if (process.env.NODE_ENV === 'production') {
      const conn = await mongoose.connect(process.env.MONGO_URI);
      console.log(`✅ Production MongoDB Atlas Connected: ${conn.connection.host}`);
    } 
    // PORTABLE PERSISTENT DATABASE:
    else {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      
      // 1. Create a permanent data folder in our backend directory
      const dbPath = path.join(__dirname, '../data');
      if (!fs.existsSync(dbPath)) {
        fs.mkdirSync(dbPath, { recursive: true });
      }

      // 2. Start the portable MongoDB instance and tell it to save files to our folder
      const mongoServer = await MongoMemoryServer.create({
        instance: {
          dbPath: dbPath,
          storageEngine: 'wiredTiger' // Required for actual file saving
        }
      });
      
      const mongoUri = mongoServer.getUri();
      
      const conn = await mongoose.connect(mongoUri);
      console.log(`✅ Portable MongoDB Connected: ${conn.connection.host}`);
      console.log(`🚀 Data is now permanently saving directly to: backend/data`);
    }
  } catch (error) {
    console.error(`Database Connection Error: ${error.message}`);
    process.exit(1); 
  }
};

module.exports = connectDB;
