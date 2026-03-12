const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { Server } = require('socket.io');
const http = require('http');

const app = express();

// 1. STRENGTHENED CORS
app.use(cors({
    origin: "https://grid-lock-ev-platform.vercel.app",
    methods: ["GET", "POST"],
    credentials: true
}));
app.use(express.json());

const server = http.createServer(app);

// 2. FIXED SOCKET.IO CONFIG
const io = new Server(server, {
    path: "/socket.io/",
    cors: {
        origin: "https://grid-lock-ev-platform.vercel.app",
        methods: ["GET", "POST"],
        credentials: true
    },
    transports: ['websocket'], // STOPS THE 404 POLLING ERROR
    allowEIO3: true
});

const MONGO_URI = "mongodb+srv://admin:password1234@admin.qv5es5r.mongodb.net/?appName=admin";
mongoose.connect(MONGO_URI).then(() => console.log("✅ DB Connected"));

const Station = mongoose.model('Station', new mongoose.Schema({
    name: String,
    currentPrice: Number,
    location: { lat: Number, lng: Number },
    gridLoad: Number,
    predictedTemp: Number
}));

// 3. SECURE API ROUTES
app.get('/api/stations', async (req, res) => {
    try {
        const stations = await Station.find();
        res.status(200).json(stations);
    } catch (err) {
        res.status(500).json({ error: "Database error" });
    }
});

app.get('/api/auto-locate', (req, res) => {
    res.json({ city: "Dahmi Kalan", location: { lat: 26.9124, lng: 75.7873 } });
});

io.on("connection", (socket) => {
    console.log("User Connected:", socket.id);
    socket.on("sim_update", async (data) => {
        io.emit("live_analytics", data);
    });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => console.log(`🚀 Server on ${PORT}`));