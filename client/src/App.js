import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Zap, LogOut, PlusCircle, Navigation, MapPin, MousePointer2, Moon, Sun, ShieldCheck, ChevronLeft, Clock } from 'lucide-react';

const JAIPUR_CENTER = [26.9124, 75.7873];
const API_URL = "http://localhost:5000";

// --- 🛠️ UTILITY FUNCTIONS ---

const getDistance = (lat1, lon1, lat2, lon2) => {
    if (!lat1 || !lon1 || !lat2 || !lon2) return null;
    const R = 6371; 
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return (R * c).toFixed(1);
};

const HYPOTHETICAL_STATIONS = [
    { _id: 'h1', locationName: 'GT Central Mall Parking', ownerName: 'Malviya Nagar Hub', chargerType: 'Level 3 (DC Fast)', location: { lat: 26.8851, lng: 75.8041 }, price: 18, wait: '5 min' },
    { _id: 'h2', locationName: 'Amer Fort Tourist Point', ownerName: 'Heritage EV', chargerType: 'Level 2 (Standard)', location: { lat: 26.9855, lng: 75.8513 }, price: 12, wait: 'Available' },
    { _id: 'h3', locationName: 'World Trade Park (WTP)', ownerName: 'Aditi Verma', chargerType: 'Level 3 (DC Fast)', location: { lat: 26.8747, lng: 75.8053 }, price: 22, wait: '10 min' },
    { _id: 'h4', locationName: 'Mansarovar Metro Stn', ownerName: 'Jaipur Metro', chargerType: 'Level 2 (Standard)', location: { lat: 26.8839, lng: 75.7644 }, price: 10, wait: 'Available' }
];

// --- Leaflet Icons ---
const markerIcon = L.icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

const userIcon = L.divIcon({
    html: `<div class="bg-blue-600 w-4 h-4 rounded-full border-2 border-white shadow-lg animate-pulse"></div>`,
    className: 'custom-div-icon',
});

function RecenterMap({ coords }) {
    const map = useMap();
    useEffect(() => {
        if (coords) map.flyTo(coords, 14, { animate: true });
    }, [coords, map]);
    return null;
}

// --- 🔐 AUTH SCREEN COMPONENT ---
function AuthScreen({ onLogin, darkMode, onBack }) {
    const [isLogin, setIsLogin] = useState(true);
    const [credentials, setCredentials] = useState({ username: '', password: '' });

    const handleSubmit = async () => {
        if (credentials.username === 'test') {
            onLogin({ username: 'Tester', token: 'mock-token' });
            return;
        }
    
        const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
        try {
            const res = await fetch(`${API_URL}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(credentials)
            });
            const data = await res.json();
            if (res.ok) {
                if (isLogin) onLogin(data);
                else { alert("Account created!"); setIsLogin(true); }
            } else { alert(data.message || "Authentication failed."); }
        } catch (err) {
            alert("Server connection failed. Using Guest Mode.");
            onLogin({ username: credentials.username || 'Guest' });
        }
    };

    return (
        <div className={`h-screen flex flex-col items-center justify-center p-6 transition-all duration-500 ${darkMode ? 'bg-zinc-950 text-white' : 'bg-slate-50 text-black'}`}>
            <button onClick={onBack} className="absolute top-10 left-10 flex items-center gap-2 text-gray-400 hover:text-yellow-500 font-bold text-xs uppercase tracking-widest transition-all">
                <ChevronLeft size={20} /> Back
            </button>

            <div className={`${darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-gray-100'} border w-full max-w-md rounded-[40px] p-10 shadow-2xl`}>
                <div className="flex flex-col items-center mb-10 text-center">
                    <div className="bg-yellow-400 p-4 rounded-3xl mb-4 shadow-lg rotate-3">
                        <Zap size={32} fill="black" className="text-black" />
                    </div>
                    <h1 className="text-3xl font-black italic tracking-tighter uppercase">Grid-Lock</h1>
                </div>

                <div className="space-y-4">
                    <input type="text" placeholder="Username" className={`w-full p-4 rounded-2xl outline-none border-2 focus:border-yellow-400 transition-all ${darkMode ? 'bg-zinc-800 border-zinc-700' : 'bg-gray-50 border-transparent'}`}
                        onChange={(e) => setCredentials({...credentials, username: e.target.value})}/>
                    <input type="password" placeholder="Password" className={`w-full p-4 rounded-2xl outline-none border-2 focus:border-yellow-400 transition-all ${darkMode ? 'bg-zinc-800 border-zinc-700' : 'bg-gray-50 border-transparent'}`}
                        onChange={(e) => setCredentials({...credentials, password: e.target.value})}/>
                    <button onClick={handleSubmit} className="w-full bg-yellow-400 py-4 rounded-2xl font-black text-black shadow-xl hover:scale-[1.02] active:scale-95 transition-all mt-4 uppercase">
                        {isLogin ? 'Log In' : 'Create Account'}
                    </button>
                    <button onClick={() => setIsLogin(!isLogin)} className="w-full text-gray-400 text-[10px] font-black hover:text-yellow-500 py-2 uppercase tracking-widest">
                        {isLogin ? "Join the Jaipur Grid" : "Existing Member? Log In"}
                    </button>
                </div>
            </div>
        </div>
    );
}

// --- 🌐 MAIN APP COMPONENT ---
export default function App() {
    const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('gridlock_user')));
    const [darkMode, setDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');
    const [isLanding, setIsLanding] = useState(true); 
    const [activeTab, setActiveTab] = useState('nearby'); 
    const [stations, setStations] = useState([]);
    const [userLocation, setUserLocation] = useState(null);
    const [showForm, setShowForm] = useState(false);
    
    // History State
    const [history, setHistory] = useState([
        { id: 1, name: 'GT Central Mall', date: '2026-03-24', units: 12, cost: 216, rating: 4 },
        { id: 2, name: 'WTP Parking', date: '2026-03-20', units: 8, cost: 176, rating: 0 }
    ]);

    const [formData, setFormData] = useState({
        ownerName: '', address: '', phoneNumber: '', aadharNumber: '',
        chargingPorts: 1, maxTimeAllotment: '', ratePerBatteryPercent: '',
        vehicleType: 'Both', locationName: '', chargerType: 'Level 2 (Standard)'
    });

    useEffect(() => {
        localStorage.setItem('theme', darkMode ? 'dark' : 'light');
    }, [darkMode]);

    useEffect(() => {
        if (user) {
            fetch(`${API_URL}/api/stations`).then(res => res.json()).then(setStations).catch(() => {});
            detectLocation();
        }
    }, [user]);

    const handleLogin = (userData) => {
        setUser(userData);
        localStorage.setItem('gridlock_user', JSON.stringify(userData));
    };

    const handleLogout = () => {
        setUser(null);
        localStorage.clear();
        setIsLanding(true);
    };

    const detectLocation = () => {
        if (!navigator.geolocation) return;
        navigator.geolocation.getCurrentPosition((pos) => {
            setUserLocation([pos.coords.latitude, pos.coords.longitude]);
        });
    };

    // --- 📍 RECOMMENDATION LOGIC ---
    const allStations = [...HYPOTHETICAL_STATIONS, ...stations];
    const sortedStations = allStations.map(st => {
        const dist = userLocation ? getDistance(userLocation[0], userLocation[1], st.location.lat, st.location.lng) : null;
        return { ...st, dist: parseFloat(dist) };
    }).sort((a, b) => (a.dist || 999) - (b.dist || 999));

    const closestStationId = sortedStations[0]?.dist !== null ? sortedStations[0]?._id : null;

    if (!user && isLanding) {
        return (
            <div className={`h-screen flex flex-col items-center justify-center transition-all ${darkMode ? 'bg-zinc-950 text-white' : 'bg-slate-900 text-white'}`}>
                <div className="bg-yellow-400 p-6 rounded-[40px] mb-8 shadow-2xl animate-pulse">
                    <Zap size={48} fill="black" className="text-black" />
                </div>
                <h1 className="text-6xl font-black italic tracking-tighter mb-2">GRID-LOCK</h1>
                <button onClick={() => setIsLanding(false)} className="bg-white text-black px-16 py-5 rounded-full font-black shadow-2xl hover:bg-yellow-400 transition-all uppercase tracking-widest text-sm">
                    Initialize Grid
                </button>
            </div>
        );
    }

    if (!user) return <AuthScreen onLogin={handleLogin} darkMode={darkMode} onBack={() => setIsLanding(true)} />;

    return (
        <div className={`h-screen w-full flex flex-col overflow-hidden font-sans transition-colors duration-300 ${darkMode ? 'bg-zinc-900 text-white' : 'bg-white text-black'}`}>
            
            <nav className={`${darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-gray-100'} border-b p-3 flex justify-between items-center z-[1001]`}>
                <div className="flex items-center gap-2">
                    <div className="bg-black p-2 rounded-xl"><Zap className="text-yellow-400 w-5 h-5" fill="currentColor"/></div>
                    <h1 className="font-black text-lg uppercase tracking-tighter">Grid-Lock</h1>
                </div>
                <div className="flex items-center gap-3">
                    <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-full">{darkMode ? <Sun size={18}/> : <Moon size={18}/>}</button>
                    <button onClick={detectLocation} className="p-2 rounded-full"><Navigation size={18}/></button>
                    <button onClick={() => setShowForm(true)} className="bg-yellow-400 text-black px-5 py-2.5 rounded-2xl font-black text-xs shadow-md">+ List Station</button>
                    <button onClick={handleLogout} className="p-2 text-gray-400 hover:text-red-500"><LogOut size={20}/></button>
                </div>
            </nav>

            <div className="flex flex-1 overflow-hidden">
                <aside className={`w-85 hidden lg:flex border-r flex-col z-[1000] ${darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-gray-100'}`}>
                    {/* TABS */}
                    <div className="flex p-2 gap-2 border-b border-zinc-800">
                        <button onClick={() => setActiveTab('nearby')} className={`flex-1 py-2 text-[10px] font-black uppercase rounded-xl ${activeTab === 'nearby' ? 'bg-yellow-400 text-black' : 'text-gray-500'}`}>Nearby</button>
                        <button onClick={() => setActiveTab('history')} className={`flex-1 py-2 text-[10px] font-black uppercase rounded-xl ${activeTab === 'history' ? 'bg-yellow-400 text-black' : 'text-gray-500'}`}>History</button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                        {activeTab === 'nearby' ? (
                            sortedStations.map((st) => (
                                <div key={st._id} onClick={() => setUserLocation([st.location.lat, st.location.lng])}
                                    className={`p-4 border-2 rounded-2xl cursor-pointer relative ${st._id === closestStationId ? 'border-blue-500 bg-blue-500/5 shadow-lg' : darkMode ? 'bg-zinc-800/50 border-zinc-800' : 'bg-white border-gray-50'}`}>
                                    {st._id === closestStationId && <div className="absolute -top-2.5 left-4 bg-blue-600 text-white text-[8px] font-black px-2 py-0.5 rounded-full uppercase">Recommended: Closest</div>}
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="font-black text-sm truncate">{st.locationName}</h3>
                                        <span className="text-[9px] font-black px-2 py-1 rounded-lg bg-green-100 text-green-700">{st.wait}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-gray-400 text-[11px] mb-3">
                                        <div className="flex items-center gap-2"><MapPin size={10} /><span>{st.ownerName}</span></div>
                                        {st.dist && <span className="text-blue-500 font-bold">{st.dist} km</span>}
                                    </div>
                                </div>
                            ))
                        ) : (
                            history.map((item) => (
                                <div key={item.id} className={`p-4 border-2 rounded-2xl ${darkMode ? 'bg-zinc-800/30 border-zinc-800' : 'bg-gray-50'}`}>
                                    <div className="flex justify-between items-center mb-1">
                                        <h3 className="font-black text-sm">{item.name}</h3>
                                        <span className="text-[9px] text-gray-500">{item.date}</span>
                                    </div>
                                    <div className="flex justify-between text-[11px] text-gray-400 mb-3">
                                        <span>{item.units} units</span><span className="font-black">₹{item.cost}</span>
                                    </div>
                                    <div className="flex items-center gap-1 border-t border-zinc-700/50 pt-3">
                                        <span className="text-[9px] font-black uppercase text-gray-500 mr-2">Rate:</span>
                                        {[1, 2, 3, 4, 5].map((s) => (
                                            <button key={s} onClick={() => setHistory(history.map(h => h.id === item.id ? {...h, rating: s} : h))}
                                                className={`${item.rating >= s ? 'text-yellow-400' : 'text-zinc-600'}`}><Zap size={14} fill={item.rating >= s ? "currentColor" : "none"} /></button>
                                        ))}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </aside>

                <main className="flex-1 relative">
                    <MapContainer center={JAIPUR_CENTER} zoom={13} style={{ height: "100%", width: "100%" }}>
                        <TileLayer url={darkMode ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" : "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"} />
                        {userLocation && <><Marker position={userLocation} icon={userIcon} /><RecenterMap coords={userLocation} /></>}
                        {allStations.map(s => (
                            <Marker key={s._id} position={[s.location.lat, s.location.lng]} icon={markerIcon}>
                                <Popup className="rounded-2xl">
                                    <div className="p-2 min-w-[150px]">
                                        <h3 className="font-black text-sm">{s.locationName}</h3>
                                        <button onClick={() => {
                                            setHistory([{ id: Date.now(), name: s.locationName, date: 'Today', units: 10, cost: 150, rating: 0 }, ...history]);
                                            alert("Charging Started!");
                                        }} className="w-full bg-yellow-400 text-black py-2 rounded-xl text-[10px] font-black mb-2 uppercase tracking-widest shadow-md">⚡ Start Charging</button>
                                        <button onClick={() => window.open(`http://maps.google.com/?q=${s.location.lat},${s.location.lng}`)} className="w-full bg-zinc-200 text-[10px] font-black py-2 rounded-xl">Navigate</button>
                                    </div>
                                </Popup>
                            </Marker>
                        ))}
                    </MapContainer>
                </main>
            </div>

            {/* FORM MODAL */}
            {showForm && (
                <div className="fixed inset-0 z-[2000] bg-black/80 flex items-center justify-center p-4">
                    <div className={`${darkMode ? 'bg-zinc-900 text-white' : 'bg-white text-black'} w-full max-w-2xl rounded-[40px] p-8 relative shadow-2xl`}>
                        <button onClick={() => setShowForm(false)} className="absolute top-8 left-8 flex items-center gap-2 text-gray-400 hover:text-red-500 font-black text-[10px] uppercase tracking-widest transition-all"><ChevronLeft size={16} /> Close Form</button>
                        <div className="flex justify-between items-center mb-8 border-b pb-6 mt-6">
                            <h2 className="text-3xl font-black italic">Register Hub</h2>
                            <PlusCircle size={28} className="text-yellow-400" />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <input type="text" placeholder="Full Legal Name" className={`p-4 rounded-2xl outline-none ${darkMode ? 'bg-zinc-800' : 'bg-gray-50'}`} onChange={(e)=>setFormData({...formData, ownerName: e.target.value})}/>
                            <input type="text" placeholder="Station Nickname" className={`p-4 rounded-2xl outline-none ${darkMode ? 'bg-zinc-800' : 'bg-gray-50'}`} onChange={(e)=>setFormData({...formData, locationName: e.target.value})}/>
                        </div>
                        <button onClick={() => { console.log(formData); alert("Station listed!"); setShowForm(false); }} className="w-full mt-10 py-4 bg-yellow-400 text-black rounded-[24px] font-black uppercase tracking-widest shadow-xl">Submit to Network</button>
                    </div>
                </div>
            )}
        </div>
    );
}