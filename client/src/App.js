import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import io from 'socket.io-client';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Zap, MapPin } from 'lucide-react';

const API_URL = "https://grid-lock-api.onrender.com";
const socket = io(API_URL, { path: "/socket.io/", transports: ['websocket'] });

export default function App() {
    const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('gridlock_user')));
    const [stations, setStations] = useState([]);
    const [analytics, setAnalytics] = useState(null);

    // FIXED LOCATION: Dahmi Kalan, Jaipur (No GPS required)
    const center = [26.9124, 75.7873];

    useEffect(() => {
        if (!user) return;
        fetch(`${API_URL}/api/stations`).then(res => res.json()).then(setStations).catch(e => console.log(e));
        socket.on("live_analytics", (data) => setAnalytics(data));
        return () => socket.off("live_analytics");
    }, [user]);

    if (!user) return (
        <div className="h-screen flex items-center justify-center bg-black text-white">
            <button className="bg-yellow-400 text-black px-10 py-5 rounded-full font-bold text-xl" 
                    onClick={() => {
                        const guest = { username: 'Aditi' };
                        setUser(guest);
                        localStorage.setItem('gridlock_user', JSON.stringify(guest));
                    }}>
                ENTER GRID-LOCK
            </button>
        </div>
    );

    return (
        <div className="h-screen w-full flex flex-col bg-gray-100 font-sans">
            <div className="flex-1 relative">
                <MapContainer center={center} zoom={13} style={{ height: "100%", width: "100%" }}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <Marker position={center} />
                    {stations.map(s => (
                        <Marker key={s._id} position={[s.location.lat, s.location.lng]} />
                    ))}
                </MapContainer>
                
                <div className="absolute top-4 left-4 z-[1000] bg-white p-4 rounded-2xl shadow-xl border-2 border-yellow-400">
                    <h1 className="text-xl font-black flex items-center gap-2">
                        <Zap className="text-yellow-500" fill="currentColor"/> GRID-LOCK
                    </h1>
                    <p className="text-[10px] font-bold text-gray-400 uppercase">System Active: Dahmi Kalan</p>
                </div>
            </div>

            <div className="bg-gray-900 p-6 text-white flex justify-between items-center">
                <div>
                    <p className="text-xs opacity-50 uppercase">Wallet</p>
                    <p className="text-2xl font-bold text-yellow-400">₹1000.00</p>
                </div>
                {analytics && (
                    <div className="text-right">
                        <p className="text-xs opacity-50 uppercase tracking-widest">Live Load</p>
                        <p className="text-2xl font-bold">{analytics.gridLoad}%</p>
                    </div>
                )}
            </div>
        </div>
    );
}