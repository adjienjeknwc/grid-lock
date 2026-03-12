import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import io from 'socket.io-client';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Zap, Wallet, Crosshair, BatteryCharging } from 'lucide-react';

const API_URL = "https://grid-lock-api.onrender.com";

// Matched to the backend socket path
const socket = io(API_URL, {
    path: "/socket.io/",
    transports: ['websocket']
});

function MapUpdater({ center }) {
    const map = useMap();
    useEffect(() => { if (center) map.flyTo(center, 13); }, [center, map]);
    return null;
}

export default function App() {
    const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('gridlock_user')));
    const [stations, setStations] = useState([]);
    const [userLocation, setUserLocation] = useState([26.9124, 75.7873]); // Jaipur/Dahmi Kalan Default
    const [userAddress, setUserAddress] = useState("Detecting...");
    const [analytics, setAnalytics] = useState(null);

    useEffect(() => {
        if (!user) return;

        // FETCHING FROM THE ROUTE THAT WORKS IN YOUR SCREENSHOT
        const loadData = async () => {
            try {
                const res = await fetch(`${API_URL}/api/stations`);
                const data = await res.json();
                setStations(data);
            } catch (err) { console.error("Fetch failed", err); }
        };

        loadData();
        socket.on("live_analytics", (data) => setAnalytics(data));
        handleLocateMe();

        return () => socket.off("live_analytics");
    }, [user]);

    const handleLocateMe = () => {
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setUserLocation([pos.coords.latitude, pos.coords.longitude]);
                setUserAddress("Location Detected ✅");
            },
            async () => {
                const res = await fetch(`${API_URL}/api/auto-locate`);
                const data = await res.json();
                setUserLocation([data.location.lat, data.location.lng]);
                setUserAddress(data.city + " (Auto)");
            }
        );
    };

    if (!user) return (
        <div className="h-screen flex items-center justify-center bg-gray-900">
            <button className="bg-yellow-400 p-6 rounded-2xl font-black text-xl shadow-2xl" onClick={() => setUser({username: 'Aditi'})}>
                ENTER GRID-LOCK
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

            <div className="relative z-10 w-full md:w-96 bg-white md:bg-gray-900 shadow-2xl p-6 h-[45vh] md:h-full mt-auto md:mt-0 flex flex-col rounded-t-3xl md:rounded-none">
                <h1 className="text-2xl font-black md:text-white flex items-center gap-2 mb-6 tracking-tighter italic">
                    <Zap className="text-yellow-400" fill="currentColor"/> GRID-LOCK
                </h1>
                
                {analytics && (
                    <div className="bg-black p-4 rounded-2xl text-white border-l-4 border-yellow-400 mb-4 animate-pulse">
                        <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">DEGS Monitoring</p>
                        <div className="flex justify-between items-end mt-1">
                            <p className="text-2xl font-black">{analytics.gridLoad}% Load</p>
                            <p className="text-sm text-yellow-400 font-mono">{analytics.predictedTemp}°C</p>
                        </div>
                    </div>
                )}

                <div className="bg-blue-600 p-5 rounded-2xl text-white mb-4 shadow-lg">
                    <p className="text-xs font-bold opacity-70 uppercase">Wallet Balance</p>
                    <p className="text-3xl font-black">₹1000.00</p>
                </div>

                <div className="bg-gray-100 md:bg-gray-800 p-4 rounded-xl flex justify-between items-center mb-auto">
                    <div className="flex-1"><p className="text-[10px] text-gray-400 font-bold uppercase">Location</p><p className="text-sm font-bold truncate md:text-white">{userAddress}</p></div>
                    <button onClick={handleLocateMe} className="p-2 bg-white md:bg-gray-700 rounded-full shadow-sm"><Crosshair size={20}/></button>
                </div>
                
                <p className="text-[10px] text-center text-gray-500 mt-4 font-bold uppercase tracking-widest">Aditi Verma • B.Tech Major Project</p>
            </div>
        </div>
    );
}