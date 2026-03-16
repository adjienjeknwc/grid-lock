import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import io from 'socket.io-client';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Zap, LogOut, MapPin, Navigation } from 'lucide-react';

// Hardcoded Jaipur Coordinates
const JAIPUR_CENTER = [26.9124, 75.7873];
const API_URL = "https://grid-lock-api.onrender.com";

// WebSocket Only to prevent Polling errors
const socket = io(API_URL, {
    path: "/socket.io/",
    transports: ['websocket'],
    upgrade: false
});

// Fix Marker Icons for Production Build
const defaultIcon = L.icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

export default function App() {
    const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('gridlock_user')));
    const [stations, setStations] = useState([]);
    const [analytics, setAnalytics] = useState(null);

    useEffect(() => {
        if (!user) return;

        // Fetch stations from backend
        fetch(`${API_URL}/api/stations`)
            .then(res => res.json())
            .then(data => setStations(data))
            .catch(() => console.warn("Backend sleeping..."));

        // Listen for live updates
        socket.on("live_analytics", (data) => setAnalytics(data));
        
        return () => { socket.off("live_analytics"); };
    }, [user]);

    if (!user) return (
        <div className="h-screen flex items-center justify-center bg-gray-900">
            <div className="text-center bg-white p-10 rounded-3xl shadow-2xl">
                <Zap size={50} className="mx-auto text-yellow-500 mb-4" fill="currentColor"/>
                <h1 className="text-3xl font-black mb-6">GRID-LOCK</h1>
                <button 
                    className="bg-black text-white px-10 py-4 rounded-2xl font-bold hover:scale-105 transition-transform"
                    onClick={() => {
                        const guest = { username: 'Aditi' };
                        setUser(guest);
                        localStorage.setItem('gridlock_user', JSON.stringify(guest));
                    }}
                >
                    Login to Jaipur Grid
                </button>
            </div>
        </div>
    );

    return (
        <div className="h-screen w-full flex flex-col md:flex-row bg-gray-100 overflow-hidden font-sans">
            {/* MAP SECTION - Hardcoded to Jaipur */}
            <div className="flex-1 relative">
                <MapContainer center={JAIPUR_CENTER} zoom={13} style={{ height: "100%", width: "100%" }} zoomControl={false}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <Marker position={JAIPUR_CENTER} icon={defaultIcon} />
                    {stations.map(s => (
                        <Marker key={s._id} position={[s.location.lat, s.location.lng]} icon={defaultIcon} />
                    ))}
                </MapContainer>
                
                {/* Overlay Header */}
                <div className="absolute top-6 left-6 z-[1000] bg-gray-900 text-white p-4 rounded-2xl shadow-2xl border-2 border-yellow-500">
                    <h1 className="text-xl font-black flex items-center gap-2 italic">
                        <Zap className="text-yellow-400" fill="currentColor"/> GRID-LOCK
                    </h1>
                    <div className="flex items-center gap-2 mt-1 opacity-70">
                        <Navigation size={12} />
                        <p className="text-[10px] font-bold uppercase tracking-widest">Jaipur, Rajasthan</p>
                    </div>
                </div>
            </div>

            {/* DASHBOARD SIDEBAR */}
            <div className="w-full md:w-80 bg-white p-6 flex flex-col border-l border-gray-200 z-10">
                <div className="bg-blue-600 p-5 rounded-2xl text-white mb-4 shadow-lg">
                    <p className="text-[10px] font-bold opacity-70 uppercase mb-1">Wallet Balance</p>
                    <h2 className="text-3xl font-black text-white">₹1000.00</h2>
                </div>

                {analytics ? (
                    <div className="bg-gray-900 p-4 rounded-2xl text-white mb-4">
                        <p className="text-[10px] text-gray-500 font-bold uppercase">Live Grid Load</p>
                        <p className="text-2xl font-black text-yellow-400">{analytics.gridLoad}%</p>
                    </div>
                ) : (
                    <div className="bg-gray-100 p-4 rounded-2xl text-gray-400 text-center text-xs italic">
                        Waiting for simulation update...
                    </div>
                )}

                <div className="mt-auto pt-6 border-t">
                    <button 
                        onClick={() => { setUser(null); localStorage.clear(); }}
                        className="w-full py-3 bg-gray-100 text-gray-600 font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-red-50 hover:text-red-600 transition-colors"
                    >
                        <LogOut size={18}/> Logout
                    </button>
                    <p className="text-[9px] text-center text-gray-300 mt-4 font-bold uppercase">Aditi Verma • CSE '27</p>
                </div>
            </div>
        </div>
    );
}