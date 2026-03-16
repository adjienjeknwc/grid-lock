import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import io from 'socket.io-client';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Zap, Wallet, Crosshair, LogOut, MapPin } from 'lucide-react';

const API_URL = "https://grid-lock-api.onrender.com";
const socket = io(API_URL, { path: "/socket.io/", transports: ['websocket'] });

function MapUpdater({ center }) {
    const map = useMap();
    useEffect(() => { if (center) map.flyTo(center, 13); }, [center, map]);
    return null;
}

export default function App() {
    const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('gridlock_user')));
    const [stations, setStations] = useState([]);
    const [userLocation, setUserLocation] = useState([26.9124, 75.7873]);
    const [userAddress, setUserAddress] = useState("Dahmi Kalan, Jaipur");
    const [analytics, setAnalytics] = useState(null);

    useEffect(() => {
        if (!user) return;

        // 1. Load Stations
        fetch(`${API_URL}/api/stations`).then(res => res.json()).then(setStations).catch(() => {});
        
        // 2. Load Location via IP (No GPS Popup)
        fetch(`${API_URL}/api/auto-locate`)
            .then(res => res.json())
            .then(data => {
                setUserLocation([data.location.lat, data.location.lng]);
                setUserAddress(data.city);
            });

        socket.on("live_analytics", (data) => setAnalytics(data));
        return () => socket.off("live_analytics");
    }, [user]);

    if (!user) return (
        <div className="h-screen flex items-center justify-center bg-gray-900">
            <button className="bg-yellow-400 px-8 py-4 rounded-2xl font-black text-xl shadow-2xl active:scale-95 transition-transform" 
                    onClick={() => {
                        const guest = { username: 'Aditi' };
                        setUser(guest);
                        localStorage.setItem('gridlock_user', JSON.stringify(guest));
                    }}>
                START GRID-LOCK
            </button>
        </div>
    );

    return (
        <div className="h-screen w-full flex flex-col md:flex-row bg-gray-100 overflow-hidden font-sans">
            <div className="absolute inset-0 z-0">
                <MapContainer center={userLocation} zoom={13} style={{ height: "100%" }} zoomControl={false}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <MapUpdater center={userLocation} />
                    <Marker position={userLocation} />
                    {stations.map(s => (
                        <Marker key={s._id} position={[s.location.lat, s.location.lng]} />
                    ))}
                </MapContainer>
            </div>

            <div className="relative z-10 w-full md:w-96 bg-gray-900 shadow-2xl p-6 h-[40vh] md:h-full mt-auto md:mt-0 flex flex-col text-white">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-black flex items-center gap-2 italic">
                        <Zap className="text-yellow-400" fill="currentColor"/> GRID-LOCK
                    </h1>
                    <LogOut className="opacity-50 cursor-pointer" onClick={() => { setUser(null); localStorage.removeItem('gridlock_user'); }} />
                </div>
                
                {analytics && (
                    <div className="bg-black p-4 rounded-2xl border-l-4 border-yellow-400 mb-4 animate-pulse">
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Active Node Load</p>
                        <p className="text-2xl font-black text-yellow-400">{analytics.gridLoad}%</p>
                    </div>
                )}

                <div className="bg-blue-600 p-5 rounded-2xl mb-4 shadow-lg">
                    <p className="text-xs font-bold opacity-70 uppercase">Wallet</p>
                    <p className="text-3xl font-black">₹1000.00</p>
                </div>

                <div className="bg-gray-800 p-4 rounded-xl flex items-center gap-4">
                    <MapPin className="text-yellow-400" />
                    <div className="flex-1 overflow-hidden">
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Auto-Detected Location</p>
                        <p className="text-sm font-bold truncate">{userAddress}</p>
                    </div>
                </div>

                <div className="mt-auto pt-4 border-t border-gray-800 text-center">
                    <p className="text-[9px] text-gray-600 font-bold uppercase tracking-[0.3em]">Built by Aditi Verma</p>
                </div>
            </div>
        </div>
    );
}