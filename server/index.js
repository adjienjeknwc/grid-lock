const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { Server } = require('socket.io');
const http = require('http');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
    path: "/socket.io/",
    cors: { origin: "*" }
});

const MONGO_URI = "mongodb+srv://admin:password1234@admin.qv5es5r.mongodb.net/?appName=admin";
mongoose.connect(MONGO_URI);

const Station = mongoose.model('Station', new mongoose.Schema({
    name: String,
    currentPrice: Number,
    location: { lat: Number, lng: Number },
    gridLoad: Number,
    predictedTemp: Number
}));

// This matches your screenshot (The Root)
app.get('/', async (req, res) => {
    const stations = await Station.find();
    res.json(stations);
});

// This matches the Frontend call
app.get('/api/stations', async (req, res) => {
    const stations = await Station.find();
    res.json(stations);
});

app.get('/api/auto-locate', (req, res) => {
    res.json({ city: "Dahmi Kalan", location: { lat: 26.9124, lng: 75.7873 } });
});

io.on("connection", (socket) => {
    socket.on("sim_update", async (data) => {
        io.emit("live_analytics", data);
    });
});

server.listen(process.env.PORT || 3001);