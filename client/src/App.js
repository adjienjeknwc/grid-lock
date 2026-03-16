import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import io from 'socket.io-client';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Zap } from 'lucide-react';

// FIX: Manually setting the marker icon to prevent the build-time image-loader hang
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
  iconAnchor: [12, 41]
});

const API_URL = "https://grid-lock-api.onrender.com";
const socket = io(API_URL, { path: "/socket.io/", transports: ['websocket'] });

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('gridlock_user')));
  const [stations, setStations] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    if (!user) return;
    fetch(`${API_URL}/api/stations`)
      .then(res => res.json())
      .then(setStations)
      .catch(() => console.log("Backend connecting..."));

    socket.on("live_analytics", (data) => setAnalytics(data));
    return () => socket.off("live_analytics");
  }, [user]);

  if (!user) return (
    <div className="h-screen flex items-center justify-center bg-black">
      <button 
        className="bg-yellow-400 p-6 rounded-2xl font-black text-2xl"
        onClick={() => {
          const u = { username: 'Aditi' };
          setUser(u);
          localStorage.setItem('gridlock_user', JSON.stringify(u));
        }}
      >
        START GRID-LOCK
      </button>
    </div>
  );

  return (
    <div className="h-screen w-full flex flex-col">
      <div className="flex-1 relative">
        <MapContainer center={[26.9124, 75.7873]} zoom={13} style={{ height: "100%", width: "100%" }}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {stations.map(s => (
            <Marker key={s._id} position={[s.location.lat, s.location.lng]} icon={DefaultIcon} />
          ))}
        </MapContainer>
        <div className="absolute top-4 left-4 z-[1000] bg-white p-4 rounded-xl shadow-lg border-2 border-yellow-400">
          <h1 className="text-xl font-bold flex items-center gap-2"><Zap size={20} fill="currentColor"/> Grid-Lock</h1>
        </div>
      </div>
      <div className="bg-gray-900 p-6 text-white flex justify-between">
        <p className="font-bold">Wallet: ₹1000.00</p>
        {analytics && <p className="text-yellow-400">Node Load: {analytics.gridLoad}%</p>}
      </div>
    </div>
  );
}