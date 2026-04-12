const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');

const app = express();
app.use(cors());
app.use(express.json({ limit: '15mb' })); 




// --- 🌟 User Schema ---
const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    trustScore: { type: Number, default: 5.0 },
    totalRatings: { type: Number, default: 0 },
    isRestricted: { type: Boolean, default: false },
    timestamp: { type: Date, default: Date.now }
});
const User = mongoose.model('User', UserSchema);

// --- 🔋 Station Schema (Fixed Syntax Errors) ---
const StationSchema = new mongoose.Schema({
    hostId: { type: String, required: true }, 
    ownerName: { type: String, required: true },
    locationName: { type: String, required: true },
    aadharNumber: { type: String, required: true, select: false }, 
    liveSelfie: { type: String, required: true }, 
    verifiedStatus: { type: String, enum: ['Pending', 'Verified', 'Flagged'], default: 'Pending' },
    chargerCompatibility: { type: String, enum: ['Car', 'Two-Wheeler (Activa)', 'Universal'], default: 'Universal' },
    uniqueAppId: { type: String, unique: true }, 
    monthlyEarnings: { type: Number, default: 0 },
    
    // --- ⚡ Station Tech Specs ---
    totalPorts: { type: Number, required: true },
    workingPorts: { type: Number, default: 1 },
    availablePorts: { type: Number, required: true },
    chargerType: { type: String, enum: ['Level 1 (Slow)', 'Level 2 (Standard)', 'DC Fast'], default: 'Level 2 (Standard)' },
    powerOutput: { type: String, default: '7.4 kW' }, 
    ratePerBatteryPercent: { type: Number, required: true },
    availabilityHours: { type: String, default: '24/7' },

    // --- 🟢 IoT Hardware Monitoring ---
    status: { 
        type: String, 
        enum: ['Online', 'Offline', 'Faulted', 'Occupied', 'Emergency_Stop'], 
        default: 'Online' 
    },
    lastHeartbeat: { type: Date, default: Date.now },
    pingInterval: { type: Number, default: 30000 }, 

    // --- 📍 Location Intelligence ---
    location: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true },
        streetAddress: String,
        pincode: String
    },
    timestamp: { type: Date, default: Date.now }
}); // ✅ Corrected Bracket Placement

const Station = mongoose.model('Station', StationSchema);

// --- ⏳ Session Schema ---
const SessionSchema = new mongoose.Schema({
    userId: String,
    stationId: String,
    scheduledEndTime: Date,
    actualEndTime: Date,
    penaltyFee: { type: Number, default: 0 },
    status: { type: String, enum: ['Active', 'Completed', 'Overtime'], default: 'Active' }
});
const Session = mongoose.model('Session', SessionSchema);

// --- 🏦 Transaction Schema ---
const TransactionSchema = new mongoose.Schema({
    userId: String,
    baseAmount: Number,
    gstAmount: Number, 
    platformFee: Number,
    invoiceId: { type: String, unique: true },
    stationName: String,
    totalAmount: Number,
    paymentMethod: String,
    batteryBefore: Number,
    batteryAfter: Number,
    timestamp: { type: Date, default: Date.now }
});
const Transaction = mongoose.model('Transaction', TransactionSchema);

// --- 🛰️ Routes & IoT Handlers ---

app.post('/api/stations/:id/heartbeat', async (req, res) => {
    try {
        const { status } = req.body;
        const updated = await Station.findByIdAndUpdate(
            req.params.id, 
            { lastHeartbeat: new Date(), status: status || 'Online' },
            { new: true }
        );
        res.status(200).json({ message: "Heartbeat Received", currentStatus: updated.status });
    } catch (err) {
        res.status(500).json({ error: "IoT Hardware Link Error" });
    }
});

app.post('/api/stations/onboard', async (req, res) => {
    try {
        const newHub = new Station({
            ...req.body,
            availablePorts: req.body.totalPorts,
            uniqueAppId: `GL-HUB-${Math.floor(Math.random() * 9000) + 1000}`
        });
        const savedHub = await newHub.save();
        res.status(201).json({ success: true, hubId: savedHub._id });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.post('/api/users/:id/rate', async (req, res) => {
    try {
        const { rating } = req.body;
        const user = await User.findById(req.params.id);
        const newTotalRatings = user.totalRatings + 1;
        const newScore = ((user.trustScore * user.totalRatings) + rating) / newTotalRatings;
        
        user.trustScore = newScore.toFixed(1);
        user.totalRatings = newTotalRatings;
        if (user.trustScore < 3.0) user.isRestricted = true;

        await user.save();
        res.json({ message: "Rating Synced", newScore: user.trustScore });
    } catch (err) {
        res.status(500).json({ error: "Rating update failed" });
    }
});

app.get('/api/stations', async (req, res) => {
    try {
        const data = await Station.find();
        res.json(data);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/transactions/pay', async (req, res) => {
    try {
        const tx = new Transaction(req.body);
        await tx.save();
        res.status(201).json({ success: true });
    } catch (error) { res.status(500).json({ error: "Payment Failed" }); }
});

// --- 🌍 Server Activation ---
mongoose.connect("mongodb+srv://admin:password1234@admin.qv5es5r.mongodb.net/?appName=admin")
    .then(() => console.log("✅ Grid-Lock Ecosystem Connected"))
    .catch(err => console.error("❌ Connection Error:", err.message));

http.createServer(app).listen(5000, () => console.log(`🚀 Master Server Live on Port 5000`));