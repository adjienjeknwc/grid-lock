const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { Server } = require('socket.io');
const http = require('http');

const app = express();

// UPDATED CORS FOR VERCEL
app.use(cors({
    origin: ["https://grid-lock-ev-platform.vercel.app", "http://localhost:3000"],
    methods: ["GET", "POST"],
    credentials: true
}));

app.use(express.json());

const server = http.createServer(app);

// FIXED SOCKET CONFIGURATION
const io = new Server(server, { 
    cors: { 
        origin: ["https://grid-lock-ev-platform.vercel.app", "http://localhost:3000"], 
        methods: ["GET", "POST"],
        credentials: true
    },
    transports: ['websocket', 'polling']
});

// --- DATABASE ---
const MONGO_URI = "mongodb+srv://admin:password1234@admin.qv5es5r.mongodb.net/?appName=admin";
mongoose.connect(MONGO_URI).then(() => console.log("✅ MongoDB Connected"));

// --- SCHEMA ---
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

// --- SOCKET LOGIC ---
io.on("connection", (socket) => {
    console.log("New Socket Connection:", socket.id);

    socket.on("sim_update", async (data) => {
        const { stationId, gridLoad, predictedTemp } = data;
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