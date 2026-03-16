import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import io from 'socket.io-client';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Zap, LogOut, MapPin } from 'lucide-react';

const JAIPUR_CENTER = [26.9124, 75.7873];
const API_URL = "https://grid-lock-api.onrender.com";

const socket = io(API_URL, {
    path: "/socket.io/",
    transports: ['websocket'],
    upgrade: false
});

// Production-safe Icon
const markerIcon = L.icon({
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
        fetch(`${API_URL}/api/stations`).then(res => res.json()).then(setStations).catch(() => {});
        socket.on("live_analytics", (data) => setAnalytics(data));
        return () => { socket.off("live_analytics"); };
    }, [user]);

    if (!user) return (
        <div className="h-screen flex items-center justify-center bg-gray-900 px-4">
            <div className="bg-white p-10 rounded-3xl shadow-2xl text-center max-w-sm w-full">
                <Zap size={50} className="mx-auto text-yellow-500 mb-4" fill="currentColor"/>
                <h1 className="text-3xl font-black mb-8 italic">GRID-LOCK</h1>
                <button 
                    className="w-full bg-black text-white py-4 rounded-2xl font-bold text-lg active:scale-95 transition-transform"
                    onClick={() => {
                        const guest = { username: 'Aditi' };
                        setUser(guest);
                        localStorage.setItem('gridlock_user', JSON.stringify(guest));
                    }}
                >
                    Enter Jaipur Dashboard
                </button>
            </div>
        </div>
    );

    return (
        <div className="h-screen w-full flex flex-col md:flex-row bg-gray-100 overflow-hidden font-sans">
            <div className="flex-1 relative">
                <MapContainer center={JAIPUR_CENTER} zoom={13} style={{ height: "100%", width: "100%" }} zoomControl={false}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <Marker position={JAIPUR_CENTER} icon={markerIcon} />
                    {stations.map(s => (
                        <Marker key={s._id} position={[s.location.lat, s.location.lng]} icon={markerIcon} />
                    ))}
                </MapContainer>
                
                <div className="absolute top-6 left-6 z-[1000] bg-gray-900 text-white p-5 rounded-2xl shadow-2xl border-2 border-yellow-400">
                    <h1 className="text-xl font-black flex items-center gap-2 italic">
                        <Zap className="text-yellow-400" fill="currentColor"/> GRID-LOCK
                    </h1>
                    <p className="text-[10px] font-bold uppercase opacity-60 mt-1">Dahmi Kalan • Jaipur</p>
                </div>
            </div>

            <div className="w-full md:w-80 bg-white p-6 flex flex-col border-l border-gray-200 z-10 shadow-[-10px_0_30px_rgba(0,0,0,0.05)]">
                <div className="bg-blue-600 p-6 rounded-3xl text-white mb-4 shadow-xl">
                    <p className="text-[10px] font-bold opacity-70 uppercase tracking-widest mb-1">Wallet</p>
                    <h2 className="text-3xl font-black">₹1000.00</h2>
                </div>

                {analytics && (
                    <div className="bg-gray-900 p-5 rounded-3xl text-white mb-4">
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">Live Load</p>
                        <p className="text-2xl font-black text-yellow-400">{analytics.gridLoad}%</p>
                    </div>
                )}

                <div className="mt-auto pt-6 border-t flex flex-col gap-4">
                    <div className="flex items-center gap-3 text-gray-400">
                        <MapPin size={16}/>
                        <p className="text-xs font-bold truncate">Rajasthan, India</p>
                    </div>
                    <button 
                        onClick={() => { setUser(null); localStorage.clear(); }}
                        className="w-full py-4 bg-gray-100 text-gray-500 font-bold rounded-2xl hover:bg-red-50 hover:text-red-600 transition-all"
                    >
                        <LogOut size={18} className="inline mr-2"/> Logout
                    </button>
                </div>
            </div>
        </div>
    );
}