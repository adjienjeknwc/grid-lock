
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


const [showForm, setShowForm] = useState(false);
const [formData, setFormData] = useState({ ownerName: '', locationName: '', chargerType: 'Level 2' });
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

    <button 
  onClick={() => setShowForm(true)}
  className="bg-yellow-400 text-black px-4 py-2 rounded-xl font-bold text-xs hover:bg-yellow-300 transition-colors"
>
  + List Station
</button>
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

            {showForm && (
  <div className="absolute inset-0 z-[2000] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
    <div className="bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl animate-in fade-in zoom-in duration-300">
      <h2 className="text-2xl font-black mb-2 text-gray-900">List Your Station</h2>
      <p className="text-gray-500 text-sm mb-6">Join the Jaipur EV network and earn by sharing your charger.</p>
      
      <div className="space-y-4">
        <input type="text" placeholder="Your Name" className="w-full p-4 bg-gray-100 rounded-xl border-none focus:ring-2 focus:ring-yellow-400 outline-none" 
          onChange={(e)=>setFormData({...formData, ownerName: e.target.value})}/>
        <input type="text" placeholder="Station Location Name" className="w-full p-4 bg-gray-100 rounded-xl border-none focus:ring-2 focus:ring-yellow-400 outline-none" 
          onChange={(e)=>setFormData({...formData, locationName: e.target.value})}/>
        <select className="w-full p-4 bg-gray-100 rounded-xl border-none outline-none" 
          onChange={(e)=>setFormData({...formData, chargerType: e.target.value})}>
          <option>Level 2 (Standard)</option>
          <option>Level 3 (DC Fast)</option>
        </select>
      </div>

      <div className="flex gap-3 mt-8">
        <button onClick={() => setShowForm(false)} className="flex-1 py-4 font-bold text-gray-400 hover:text-gray-600">Cancel</button>
        <button 
          onClick={() => {
            alert("Application submitted! We will verify your Jaipur location soon.");
            setShowForm(false);
          }} 
          className="flex-1 py-4 bg-yellow-400 rounded-2xl font-black shadow-lg shadow-yellow-200 active:scale-95 transition-transform"
        >
          Submit
        </button>
      </div>
    </div>
  </div>
)}
        </div>
    );
}