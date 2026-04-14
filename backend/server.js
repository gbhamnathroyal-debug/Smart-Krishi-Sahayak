require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const Report = require('./models/Report');
const aiService = require('./services/aiService');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
// Serve uploaded images statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// Multer setup for image uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname)); // Appending extension
  }
});
const upload = multer({ storage: storage });

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => {
    console.error('DB Failed', err);
    process.exit(1);
  });

// Routes
// Serve frontend static files
app.use(express.static(path.join(__dirname, '../frontend')));

// 1. Upload API
app.post('/api/upload', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image uploaded' });
    }
    
    const userId = req.body.userId;
    const cropType = req.body.cropType;
    
    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }
    
    if (!cropType) {
      return res.status(400).json({ error: 'Crop Type is required' });
    }

    // Simulate AI disease prediction based on crop category
    const prediction = aiService.predictDisease(cropType);
    
    // Save to database
    let isDbSaved = false;
    let responsePayload = {};
    
    try {
      const newReport = new Report({
        userId,
        imageUrl: `/uploads/${req.file.filename}`,
        diseaseName: prediction.diseaseName,
        causes: prediction.causes,
        fertilizers: prediction.fertilizers,
        prevention: prediction.prevention
      });
      const savedReport = await newReport.save();
      isDbSaved = true;
      // Convert to plain object and add flag
      responsePayload = { ...savedReport.toObject(), isDbSaved };
    } catch (dbError) {
      console.warn('Warning: Failed to save to database losslessly -', dbError.message);
      responsePayload = {
        ...prediction,
        imageUrl: `/uploads/${req.file.filename}`,
        _id: 'temp_id_' + Date.now(),
        isDbSaved: false
      };
    }

    res.status(201).json(responsePayload);
  } catch (error) {
    console.error('Error during upload and prediction:', error);
    res.status(500).json({ error: 'Internal server error processing the upload' });
  }
});

// 2. Get User Reports (Dashboard History)
app.get('/api/reports/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const reports = await Report.find({ userId }).sort({ createdAt: -1 });
    res.json(reports);
  } catch (error) {
    console.error('Error fetching reports:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
