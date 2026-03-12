import App from './App';
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App'; // <--- Ensure 'App' is capitalized if your file is App.js
import './index.css';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { Server } = require('socket.io');
const http = require('http');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*", methods: ["GET", "POST"] } });

// --- DATABASE ---
const MONGO_URI = "mongodb+srv://admin:password1234@admin.qv5es5r.mongodb.net/?appName=admin";
mongoose.connect(MONGO_URI).then(() => console.log("✅ MongoDB Connected"));

// --- SCHEMA (Synced with Seed) ---
const StationSchema = new mongoose.Schema({
    name: String,
    basePrice: Number,
    currentPrice: Number,
    location: { lat: Number, lng: Number },
    status: { type: String, default: "Open" }, 
    hostPhone: String,
    address: String,
    isAuctioning: { type: Boolean, default: false },
    gridLoad: { type: Number, default: 0 },      
    predictedTemp: { type: Number, default: 0 }, 
    reviews: [{ user: String, rating: Number, comment: String }],
    bids: [{ user: String, amount: Number, time: { type: Date, default: Date.now } }]
});
const Station = mongoose.model('Station', StationSchema);

// --- API ROUTES ---

// GPS FIX: IP-Based Fallback for Vercel
app.get('/api/auto-locate', (req, res) => {
    const lat = req.headers['x-vercel-ip-latitude'] || 26.9124; 
    const lng = req.headers['x-vercel-ip-longitude'] || 75.7873;
    res.json({
        city: req.headers['x-vercel-ip-city'] || 'Dahmi Kalan',
        location: { lat: parseFloat(lat), lng: parseFloat(lng) }
    });
});

app.get('/api/stations', async (req, res) => {
    const stations = await Station.find();
    res.json(stations);
});

// --- SOCKET LOGIC (The Patent Brain) ---
io.on("connection", (socket) => {
    socket.on("sim_update", async (data) => {
        const { stationId, gridLoad, predictedTemp, status } = data;
        const station = await Station.findById(stationId);
        if (station) {
            station.gridLoad = gridLoad;
            station.predictedTemp = predictedTemp;
            await station.save();
            io.emit("live_analytics", { ...data, stationName: station.name });
        }
    });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => console.log(`SERVER RUNNING ON PORT ${PORT}`));