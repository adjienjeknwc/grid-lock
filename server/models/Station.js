const mongoose = require('mongoose');

const StationSchema = new mongoose.Schema({
    // --- Registration Details ---
    ownerName: { type: String, required: true },
    address: { type: String, required: true },
    phoneNumber: { type: String, required: true },
    aadharNumber: { type: String, required: true }, // Encrypt in production
    
    // --- Technical Specs ---
    locationName: { type: String, required: true },
    chargerType: { type: String, default: 'Level 2 (Standard)' },
    chargingPorts: { type: Number, default: 1 },
    vehicleType: { 
        type: String, 
        enum: ['2-Wheeler', '4-Wheeler', 'Both'], 
        default: 'Both' 
    },
    
    // --- Pricing & Time ---
    ratePerBatteryPercent: { type: Number, default: 5 },
    maxTimeAllotment: { type: String, default: '2 Hours' },

    // --- Live Analytics (For Jaipur Smart Grid) ---
    currentPrice: { type: Number, default: 15 },
    gridLoad: { type: Number, default: 45 },
    predictedTemp: { type: Number, default: 32 },
    
    // --- Geospatial Data ---
    location: {
        lat: { type: Number, default: 26.9124 },
        lng: { type: Number, default: 75.7873 }
    },

    // --- Meta Data ---
    status: { type: String, default: 'pending' },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Station', StationSchema);