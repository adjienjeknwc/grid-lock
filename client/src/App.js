import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import io from 'socket.io-client';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Zap } from 'lucide-react';

// Use CDN links for icons to save build memory
const icon = L.icon({
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconAnchor: [12, 41]
});

const API_URL = "https://grid-lock-api.onrender.com";
const socket = io(API_URL, { path: "/socket.io/", transports: ['websocket'] });

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('gridlock_user')));
  const [stations, setStations] = useState([]);

  useEffect(() => {
    if (!user) return;
    fetch(`${API_URL}/api/stations`).then(res => res.json()).then(setStations).catch(e => console.log(e));
    return () => socket.disconnect();
  }, [user]);

  if (!user) return (
    <div className="h-screen flex items-center justify-center bg-black text-white">
      <button className="bg-yellow-400 text-black px-10 py-5 rounded-full font-bold" onClick={() => setUser({username: 'Aditi'})}>
        LOGIN
      </button>
    </div>
  );

  return (
    <div className="h-screen w-full flex flex-col">
      <div className="bg-gray-900 p-4 text-white flex justify-between items-center">
        <h1 className="text-xl font-bold flex items-center gap-2 italic"><Zap className="text-yellow-400" fill="currentColor"/> GRID-LOCK</h1>
        <p className="text-sm">Wallet: ₹1000.00</p>
      </div>
      <div className="flex-1">
        <MapContainer center={[26.9124, 75.7873]} zoom={13} style={{ height: "100%" }}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {stations.map(s => (
            <Marker key={s._id} position={[s.location.lat, s.location.lng]} icon={icon} />
          ))}
        </MapContainer>
      </div>
    </div>
  );
}