import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import io from 'socket.io-client';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Zap, Wallet, Crosshair, BatteryCharging, X } from 'lucide-react';

const API_URL = "https://grid-lock-api.onrender.com";

// 1. FORCE WEBSOCKET ONLY (Fixes the Safari Access Control error)
const socket = io(API_URL, {
    path: "/socket.io/",
    transports: ['websocket'],
    upgrade: false,
    reconnection: true
});

function MapUpdater({ center }) {
    const map = useMap();
    useEffect(() => { if (center) map.flyTo(center, 13); }, [center, map]);
    return null;
}

export default function App() {
    const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('gridlock_user')));
    const [stations, setStations] = useState([]);
    const [userLocation, setUserLocation] = useState([26.9124, 75.7873]);
    const [userAddress, setUserAddress] = useState("Detecting...");
    const [analytics, setAnalytics] = useState(null);

    useEffect(() => {
        if (!user) return;

        // 2. STRENGTHENED FETCH (Fixes the SyntaxError)
        const loadData = async () => {
            try {
                const res = await fetch(`${API_URL}/api/stations`, {
                    headers: { 'Accept': 'application/json' }
                });
                if (!res.ok) throw new Error("Server Error");
                const data = await res.json();
                setStations(data);
            } catch (err) {
                console.error("JSON Parse failed - likely received HTML 404 instead of Data.");
            }
        };

        loadData();
        socket.on("live_analytics", (data) => setAnalytics(data));
        handleLocateMe();

        return () => {
            socket.off("live_analytics");
        };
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
            <button className="bg-yellow-400 p-6 rounded-2xl font-black text-xl" onClick={() => setUser({username: 'Aditi'})}>
                ENTER GRID-LOCK
            </button>
        </div>
    );

    return (
        <div className="h-screen w-full flex flex-col md:flex-row bg-gray-100 overflow-hidden">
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

            <div className="relative z-10 w-full md:w-96 bg-gray-900 shadow-2xl p-6 h-[40vh] md:h-full mt-auto md:mt-0 flex flex-col">
                <h1 className="text-2xl font-black text-white flex items-center gap-2 mb-6 italic">
                    <Zap className="text-yellow-400" fill="currentColor"/> GRID-LOCK
                </h1>
                
                {analytics && (
                    <div className="bg-black p-4 rounded-xl text-white border-l-4 border-yellow-400 mb-4 animate-pulse">
                        <p className="text-[10px] text-gray-500 uppercase font-bold">Node Load</p>
                        <p className="text-2xl font-black">{analytics.gridLoad}%</p>
                    </div>
                )}

                <div className="bg-blue-600 p-5 rounded-2xl text-white mb-4">
                    <p className="text-xs font-bold opacity-70 uppercase">Wallet</p>
                    <p className="text-3xl font-black">₹1000.00</p>
                </div>

                <div className="bg-gray-800 p-4 rounded-xl flex justify-between items-center mb-auto">
                    <div className="flex-1 text-white">
                        <p className="text-[10px] text-gray-400 font-bold uppercase">Location</p>
                        <p className="text-sm font-bold truncate">{userAddress}</p>
                    </div>
                    <button onClick={handleLocateMe} className="p-2 bg-gray-700 rounded-full text-white"><Crosshair size={20}/></button>
                </div>
            </div>
        </div>
    );
}