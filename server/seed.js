const mongoose = require('mongoose');

// --- 1. DEFINE THE SCHEMA LOCALLY ---
// (This prevents the "Missing Schema" error if your files aren't linked correctly)
const StationSchema = new mongoose.Schema({
    name: String,
    address: String,
    hostPhone: String,
    status: { type: String, default: "Open" }, // "Open", "Busy", "Closed"
    location: { lat: Number, lng: Number },
    basePrice: Number,
    currentPrice: Number,
    isAuctioning: { type: Boolean, default: false },
    // PATENT LOGIC: Adding grid health fields for your Python algorithm to use
    gridLoad: { type: Number, default: 40 }, // % of transformer capacity
    predictedTemp: { type: Number, default: 55 }, // °C
    reviews: { type: Array, default: [] },
    bids: { type: Array, default: [] }
});

const Station = mongoose.models.Station || mongoose.model('Station', StationSchema);

// --- 2. CONNECTION & DATA ---
const MONGO_URI = 'mongodb+srv://admin:password1234@admin.qv5es5r.mongodb.net/?appName=admin'; 

mongoose.connect(MONGO_URI)
.then(async () => {
    console.log("✅ Database Connected! Cleaning old data...");
    
    await Station.deleteMany({});

    const stations = [
      { 
        name: "Connaught Place Fast Charger", 
        address: "Block A, CP, New Delhi",
        hostPhone: "+919810098100",
        status: "Open",
        location: { lat: 28.6315, lng: 77.2167 },
        basePrice: 250, 
        currentPrice: 250, 
        gridLoad: 35, 
        predictedTemp: 50
      },
      { 
        name: "Indiranagar Home Spot", 
        address: "100ft Road, Bangalore",
        hostPhone: "+919980199801",
        status: "Open",
        location: { lat: 12.9716, lng: 77.5946 },
        basePrice: 150, 
        currentPrice: 150,
        gridLoad: 45, 
        predictedTemp: 58
      },
      { 
        name: "Bandra Kurla Complex Hub", 
        address: "BKC, Mumbai",
        hostPhone: "+919123456789",
        status: "Busy", 
        location: { lat: 19.0760, lng: 72.8777 },
        basePrice: 400, 
        currentPrice: 450, 
        isAuctioning: true,
        gridLoad: 88, // HIGH LOAD - Your algorithm should trigger here
        predictedTemp: 82  // DANGER ZONE
      },
      { 
        name: "Hitech City EV Point", 
        address: "Cyber Towers, Hyderabad",
        hostPhone: "+919000011222",
        status: "Closed",
        location: { lat: 17.4435, lng: 78.3772 },
        basePrice: 300, 
        currentPrice: 300,
        gridLoad: 0, 
        predictedTemp: 35
      },
      { 
        name: "Marina Beach Charger", 
        address: "Kamarajar Salai, Chennai",
        hostPhone: "+919444455555",
        status: "Open",
        location: { lat: 13.0475, lng: 80.2824 },
        basePrice: 200, 
        currentPrice: 200,
        gridLoad: 50, 
        predictedTemp: 62
      }
    ];

    await Station.insertMany(stations);
    console.log(`✅ ${stations.length} Stations injected with Grid Health metrics!`);
    process.exit();
})
.catch(err => { 
    console.error("❌ Seeding Error:", err.message); 
    process.exit(1);
});