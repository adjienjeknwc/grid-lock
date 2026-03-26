const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
    path: "/socket.io/",
    cors: { origin: "*" },
    transports: ['websocket']
});

mongoose.connect("mongodb+srv://admin:password1234@admin.qv5es5r.mongodb.net/?appName=admin");

const Station = mongoose.model('Station', new mongoose.Schema({
    name: String, currentPrice: Number, location: { lat: Number, lng: Number },
    gridLoad: Number, predictedTemp: Number
}));

// API: Instantly returns location based on IP or Default
app.get('/api/auto-locate', (req, res) => {
    res.json({ 
        city: "Dahmi Kalan", 
        location: { lat: 26.9124, lng: 75.7873 } 
    });
});


// Add this near your other API routes
app.post('/api/stations/register', async (req, res) => {
    try {
      const { ownerName, locationName, chargerType } = req.body;
      // For now, we log it. Later, you can save it to your 'Station' model.
      console.log("New Station Registration:", { ownerName, locationName, chargerType });
      res.status(201).json({ message: "Registration successful" });
    } catch (error) {
      res.status(500).json({ error: "Server error during registration" });
    }
  });
app.get('/api/stations', async (req, res) => {
    const data = await Station.find();
    res.json(data);
});

io.on("connection", (socket) => {
    socket.on("sim_update", (data) => io.emit("live_analytics", data));
});

server.listen(process.env.PORT || 3001, () => console.log("🚀 Server Live"));