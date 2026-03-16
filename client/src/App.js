import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import io from 'socket.io-client';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Zap, LogOut } from 'lucide-react';

const JAIPUR_CENTER = [26.9124, 75.7873];
const API_URL = "https://grid-lock-api.onrender.com";
const socket = io(API_URL, { path: "/socket.io/", transports: ['websocket'] });

const markerIcon = L.icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

export default function App() {
    const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('gridlock_user')));
    const [stations, setStations] = useState([]);

    useEffect(() => {
        if (!user) return;
        fetch(`${API_URL}/api/stations`).then(res => res.json()).then(setStations).catch(() => {});
    }, [user]);

    if (!user) return (
        <div className="h-screen flex items-center justify-center bg-gray-900">
            <button className="bg-yellow-400 p-6 rounded-2xl font-black" onClick={() => setUser({username: 'Aditi'})}>
                ENTER JAIPUR GRID
            </button>
        </div>
    );

    return (
        <div className="h-screen w-full flex flex-col">
            <div className="bg-black p-4 text-white flex justify-between items-center">
                <h1 className="text-xl font-bold flex items-center gap-2 italic"><Zap className="text-yellow-400" fill="currentColor"/> GRID-LOCK</h1>
                <button onClick={() => {setUser(null); localStorage.clear();}}><LogOut size={20}/></button>
            </div>
            <div className="flex-1">
                <MapContainer center={JAIPUR_CENTER} zoom={13} style={{ height: "100%", width: "100%" }}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <Marker position={JAIPUR_CENTER} icon={markerIcon} />
                    {stations.map(s => (
                        <Marker key={s._id} position={[s.location.lat, s.location.lng]} icon={markerIcon} />
                    ))}
                </MapContainer>
            </div>
        </div>
    );
}