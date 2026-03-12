const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { Server } = require('socket.io');
const http = require('http');

const app = express();

// 1. FIXED CORS: Explicitly allowing your Vercel domain
app.use(cors({
    origin: ["https://grid-lock-ev-platform.vercel.app", "http://localhost:3000"],
    credentials: true
}));
app.use(express.json());

const server = http.createServer(app);

// 2. FIXED SOCKET: Added path and forced websocket stability
const io = new Server(server, {
    path: "/socket.io/",
    cors: {
        origin: ["https://grid-lock-ev-platform.vercel.app", "http://localhost:3000"],
        credentials: true
    },
    transports: ['websocket', 'polling']
});

const MONGO_URI = "mongodb+srv://admin:password1234@admin.qv5es5r.mongodb.net/?appName=admin";
mongoose.connect(MONGO_URI).then(() => console.log("✅ DB Connected"));

const Station = mongoose.model('Station', new mongoose.Schema({
    name: String,
    basePrice: Number,
    currentPrice: Number,
    location: { lat: Number, lng: Number },
    gridLoad: { type: Number, default: 0 },
    predictedTemp: { type: Number, default: 0 }
}));

// 3. FIXED ROUTES: Explicit absolute paths
app.get('/api/stations', async (req, res) => {
    try {
        const stations = await Station.find();
        res.json(stations);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/auto-locate', (req, res) => {
    res.json({
        city: "Dahmi Kalan",
        location: { lat: 26.9124, lng: 75.7873 }
    });
});

io.on("connection", (socket) => {
    console.log("Connect:", socket.id);
    socket.on("sim_update", async (data) => {
        const station = await Station.findById(data.stationId);
        if (station) {
            station.gridLoad = data.gridLoad;
            station.predictedTemp = data.predictedTemp;
            await station.save();
            io.emit("live_analytics", data);
        }
    });
});

server.listen(process.env.PORT || 3001, () => console.log("🚀 Server Live"));