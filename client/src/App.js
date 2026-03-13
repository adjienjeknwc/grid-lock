import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import io from 'socket.io-client';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Zap, MapPin, X, Settings, LogOut, Crosshair, BatteryCharging, CreditCard } from 'lucide-react';

// --- CONFIG ---
const API_URL = "https://grid-lock-api.onrender.com";

const socket = io(API_URL, {
    path: "/socket.io/",
    transports: ['websocket'],
    upgrade: false
});

// --- LEAFLET ICONS ---
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({ iconUrl: icon, shadowUrl: iconShadow, iconAnchor: [12, 41] });
L.Marker.prototype.options.icon = DefaultIcon;

const userIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

function MapUpdater({ center }) {
    const map = useMap();
    useEffect(() => { if (center) map.flyTo(center, 13); }, [center, map]);
    return null;
}

export default function App() {
    const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('gridlock_user')));
    const [authMode, setAuthMode] = useState("login");
    const [authForm, setAuthForm] = useState({ username: '', password: '' });
    const [stations, setStations] = useState([]);
    const [userLocation, setUserLocation] = useState([26.9124, 75.7873]);
    const [userAddress, setUserAddress] = useState("Detecting...");
    const [analytics, setAnalytics] = useState(null);
    const [activeStation, setActiveStation] = useState(null);

    useEffect(() => {
        if (!user) return;

        const loadData = async () => {
            try {
                const res = await fetch(`${API_URL}/api/stations`);
                if (res.ok) {
                    const data = await res.json();
                    setStations(data);
                }
            } catch (err) { console.error("Syncing with cloud..."); }
        };

        loadData();
        socket.on("live_analytics", (data) => setAnalytics(data));
        handleLocateMe();

        return () => { socket.off("live_analytics"); };
    }, [user]);

    const handleAuth = async (e) => {
        if (e) e.preventDefault();
        try {
            const endpoint = authMode === 'login' ? '/api/login' : '/api/signup';
            const res = await fetch(`${API_URL}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(authForm)
            });
            const data = await res.json();
            
            if (res.ok) {
                setUser(data);
                localStorage.setItem('gridlock_user', JSON.stringify(data));
            } else {
                // FALLBACK: If server errors out, allow guest entry for demo
                alert(`Server: ${data.error || "User not found. Logging in as Guest."}`);
                const guest = { username: authForm.username || 'Guest' };
                setUser(guest);
                localStorage.setItem('gridlock_user', JSON.stringify(guest));
            }
        } catch (err) {
            alert("Backend starting up... Please wait 30 seconds or try again.");
        }
    };

    const handleLocateMe = () => {
        setUserAddress("Detecting...");
        // Use a faster timeout to prevent the "Position Unavailable" popup
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setUserLocation([pos.coords.latitude, pos.coords.longitude]);
                setUserAddress("Location Detected ✅");
            },
            async () => {
                try {
                    const res = await fetch(`${API_URL}/api/auto-locate`);
                    const data = await res.json();
                    setUserLocation([data.location.lat, data.location.lng]);
                    setUserAddress(data.city + " (Auto)");
                } catch (e) { setUserAddress("Location Failed"); }
            },
            { timeout: 5000 }
        );
    };

    if (!user) return (
        <div className="h-screen flex items-center justify-center bg-gray-900 p-6">
            <div className="bg-white p-8 rounded-3xl shadow-2xl text-center max-w-sm w-full">
                <div className="flex justify-center mb-4">
                    <div className="p-4 bg-yellow-100 rounded-full text-yellow-600"><Zap size={40} fill="currentColor"/></div>
                </div>
                <h1 className="text-2xl font-black mb-6">Welcome Back!</h1>
                <form onSubmit={handleAuth} className="space-y-4 text-left">
                    <div>
                        <label className="text-[10px] font-bold uppercase text-gray-400">Username</label>
                        <input required className="w-full p-4 bg-gray-50 border rounded-2xl" value={authForm.username} onChange={e => setAuthForm({...authForm, username: e.target.value})} />
                    </div>
                    <div>
                        <label className="text-[10px] font-bold uppercase text-gray-400">Password</label>
                        <input type="password" required className="w-full p-4 bg-gray-50 border rounded-2xl" value={authForm.password} onChange={e => setAuthForm({...authForm, password: e.target.value})} />
                    </div>
                    <button type="submit" className="w-full py-4 bg-black text-white font-bold rounded-2xl shadow-lg active:scale-95 transition-all">Login</button>
                </form>
                <p className="mt-6 text-xs text-gray-400">Don't have an account? <span className="text-black font-bold cursor-pointer" onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}>Sign Up</span></p>
            </div>
        </div>
    );

    return (
        <div className="h-screen w-full flex flex-col md:flex-row bg-gray-100 overflow-hidden font-sans">
            <div className="absolute inset-0 z-0">
                <MapContainer center={userLocation} zoom={13} style={{ height: "100%" }} zoomControl={false}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <MapUpdater center={userLocation} />
                    <Marker position={userLocation} icon={userIcon} />
                    {stations.map(s => (
                        <Marker key={s._id} position={[s.location.lat, s.location.lng]} eventHandlers={{ click: () => setActiveStation(s) }} />
                    ))}
                </MapContainer>
            </div>

            <div className="relative z-10 w-full md:w-96 bg-gray-900 shadow-2xl p-6 h-[45vh] md:h-full mt-auto md:mt-0 flex flex-col rounded-t-[2.5rem] md:rounded-none">
                <div className="p-4 border-b border-gray-800 flex justify-between items-center text-white mb-6">
                    <h1 className="text-xl font-bold flex items-center gap-2 tracking-tighter italic"><Zap className="text-yellow-400" fill="currentColor"/> GRID-LOCK</h1>
                    <LogOut size={20} className="cursor-pointer opacity-50 hover:opacity-100" onClick={() => { setUser(null); localStorage.removeItem('gridlock_user'); }}/>
                </div>
                
                {analytics && (
                    <div className="bg-black p-4 rounded-2xl text-white border-l-4 border-yellow-400 mb-4 animate-pulse">
                        <p className="text-[10px] text-gray-500 font-bold uppercase">Grid Status</p>
                        <div className="flex justify-between items-end mt-1">
                            <p className="text-2xl font-black text-yellow-400">{analytics.gridLoad}% Load</p>
                            <p className="text-sm font-mono opacity-60">{analytics.predictedTemp}°C</p>
                        </div>
                    </div>
                )}

                <div className="bg-blue-600 p-5 rounded-2xl text-white mb-4 shadow-lg">
                    <p className="text-xs font-bold opacity-70 uppercase">Wallet</p>
                    <h2 className="text-3xl font-black">₹1000.00</h2>
                </div>

                <div className="bg-gray-800 p-4 rounded-2xl flex justify-between items-center mb-auto">
                    <div className="flex-1 text-white">
                        <p className="text-[10px] text-gray-400 font-bold uppercase">Position</p>
                        <p className="text-sm font-bold truncate pr-2">{userAddress}</p>
                    </div>
                    <button onClick={handleLocateMe} className="p-3 bg-gray-700 rounded-xl text-white"><Crosshair size={20}/></button>
                </div>
            </div>

            {activeStation && (
                <div className="fixed bottom-6 left-6 right-6 md:left-auto md:right-6 md:bottom-6 md:w-80 bg-white p-6 rounded-3xl shadow-2xl z-[2000] animate-in slide-in-from-bottom-10">
                    <div className="flex justify-between items-start mb-4">
                        <h2 className="text-xl font-black">{activeStation.name}</h2>
                        <button onClick={() => setActiveStation(null)} className="p-1 bg-gray-100 rounded-full"><X size={18}/></button>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-2xl mb-4 border-2 border-dashed text-center">
                        <p className="text-3xl font-black text-gray-900">₹{activeStation.currentPrice}</p>
                    </div>
                    <button className="w-full py-4 bg-green-600 text-white font-bold rounded-2xl shadow-xl active:scale-95 transition-transform">Book Charging</button>
                </div>
            )}
        </div>
    );
}