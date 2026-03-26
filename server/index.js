const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

// 1. Import the model (Ensure this file exists in /models/Station.js)
const Station = require('./models/Station');

const app = express(); // Initialize app FIRST

// 2. Middleware
app.use(cors()); // Now it works because 'app' is defined
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
    path: "/socket.io/",
    cors: { origin: "*" },
    transports: ['websocket']
});

// 3. Database Connection
// NOTE: Make sure your IP is whitelisted in MongoDB Atlas!
mongoose.connect("mongodb+srv://admin:password1234@admin.qv5es5r.mongodb.net/?appName=admin")
    .then(() => console.log("✅ MongoDB Connected"))
    .catch(err => console.error("❌ MongoDB Connection Error:", err));

// 4. API Routes

// Route: Get All Stations
app.get('/api/stations', async (req, res) => {
    try {
        const data = await Station.find();
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Route: Register New Station
app.post('/api/stations/register', async (req, res) => {
    try {
        const { ownerName, locationName, chargerType } = req.body;
        
        const newStation = new Station({
            ownerName,
            locationName,
            chargerType,
            // Slight offset for Jaipur area
            location: { 
                lat: 26.9124 + (Math.random() - 0.5) * 0.01, 
                lng: 75.7873 + (Math.random() - 0.5) * 0.01 
            }
        });

        await newStation.save();
        console.log("🚀 New Station Saved:", locationName);
        res.status(201).json(newStation);
    } catch (error) {
        console.error("❌ Registration Error:", error);
        res.status(500).json({ error: "Server error during registration" });
    }
});

// Route: Auto-Locate
app.get('/api/auto-locate', (req, res) => {
    res.json({ 
        city: "Dahmi Kalan", 
        location: { lat: 26.9124, lng: 75.7873 } 
    });
});

// 5. Socket.io Logic
io.on("connection", (socket) => {
    console.log("🔌 User Connected:", socket.id);
    socket.on("sim_update", (data) => io.emit("live_analytics", data));
});

// 6. Start Server
// Ensure this matches your frontend API_URL (5000)
const PORT = process.env.PORT || 5000; 
server.listen(PORT, () => console.log(`🚀 Server Live on Port ${PORT}`));