import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import io from 'socket.io-client';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Zap, Wallet, MapPin, X, Settings, LogOut, Navigation, Crosshair, BatteryCharging } from 'lucide-react';

const API_URL = "https://grid-lock-api.onrender.com";

// 1. FIXED SOCKET: Matched backend path and forced WebSocket
const socket = io(API_URL, {
    path: "/socket.io/",
    transports: ['websocket'],
    upgrade: false
});

function MapUpdater({ center }) {
    const map = useMap();
    useEffect(() => { if (center) map.flyTo(center, 13); }, [center, map]);
    return null;
}

export default function App() {
    const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('gridlock_user')));
    const [stations, setStations] = useState([]);
    const [balance, setBalance] = useState(1000);
    const [userLocation, setUserLocation] = useState([26.9124, 75.7873]);
    const [userAddress, setUserAddress] = useState("Detecting...");
    const [analytics, setAnalytics] = useState(null);

    useEffect(() => {
        if (!user) return;
        
        // 2. FIXED FETCH: Added error handling to stop SyntaxErrors
        const loadData = async () => {
            try {
                const res = await fetch(`${API_URL}/api/stations`);
                const text = await res.text(); // Get raw text first
                try {
                    const data = JSON.parse(text); // Try parsing
                    setStations(data);
                } catch (e) { console.error("Server sent HTML instead of JSON. Check Render logs."); }
            } catch (err) { console.error("Fetch failed", err); }
        };

        loadData();
        socket.on("live_analytics", (data) => setAnalytics(data));
        handleLocateMe();

        return () => socket.off("live_analytics");
    }, [user]);

    const handleLocateMe = () => {
        setUserAddress("Locating...");
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setUserLocation([pos.coords.latitude, pos.coords.longitude]);
                setUserAddress("Detected ✅");
            },
            async () => {
                // FALLBACK
                const res = await fetch(`${API_URL}/api/auto-locate`);
                const data = await res.json();
                setUserLocation([data.location.lat, data.location.lng]);
                setUserAddress(data.city + " (Auto)");
            },
            { timeout: 10000 }
        );
    };

    if (!user) return (
        <div className="h-screen flex items-center justify-center bg-gray-900">
            <button className="bg-white p-4 rounded-xl font-bold" onClick={() => setUser({username: 'Aditi'})}>Login as Aditi</button>
        </div>
    );

    return (
        <div className="h-screen w-full flex flex-col md:flex-row bg-gray-100 overflow-hidden">
            <div className="absolute inset-0 z-0">
                <MapContainer center={userLocation} zoom={13} style={{ height: "100%" }}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <MapUpdater center={userLocation} />
                    <Marker position={userLocation} />
                    {stations.map(s => <Marker key={s._id} position={[s.location.lat, s.location.lng]} />)}
                </MapContainer>
            </div>

            <div className="relative z-10 w-full md:w-96 bg-white md:bg-gray-900 shadow-2xl p-6 h-[40vh] md:h-full mt-auto md:mt-0">
                <h1 className="text-2xl font-bold md:text-white flex items-center gap-2 mb-6"><Zap className="text-yellow-400"/> Grid-Lock</h1>
                
                {analytics && (
                    <div className="bg-black p-4 rounded-xl text-white border-l-4 border-yellow-400 mb-4">
                        <p className="text-[10px] text-gray-500 uppercase">Live Load</p>
                        <p className="text-xl font-bold">{analytics.gridLoad}%</p>
                    </div>
                )}

                <div className="bg-blue-600 p-4 rounded-xl text-white mb-4">
                    <p className="text-xs opacity-70">Balance</p>
                    <p className="text-2xl font-bold">₹{balance}</p>
                </div>

                <button onClick={handleLocateMe} className="w-full p-4 bg-gray-100 md:bg-gray-800 md:text-white rounded-xl flex justify-between items-center">
                    <span className="text-sm font-bold truncate">{userAddress}</span>
                    <Crosshair size={20}/>
                </button>
            </div>
        </div>
    );
}