import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import io from 'socket.io-client';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Zap, Wallet, MapPin, X, Settings, LogOut, Navigation, Crosshair, BatteryCharging, CreditCard } from 'lucide-react';

// --- CONFIGURATION ---
const API_URL = "https://grid-lock-api.onrender.com";

// FIXED: WebSocket-only transport to fix "Access Control" and 404 errors
const socket = io(API_URL, {
    path: "/socket.io/",
    transports: ['websocket'],
    upgrade: false,
    reconnection: true
});

// --- LEAFLET ASSETS ---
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

// --- HELPERS ---
function MapUpdater({ center }) {
    const map = useMap();
    useEffect(() => { if (center) map.flyTo(center, 13); }, [center, map]);
    return null;
}

export default function App() {
    const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('gridlock_user')));
    const [stations, setStations] = useState([]);
    const [userLocation, setUserLocation] = useState([26.9124, 75.7873]); // Default: Jaipur
    const [userAddress, setUserAddress] = useState("Detecting...");
    const [analytics, setAnalytics] = useState(null);
    const [activeStation, setActiveStation] = useState(null);

    // Initial Data Load
    useEffect(() => {
        if (!user) return;

        const loadStations = async () => {
            try {
                const res = await fetch(`${API_URL}/api/stations`, {
                    headers: { 'Accept': 'application/json' }
                });
                if (!res.ok) throw new Error("Backend not responding with JSON");
                const data = await res.json();
                setStations(data);
            } catch (err) {
                console.error("Fetch Error: Check if Render is Live (not 404)");
            }
        };

        loadStations();
        socket.on("live_analytics", (data) => setAnalytics(data));
        handleLocateMe();

        return () => { socket.off("live_analytics"); };
    }, [user]);

    const handleLocateMe = () => {
        setUserAddress("Locating...");
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setUserLocation([pos.coords.latitude, pos.coords.longitude]);
                setUserAddress("Location Detected ✅");
            },
            async () => {
                // FALLBACK: IP Geolocation via Backend
                try {
                    const res = await fetch(`${API_URL}/api/auto-locate`);
                    const data = await res.json();
                    setUserLocation([data.location.lat, data.location.lng]);
                    setUserAddress(data.city + " (IP Auto-Detect)");
                } catch (e) {
                    setUserAddress("Location Unavailable");
                }
            },
            { timeout: 10000 }
        );
    };

    if (!user) return (
        <div className="h-screen flex items-center justify-center bg-gray-900 px-6">
            <div className="bg-white p-8 rounded-3xl shadow-2xl text-center max-w-sm w-full">
                <Zap size={60} className="mx-auto text-yellow-500 mb-4" fill="currentColor"/>
                <h1 className="text-3xl font-black mb-6 tracking-tighter">GRID-LOCK</h1>
                <button 
                    className="w-full bg-black text-white py-4 rounded-2xl font-bold text-lg active:scale-95 transition-transform"
                    onClick={() => {
                        const guest = { username: 'Aditi' };
                        setUser(guest);
                        localStorage.setItem('gridlock_user', JSON.stringify(guest));
                    }}
                >
                    Login as Guest
                </button>
            </div>
        </div>
    );

    return (
        <div className="h-screen w-full flex flex-col md:flex-row bg-gray-100 overflow-hidden font-sans">
            {/* MAP SECTION */}
            <div className="absolute inset-0 z-0">
                <MapContainer center={userLocation} zoom={13} style={{ height: "100%", width: "100%" }} zoomControl={false}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <MapUpdater center={userLocation} />
                    <Marker position={userLocation} icon={userIcon} />
                    {stations.map(s => (
                        <Marker 
                            key={s._id} 
                            position={[s.location.lat, s.location.lng]} 
                            eventHandlers={{ click: () => setActiveStation(s) }}
                        />
                    ))}
                </MapContainer>
            </div>

            {/* SIDEBAR DASHBOARD */}
            <div className="relative z-10 w-full md:w-96 bg-gray-900 shadow-2xl p-6 h-[45vh] md:h-full mt-auto md:mt-0 flex flex-col rounded-t-[2.5rem] md:rounded-none">
                <div className="md:hidden w-12 h-1.5 bg-gray-700 rounded-full mx-auto mb-4"></div>
                
                <h1 className="text-2xl font-black text-white flex items-center gap-2 mb-6 italic">
                    <Zap className="text-yellow-400" fill="currentColor"/> GRID-LOCK
                </h1>
                
                {/* PATENT ANALYTICS WIDGET */}
                {analytics && (
                    <div className="bg-black p-4 rounded-2xl text-white border-l-4 border-yellow-400 mb-4 animate-in fade-in slide-in-from-top-2">
                        <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Live Node Monitoring</p>
                        <div className="flex justify-between items-end mt-1">
                            <p className="text-2xl font-black text-yellow-400">{analytics.gridLoad}% Load</p>
                            <p className="text-sm font-mono opacity-60">{analytics.predictedTemp}°C</p>
                        </div>
                    </div>
                )}

                <div className="bg-blue-600 p-5 rounded-2xl text-white mb-4 shadow-lg">
                    <p className="text-xs font-bold opacity-70 uppercase tracking-widest">Wallet Balance</p>
                    <h2 className="text-3xl font-black">₹1000.00</h2>
                </div>

                <div className="bg-gray-800 p-4 rounded-2xl flex justify-between items-center mb-auto">
                    <div className="flex-1 text-white">
                        <p className="text-[10px] text-gray-500 font-bold uppercase">My Position</p>
                        <p className="text-sm font-bold truncate pr-2">{userAddress}</p>
                    </div>
                    <button onClick={handleLocateMe} className="p-3 bg-gray-700 rounded-xl text-white active:bg-gray-600 transition-colors">
                        <Crosshair size={20}/>
                    </button>
                </div>

                <p className="text-[9px] text-center text-gray-600 mt-6 font-bold uppercase tracking-[0.2em]">Aditi Verma • CSE B.Tech Major</p>
            </div>

            {/* STATION DETAIL OVERLAY */}
            {activeStation && (
                <div className="fixed bottom-6 left-6 right-6 md:left-auto md:right-6 md:bottom-6 md:w-80 bg-white p-6 rounded-3xl shadow-2xl z-[2000] animate-in slide-in-from-bottom-10">
                    <div className="flex justify-between items-start mb-4">
                        <h2 className="text-xl font-black leading-tight">{activeStation.name}</h2>
                        <button onClick={() => setActiveStation(null)} className="p-1 bg-gray-100 rounded-full"><X size={18}/></button>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-2xl mb-4 border-2 border-dashed border-gray-200 text-center">
                        <p className="text-3xl font-black text-gray-900">₹{activeStation.currentPrice}</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">Per Session Rate</p>
                    </div>
                    <button className="w-full py-4 bg-green-600 text-white font-bold rounded-2xl flex items-center justify-center gap-2 shadow-xl active:scale-95 transition-transform">
                        <CreditCard size={18}/> Book Charging
                    </button>
                </div>
            )}
        </div>
    );
}