import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import io from 'socket.io-client';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { 
  Zap, Wallet, MapPin, PlusCircle, X, History, FileText, CheckCircle, 
  CreditCard, Star, BatteryCharging, TrendingUp, Clock, ArrowUpRight, 
  ArrowDownLeft, Plus, LogOut, Phone, MessageSquare, Send, User, Car, 
  Bike, Map as MapIcon, Settings, Navigation, Crosshair, Menu, ChevronUp, ChevronDown, 
  Smartphone, AlertCircle, PhoneCall, Key, ThumbsUp, Home, Search, QrCode
} from 'lucide-react';

// --- ICONS SETUP ---
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import logo from './logo.png'; 

let DefaultIcon = L.icon({ iconUrl: icon, shadowUrl: iconShadow, iconAnchor: [12, 41] });
L.Marker.prototype.options.icon = DefaultIcon;

const redIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const userIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// --- GLOBAL CONFIG ---
const API_URL = "https://grid-lock-api.onrender.com";
const socket = io.connect(API_URL);

// --- HELPER: MOVE MAP ---
function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => { if (center) map.flyTo(center, 13); }, [center, map]);
  return null;
}

function App() {
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem('gridlock_user')); } catch (e) { return null; } });
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({ username: '', password: '' });
  
  // App Data
  const [stations, setStations] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [balance, setBalance] = useState(0);
  const [activeStation, setActiveStation] = useState(null);
  const [currentView, setCurrentView] = useState("home"); 
  const [userLocation, setUserLocation] = useState(null); 
  const [userAddress, setUserAddress] = useState("Tap GPS to detect");
  const [nearestStations, setNearestStations] = useState([]); 
  
  // Patent Logic: Analytics State for Python Simulation
  const [analytics, setAnalytics] = useState(null);

  // Modals & UI State
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showPaymentGateway, setShowPaymentGateway] = useState(false);
  const [showAddFundsModal, setShowAddFundsModal] = useState(false);
  const [showChatModal, setShowChatModal] = useState(false);
  const [showHostModal, setShowHostModal] = useState(false);
  const [showChargingScreen, setShowChargingScreen] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Forms
  const [paymentMethod, setPaymentMethod] = useState("card"); 
  const [vehicleType, setVehicleType] = useState("Car");
  const [processing, setProcessing] = useState(false);
  const [chargingProgress, setChargingProgress] = useState(0);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
  const [lastBookedStation, setLastBookedStation] = useState(null);
  const [formData, setFormData] = useState({ name: '', price: '', address: '', phone: '', hostName: '', adharId: '', timings: '' });
  const [addAmount, setAddAmount] = useState(500);
  const [chatMessage, setChatMessage] = useState("");
  const [newPasswordForm, setNewPasswordForm] = useState("");

  // Initial Data Fetch & Socket Listeners
  useEffect(() => {
    if (user) {
        localStorage.setItem('gridlock_user', JSON.stringify(user));
        
        fetch(`${API_URL}/api/stations`).then(res => res.json()).then(setStations);
        fetch(`${API_URL}/api/bookings`).then(res => res.json()).then(setBookings);
        fetch(`${API_URL}/api/wallet/${user.username}`).then(res => res.json()).then(data => setBalance(data.balance));
        fetch(`${API_URL}/api/transactions/${user.username}`).then(res => res.json()).then(setTransactions);
        
        socket.on("price_update", (updated) => setStations(prev => prev.map(s => s._id === updated._id ? updated : s)));
        socket.on("global_update", (newStation) => setStations(prev => [...prev, newStation]));
        
        socket.on("live_analytics", (data) => {
            console.log("🔥 PATENT DATA RECEIVED:", data);
            setAnalytics(data);
        });
    } else { 
        localStorage.removeItem('gridlock_user'); 
    }
  }, [user]);

  // --- LOGIC HELPERS ---

  const handleLocateMe = () => {
    if (!navigator.geolocation) { alert("Geolocation not supported."); return; }
    
    setUserAddress("Detecting...");
    const options = { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 };

    navigator.geolocation.getCurrentPosition(
        (position) => {
            const { latitude, longitude } = position.coords;
            setUserLocation({ lat: latitude, lng: longitude });
            setUserAddress("Location Detected ✅");
            
            const withDist = stations.map(s => ({ 
                ...s, 
                distance: getDistance(latitude, longitude, s.location.lat, s.location.lng) 
            }));
            setNearestStations(withDist.sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance)).slice(0, 3));
            setMobileMenuOpen(true);
        }, 
        async (error) => {
            console.warn("GPS Failed, triggering Fallback...");
            try {
                const res = await fetch(`${API_URL}/api/auto-locate`);
                const data = await res.json();
                setUserLocation(data.location);
                setUserAddress(`${data.city} (Auto-Detected)`);
                setMobileMenuOpen(true);
            } catch (fallbackErr) {
                setUserAddress("Location Unavailable");
                alert("Please enable GPS in settings.");
            }
        }, 
        options
    );
  };

  const getDistance = (lat1, lon1, lat2, lon2) => {
      const R = 6371; 
      const dLat = (lat2 - lat1) * Math.PI / 180;
      const dLon = (lon2 - lon1) * Math.PI / 180;
      const a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon/2) * Math.sin(dLon/2); 
      return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))).toFixed(1);
  };

  const getUserStats = () => {
      if (!user) return { totalTrips: 0, totalSpent: 0, carTrips: 0, bikeTrips: 0 };
      const myBookings = bookings.filter(b => b.username === user.username);
      return { 
          totalTrips: myBookings.length, 
          totalSpent: myBookings.reduce((acc, b) => acc + b.pricePaid, 0),
          carTrips: myBookings.filter(b => b.vehicleType === "Car").length,
          bikeTrips: myBookings.filter(b => b.vehicleType === "Bike").length
      };
  };

  const getStatusColor = (status) => {
      if(status === 'Closed') return 'bg-red-100 text-red-600';
      if(status === 'Busy') return 'bg-orange-100 text-orange-600';
      return 'bg-green-100 text-green-600';
  };

  // Auth, Payments, and Station Actions
  const handleAuth = async (e) => {
    e.preventDefault();
    try {
        const res = await fetch(`${API_URL}${authMode === 'login' ? '/api/login' : '/api/signup'}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(authForm) });
        const data = await res.json();
        if (res.ok) setUser(data); else alert(data.error);
    } catch (e) { alert("Server Error"); }
  };

  const handleLogout = () => { setUser(null); localStorage.removeItem('gridlock_user'); };

  const processPayment = async () => {
    setProcessing(true);
    setTimeout(async () => {
        const res = await fetch(`${API_URL}/api/bookings`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ stationName: activeStation.name, price: activeStation.currentPrice, username: user.username, vehicleType })
        });
        if (res.ok) {
            const newBooking = await res.json();
            setBookings([newBooking, ...bookings]);
            setBalance(prev => prev - activeStation.currentPrice);
            setProcessing(false); setShowPaymentGateway(false); setLastBookedStation(activeStation); setActiveStation(null); startChargingSimulation(); 
        } else { alert("Payment Failed!"); setProcessing(false); }
    }, 1500);
  };

  const startChargingSimulation = () => {
    setShowChargingScreen(true); setChargingProgress(0);
    let p = 0;
    const int = setInterval(() => { p += 5; setChargingProgress(p); if (p >= 100) { clearInterval(int); setTimeout(() => { setShowChargingScreen(false); setShowReviewModal(true); }, 1000); } }, 150);
  };

  const handleAddStation = async (e) => {
    e.preventDefault();
    const newStation = { ...formData, basePrice: Number(formData.price), location: userLocation || { lat: 26.9124, lng: 75.7873 } };
    await fetch(`${API_URL}/api/stations`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newStation) });
    setShowHostModal(false); alert("Station Deployed!");
  };

  if (!user) {
      return (
          <div className="h-screen w-full flex justify-center items-center bg-gray-900 p-4">
              <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 text-center">
                  <div className="flex justify-center mb-6"><img src={logo} alt="Logo" className="h-24" /></div>
                  <h2 className="text-2xl font-black mb-6">{authMode === 'login' ? 'Welcome Back!' : 'Create Account'}</h2>
                  <form onSubmit={handleAuth} className="space-y-4 text-left">
                      <input required className="w-full p-3 border-2 rounded-xl" placeholder="Username" value={authForm.username} onChange={e => setAuthForm({...authForm, username: e.target.value})} />
                      <input type="password" required className="w-full p-3 border-2 rounded-xl" placeholder="Password" value={authForm.password} onChange={e => setAuthForm({...authForm, password: e.target.value})} />
                      <button type="submit" className="w-full py-4 bg-black text-white font-bold rounded-xl">{authMode === 'login' ? 'Login' : 'Sign Up'}</button>
                  </form>
                  <button onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')} className="mt-6 text-sm text-gray-500 font-bold underline">
                      {authMode === 'login' ? "New here? Sign Up" : "Have an account? Login"}
                  </button>
              </div>
          </div>
      );
  }

  const stats = getUserStats();

  return (
    <div className="h-screen w-full flex flex-col md:flex-row overflow-hidden bg-gray-100">
      
      {/* MAP BACKGROUND */}
      <div className="absolute inset-0 md:relative md:flex-1 z-0">
        <MapContainer center={[26.9124, 75.7873]} zoom={5} style={{ height: "100%", width: "100%" }} zoomControl={false}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='© OpenStreetMap' />
          <MapUpdater center={userLocation} />
          {userLocation && <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon} />}
          {stations.map((s) => (
            <Marker key={s._id} position={[s.location.lat, s.location.lng]} icon={s.isAuctioning ? redIcon : DefaultIcon} eventHandlers={{ click: () => setActiveStation(s) }} />
          ))}
        </MapContainer>
      </div>

      {/* SIDEBAR DASHBOARD */}
      <div className={`absolute bottom-0 left-0 right-0 md:relative md:w-[400px] bg-white md:bg-gray-900 z-[2000] flex flex-col transition-all duration-300 ${mobileMenuOpen ? 'h-[80vh]' : 'h-[40vh]'} md:h-full shadow-2xl rounded-t-3xl md:rounded-none`}>
        <div className="p-4 border-b flex justify-between items-center md:text-white">
            <h1 className="text-xl font-bold flex items-center gap-2"><Zap className="text-yellow-400"/> Grid-Lock</h1>
            <div className="flex gap-4"><Settings size={20}/><LogOut size={20} onClick={handleLogout}/></div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* LIVE ANALYTICS WIDGET */}
            {analytics && (
                <div className="p-4 bg-black rounded-2xl text-white border-l-4 border-yellow-400 animate-in fade-in">
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Live Grid Status</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${analytics.status === 'CRITICAL' ? 'bg-red-600' : 'bg-green-600'}`}>{analytics.status}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><p className="text-[10px] text-gray-500 uppercase">Load</p><p className="text-xl font-bold">{analytics.gridLoad}%</p></div>
                        <div><p className="text-[10px] text-gray-500 uppercase">Temp</p><p className="text-xl font-bold">{analytics.predictedTemp}°C</p></div>
                    </div>
                </div>
            )}

            <div className="bg-blue-600 p-5 rounded-2xl text-white shadow-lg">
                <p className="text-xs opacity-70">Wallet Balance</p>
                <h2 className="text-3xl font-black">₹{balance.toFixed(2)}</h2>
                <button onClick={()=>setShowAddFundsModal(true)} className="mt-4 bg-white/20 px-4 py-2 rounded-lg text-xs font-bold">Add Funds</button>
            </div>

            <div className="bg-white md:bg-gray-800 p-4 rounded-xl border flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <MapPin className="text-blue-500" />
                    <div><p className="text-[10px] font-bold text-gray-400 uppercase">My Location</p><p className="text-sm font-bold truncate w-40 md:text-white">{userAddress}</p></div>
                </div>
                <button onClick={handleLocateMe} className="p-2 bg-gray-100 md:bg-gray-700 rounded-full"><Crosshair size={20}/></button>
            </div>

            <div className="grid grid-cols-2 gap-3">
                <button onClick={()=>setCurrentView('nearest')} className="p-4 bg-white md:bg-gray-800 border rounded-xl font-bold text-sm md:text-white flex items-center gap-2"><Navigation size={18} className="text-green-500"/> Nearest</button>
                <button onClick={()=>setShowHostModal(true)} className="p-4 bg-yellow-400 border rounded-xl font-bold text-sm text-black flex items-center gap-2"><Plus size={18}/> Host Now</button>
            </div>
        </div>
      </div>

      {/* ACTIVE STATION MODAL */}
      {activeStation && (
          <div className="fixed bottom-0 left-0 right-0 bg-white p-6 rounded-t-3xl shadow-2xl z-[3000] animate-in slide-in-from-bottom-10 md:w-96 md:left-auto md:right-6 md:bottom-6 md:rounded-2xl">
              <div className="flex justify-between items-start mb-4">
                  <div><h2 className="text-2xl font-black">{activeStation.name}</h2><p className="text-gray-500 text-sm">{activeStation.address}</p></div>
                  <button onClick={()=>setActiveStation(null)} className="p-2 bg-gray-100 rounded-full"><X/></button>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl mb-6 text-center border-2 border-dashed">
                  <p className="text-xs font-bold text-gray-400 uppercase">Price per Session</p>
                  <p className="text-4xl font-black">₹{activeStation.currentPrice}</p>
              </div>
              <button onClick={()=>setShowPaymentGateway(true)} className="w-full py-4 bg-black text-white font-bold rounded-2xl text-lg shadow-lg">Confirm Booking</button>
          </div>
      )}

      {/* MODALS (Simplified) */}
      {showPaymentGateway && (
          <div className="fixed inset-0 bg-black/60 z-[4000] flex justify-center items-center p-4">
              <div className="bg-white w-full max-w-sm rounded-3xl p-6 text-center">
                  <CreditCard size={48} className="mx-auto mb-4 text-blue-600"/>
                  <h2 className="text-xl font-bold mb-4">Confirm Payment of ₹{activeStation.currentPrice}</h2>
                  <button onClick={processPayment} className="w-full py-4 bg-green-600 text-white font-bold rounded-2xl mb-2">{processing ? "Processing..." : "Pay with Wallet"}</button>
                  <button onClick={()=>setShowPaymentGateway(false)} className="text-gray-500 text-sm">Cancel</button>
              </div>
          </div>
      )}

      {showChargingScreen && (
          <div className="fixed inset-0 bg-black z-[5000] flex flex-col justify-center items-center text-white">
              <BatteryCharging size={80} className="text-yellow-400 animate-pulse mb-4"/>
              <h2 className="text-3xl font-black tracking-tighter">{chargingProgress}%</h2>
              <p className="text-gray-500 font-bold uppercase tracking-widest text-xs mt-2">Shaping Grid Load...</p>
          </div>
      )}

    </div>
  );
}

// CRITICAL: Fixing the Vercel "Attempted import error"
export default App;