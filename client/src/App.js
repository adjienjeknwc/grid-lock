import React, { useEffect, useState } from 'react';
import IntroPage from './IntroPage';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { 
    Zap, LogOut, Moon, Sun, ChevronLeft, Star, ShieldCheck, 
    Camera, CheckCircle2, ExternalLink, MapPin, Clock, 
    BatteryCharging, ArrowRight, Smartphone, CreditCard, Landmark, Download
} from 'lucide-react';

import AuthPortal from './AuthPortal';
import RegisterHubForm from './RegisterHubForm';

const JAIPUR_CENTER = [26.8439, 75.5652]; 
const API_URL = "http://localhost:5000";

const HYPOTHETICAL_STATIONS = [
    { _id: 'h1', locationName: 'MUJ Main Gate Hub', ownerName: 'Admin', chargerType: 'Level 3', location: { lat: 26.8439, lng: 75.5652, address: 'Manipal Univ Gate' }, ratePerBatteryPercent: '15', availabilityHours: '24/7', rating: 4.9, chargingPorts: 4, status: 'Available' },
    { _id: 'h2', locationName: 'Dahmi Market EV', ownerName: 'Local Host', chargerType: 'Level 2', location: { lat: 26.8510, lng: 75.5600, address: 'Dahmi Kalan Market' }, ratePerBatteryPercent: '12', availabilityHours: '9AM-10PM', rating: 4.7, chargingPorts: 2, status: 'Occupied' }
];

const markerIcon = L.icon({ iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png', iconSize: [25, 41], iconAnchor: [12, 41] });
const userIcon = L.divIcon({ html: `<div class="bg-blue-600 w-5 h-5 rounded-full border-4 border-white shadow-2xl animate-pulse"></div>`, className: 'custom-div-icon' });

function RecenterMap({ coords }) {
    const map = useMap();
    useEffect(() => { if (coords) map.flyTo(coords, 16); }, [coords, map]);
    return null;
}

export default function App() {
    // --- ⚙️ Core Configuration States ---
    const [user, setUser] = useState(() => {
        const saved = localStorage.getItem('gridlock_user');
        return saved ? JSON.parse(saved) : null;
    });

    const [userRole, setUserRole] = useState('driver'); 
    const [darkMode, setDarkMode] = useState(true);
    const [view, setView] = useState('INTRO'); 
    const [activeTab, setActiveTab] = useState('nearby');
    const [showForm, setShowForm] = useState(false);
   
    // --- 👤 User Identity & Stats ---
    const [userProfile] = useState({
        profilePic: "https://api.dicebear.com/7.x/avataaars/svg?seed=Aditi",
        aadhaarStatus: "Verified",
        hostRating: 4.8,
        vehicleType: "4-Wheeler (Car)"
    });
    const [totalEnergy] = useState(156.4);
    const [carbonCredits] = useState(42.8);
    const [isEditingCar, setIsEditingCar] = useState(false);
    const [vehicleInfo, setVehicleInfo] = useState({ model: 'Nexon EV Max', plate: 'RJ-14-EV-0001', batteryCapacity: '40.5', range: '437' });
    const [driverDetails] = useState({ phone: '+91 98765 43210', email: 'aditi.verma@muj.edu', bloodGroup: 'B+', emergencyContact: 'Papa (+91 99999 88888)' });

    // --- 🛰️ Security & Hardware States ---
    const [isLivenessVerified, setIsLivenessVerified] = useState(false);
    const [isScanning, setIsScanning] = useState(false);
    const [userLocation, setUserLocation] = useState(JAIPUR_CENTER);
    const [readableAddress, setReadableAddress] = useState("Locating...");
    const [selectedStation, setSelectedStation] = useState(null);
    const [dbStations, setDbStations] = useState([]);

    // --- 💰 Financial & History States ---
    const [amountToPay, setAmountToPay] = useState(0);
    const [batteryBefore, setBatteryBefore] = useState('');
    const [batteryAfter, setBatteryAfter] = useState('');
    const [history, setHistory] = useState([{ id: 1, name: 'MUJ Main Hub', date: '2026-04-10', units: 15.4, cost: 231, rating: 5 }]);
    const [hostHistory] = useState([
        { id: 'TX-9901', user: 'Aryan K.', car: 'Nexon EV', units: '12%', earned: 240, date: '12 Apr 2026', type: 'Car' }
    ]);

    // Dynamic Price Calculations
    const basePrice = (parseFloat(batteryAfter || 0) - parseFloat(batteryBefore || 0)) * 20;
    const gstAmount = basePrice > 0 ? basePrice * 0.18 : 0;
    const totalPayable = basePrice > 0 ? basePrice + gstAmount : 0;

    useEffect(() => {
        if (user) {
            navigator.geolocation.getCurrentPosition(async (pos) => {
                const { latitude, longitude } = pos.coords;
                setUserLocation([latitude, longitude]);
                try {
                    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
                    const data = await res.json();
                    setReadableAddress(data.display_name?.split(',').slice(0, 3).join(',') || "Jaipur");
                } catch (e) { setReadableAddress("Jaipur"); }
            });
            fetch(`${API_URL}/api/stations`).then(res => res.json()).then(setDbStations).catch(console.error);
        }
    }, [user]);

    // --- 🛠️ Logic Handlers ---
    const handleHubRegistered = (newHub) => {
        setDbStations(prev => [newHub, ...prev]);
    };

    const handleEnterGrid = () => {
        if (user) setView('MAP');
        else setView('AUTH');
    };

    const handleOnboardingComplete = (userData) => {
        setUser(userData);
        setView('MAP');
    };

    const simulateLivenessCheck = () => {
        setIsScanning(true);
        setTimeout(() => { setIsScanning(false); setIsLivenessVerified(true); alert("Face Verified"); }, 2000);
    };

    const handleFinalPayment = (method) => {
        const total = totalPayable.toFixed(2);
        
        if (method === 'UPI') {
            const vpa = "aditi@upi"; 
            const upiUrl = `upi://pay?pa=${vpa}&pn=GridLock&am=${total}&cu=INR`;
            window.location.href = upiUrl;
            setTimeout(() => setView('MAP'), 3000);
        } else {
            const newReceipt = { id: Date.now(), name: selectedStation?.locationName, date: new Date().toLocaleDateString(), units: batteryAfter - batteryBefore, cost: total, rating: 5 };
            setHistory(prev => [newReceipt, ...prev]);
            alert(`₹${total} Paid via ${method}`);
            setView('MAP');
        }
    };

    const getDistance = (lat1, lon1, lat2, lon2) => {
        const R = 6371; 
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2;
        return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))).toFixed(1);
    };

    const isWithinProximity = () => {
        if (!selectedStation) return false;
        const dist = getDistance(userLocation[0], userLocation[1], selectedStation.location.lat, selectedStation.location.lng);
        return parseFloat(dist) <= 0.05; 
    };

    const allStations = [...HYPOTHETICAL_STATIONS, ...dbStations].map(st => ({
        ...st, distance: parseFloat(getDistance(userLocation[0], userLocation[1], st.location.lat, st.location.lng))
    })).sort((a, b) => a.distance - b.distance);

    // --- 🚀 Conditional Rendering Tree ---
    if (view === 'INTRO') return <IntroPage onEnter={handleEnterGrid} />;
    if (!user || view === 'AUTH') return <AuthPortal onLoginSuccess={handleOnboardingComplete} />;

    return (
        <div className={`h-screen w-full flex flex-col ${darkMode ? 'bg-zinc-950 text-white' : 'bg-slate-50 text-black'}`}>
            <nav className={`${darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200 shadow-md'} border-b p-4 flex justify-between items-center z-[1001]`}>
                <div className="flex items-center gap-3">
                    <div className="bg-yellow-400 p-2 rounded-xl text-black"><Zap size={20} fill="currentColor"/></div>
                    <h1 className="font-black text-lg italic uppercase tracking-tighter">GRID-LOCK</h1>
                </div>
                <div className="flex items-center gap-4">
                    <button onClick={() => setUserRole(userRole === 'driver' ? 'host' : 'driver')} className={`px-4 py-2 rounded-xl font-black text-[10px] uppercase border-2 transition-all ${userRole === 'host' ? 'bg-blue-600 border-blue-600 text-white' : 'border-zinc-800 text-zinc-500'}`}>{userRole === 'host' ? 'Hosting Mode' : 'Switch to Hosting'}</button>
                    <button onClick={() => setView('USER_DASHBOARD')} className="w-10 h-10 bg-zinc-800 rounded-full border border-zinc-700 hover:border-blue-500 text-blue-500 font-black text-xs">{user.name ? user.name[0] : 'U'}</button>
                    <button onClick={() => setDarkMode(!darkMode)}>{darkMode ? <Sun className="text-yellow-400"/> : <Moon/>}</button>
                    <button onClick={() => setShowForm(true)} className="bg-yellow-400 text-black px-6 py-2 rounded-2xl font-black text-xs shadow-lg">+ LIST HUB</button>
                    <button onClick={() => { localStorage.removeItem('gridlock_user'); setUser(null); setView('INTRO'); }}><LogOut size={22} className="text-gray-500"/></button>
                </div>
            </nav>

            <div className="flex flex-1 overflow-hidden relative">
                {view === 'USER_DASHBOARD' ? (
                    <main className="flex-1 p-10 overflow-y-auto bg-zinc-950 text-white">
                        <div className="max-w-6xl mx-auto">
                            <div className="flex justify-between items-center mb-12">
                                <div className="flex items-center gap-6">
                                    <img src={userProfile.profilePic} alt="P" className="w-24 h-24 rounded-[32px] bg-zinc-900 border-2 border-zinc-800 p-2 shadow-2xl"/>
                                    <div><h2 className="text-5xl font-black italic uppercase tracking-tighter">{user.name}</h2><span className="text-[10px] font-black text-blue-500 uppercase tracking-widest bg-blue-500/10 px-3 py-1 rounded-full">{userProfile.aadhaarStatus} Aadhaar Verified</span></div>
                                </div>
                                <button onClick={() => setView('MAP')} className="bg-zinc-900 border border-zinc-800 p-6 rounded-[32px] hover:bg-zinc-800"><ChevronLeft size={24}/></button>
                            </div>
                            <div className="grid grid-cols-12 gap-8">
                                <div className="col-span-5 bg-zinc-900 border border-zinc-800 p-8 rounded-[40px] relative overflow-hidden">
                                    <div className="relative z-10"><div className="bg-blue-600 p-3 rounded-2xl w-fit mb-10"><BatteryCharging size={24}/></div><button onClick={() => setIsEditingCar(true)} className="text-[10px] font-black uppercase text-zinc-500 underline">Manage Vehicle</button>
                                    <h3 className="text-3xl font-black italic uppercase mt-4">{vehicleInfo.model}</h3><p className="text-xs text-zinc-500 italic mb-8">{vehicleInfo.plate}</p>
                                    <div className="flex gap-8"><div><p className="text-[8px] font-black text-zinc-600 uppercase">Capacity</p><p className="font-black text-sm">{vehicleInfo.batteryCapacity} kWh</p></div><div><p className="text-[8px] font-black text-zinc-600 uppercase">Total Saved</p><p className="font-black text-sm text-green-400">{totalEnergy} kWh</p></div></div></div>
                                    <Zap size={200} className="absolute -right-20 -bottom-20 text-zinc-800 opacity-10 rotate-12"/>
                                </div>
                                <div className="col-span-7 bg-blue-600 p-8 rounded-[40px] shadow-2xl flex flex-col justify-between"><h3 className="text-xl font-black uppercase tracking-widest">Grid Wallet</h3><p className="text-5xl font-black italic">₹ 2,450.00</p><button className="w-full bg-white text-blue-600 py-4 rounded-2xl font-black text-xs uppercase tracking-widest mt-6">Top Up</button></div>
                            </div>
                        </div>
                    </main>
                ) : userRole === 'host' ? (
                    <main className="flex-1 p-10 overflow-y-auto bg-zinc-950">
                        <div className="max-w-7xl mx-auto">
                            <div className="flex justify-between items-start mb-10 text-white">
                                <div><h2 className="text-5xl font-black italic uppercase tracking-tighter">Command Center</h2><span className="bg-blue-600/10 text-blue-500 text-[9px] font-black px-3 py-1 rounded-full border border-blue-500/20 uppercase mt-2 inline-block">ID: GL-HUB-9921</span></div>
                                <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-[32px]"><p className="text-[8px] font-black text-zinc-500 uppercase mb-1">Monthly Revenue</p><p className="text-2xl font-black italic text-green-400">₹ 4,820.00</p></div>
                            </div>
                            <div className="grid grid-cols-12 gap-8 text-white">
                                <div className="col-span-4 bg-zinc-900 border border-zinc-800 p-8 rounded-[40px]">
                                    <h3 className="text-xl font-black uppercase italic mb-8 border-b border-zinc-800 pb-4">Hub Logistics</h3>
                                    <div className="space-y-5">
                                        <div className="space-y-1"><label className="text-[9px] font-black text-zinc-500 uppercase">Hub Name</label><input type="text" defaultValue="ADITI HUB" className="w-full bg-zinc-950 border border-zinc-800 p-4 rounded-2xl text-xs font-bold outline-none text-white"/></div>
                                        <div className="space-y-1"><label className="text-[9px] font-black text-zinc-500 uppercase">Compatibility</label><select className="w-full bg-zinc-950 border border-zinc-800 p-4 rounded-2xl text-xs font-bold outline-none text-white"><option>Car</option><option>Activa</option></select></div>
                                        <button className="w-full bg-blue-600 py-4 rounded-2xl font-black text-[10px] uppercase">Save Configuration</button>
                                    </div>
                                </div>
                                <div className="col-span-8 bg-zinc-900 border border-zinc-800 p-8 rounded-[40px] relative overflow-hidden h-[350px]">
                                    <div className="bg-green-500/10 p-4 rounded-3xl text-green-500 w-fit mb-10"><Zap size={32}/></div>
                                    <h3 className="text-3xl font-black uppercase italic mb-10">Energy Metrics</h3>
                                    <div className="grid grid-cols-3 gap-10"><div><p className="text-zinc-500 text-[10px] font-black uppercase">Voltage</p><p className="text-2xl font-black">230V</p></div><div><p className="text-zinc-500 text-[10px] font-black uppercase">Load</p><p className="text-2xl font-black text-blue-500">7.4 kW</p></div></div>
                                    <ShieldCheck size={280} className="absolute -right-16 -bottom-16 text-zinc-800 opacity-20"/>
                                </div>
                                <div className="col-span-12 bg-zinc-900 border border-zinc-800 rounded-[40px] p-10">
                                    <h3 className="text-2xl font-black italic uppercase mb-8">Session History</h3>
                                    <table className="w-full text-left border-collapse">
                                        <thead><tr className="border-b border-zinc-800 text-[9px] font-black text-zinc-500 uppercase"><th className="pb-4">User</th><th className="pb-4">Vehicle</th><th className="pb-4">Energy</th><th className="pb-4">Revenue</th></tr></thead>
                                        <tbody className="divide-y divide-zinc-800/50">
                                            {hostHistory.map(item => (<tr key={item.id} className="hover:bg-zinc-950 transition-colors"><td className="py-5 font-black text-xs">{item.user}</td><td className="py-5 text-xs text-zinc-400">{item.car}</td><td className="py-5 font-black text-xs">{item.units}</td><td className="py-5 font-black text-xs text-green-400">₹{item.earned}</td></tr>))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </main>
                ) : (
                    <>
                        {view === 'MAP' && (
                            <>
                                <aside className={`w-80 border-r flex flex-col ${darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white'}`}>
                                    <div className="flex p-2 gap-2 border-b border-zinc-800"><button className="flex-1 py-3 text-[10px] font-black uppercase rounded-xl bg-yellow-400 text-black">Nearby Hubs</button></div>
                                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                        {allStations.map(st => (
                                            <div key={st._id} onClick={() => { setSelectedStation(st); setView('NAV_DETAILS'); }} className="p-4 border-2 border-zinc-800 rounded-3xl bg-zinc-800/40 cursor-pointer hover:border-yellow-400 text-white transition-all">
                                                <div className="flex justify-between items-start font-black text-xs uppercase"><span>{st.locationName}</span><span className="text-[8px] text-green-500">Online</span></div>
                                                <div className="mt-3 flex justify-between font-black text-[10px] text-blue-500"><span>₹{st.ratePerBatteryPercent}/%</span><span>{st.distance} km</span></div>
                                            </div>
                                        ))}
                                    </div>
                                </aside>
                                <main className="flex-1 relative">
                                    <MapContainer center={JAIPUR_CENTER} zoom={15} style={{ height: "100%", width: "100%" }}>
                                        <TileLayer url={darkMode ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" : "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"} />
                                        <Marker position={userLocation} icon={userIcon}/><RecenterMap coords={userLocation}/>
                                        {allStations.map(s => <Marker key={s._id} position={[s.location.lat, s.location.lng]} icon={markerIcon}><Popup><button onClick={() => { setSelectedStation(s); setView('NAV_DETAILS'); }} className="bg-yellow-400 text-black px-4 py-2 font-black rounded-lg text-[10px] uppercase">View Hub</button></Popup></Marker>)}
                                    </MapContainer>
                                </main>
                            </>
                        )}
                        {view === 'NAV_DETAILS' && selectedStation && (
                            <div className="absolute inset-0 z-[1002] bg-black/90 flex items-center justify-center p-6 backdrop-blur-sm">
                                <div className="bg-zinc-900 border border-zinc-800 w-full max-w-lg rounded-[40px] p-10 text-white shadow-2xl">
                                    <button onClick={() => setView('MAP')} className="flex items-center gap-2 text-gray-500 font-black text-xs mb-8 hover:text-white"><ChevronLeft size={16}/> Back to Grid</button>
                                    <h2 className="text-4xl font-black italic uppercase mb-6 tracking-tighter">{selectedStation.locationName}</h2>
                                    <div className={`p-4 rounded-2xl flex items-center gap-3 border-2 ${isWithinProximity() ? 'bg-green-500/10 border-green-500/20 text-green-500' : 'bg-red-500/10 border-red-500/20 text-red-500'}`}><MapPin size={18}/><p className="text-[10px] font-black uppercase">{isWithinProximity() ? "Verified at Hub" : "Move Closer to Start"}</p></div>
                                    <div className={`mt-4 p-4 rounded-2xl border-2 ${isLivenessVerified ? 'bg-blue-500/10 border-blue-500/20 text-blue-500' : 'bg-zinc-800 border-zinc-700 text-zinc-400'}`}><div className="flex justify-between items-center"><div className="flex items-center gap-3"><Camera size={18}/><p className="text-[9px] font-black uppercase">Identity Scan</p></div>{!isLivenessVerified && <button onClick={simulateLivenessCheck} className="bg-blue-600 text-white px-4 py-2 rounded-xl text-[8px] font-black uppercase">{isScanning ? "Scanning..." : "Start Scan"}</button>}</div></div>
                                    <button onClick={() => setView('BILLING')} disabled={!isWithinProximity() || !isLivenessVerified} className={`w-full py-4 mt-8 rounded-3xl font-black text-[10px] uppercase transition-all ${isWithinProximity() && isLivenessVerified ? 'bg-yellow-400 text-black' : 'bg-zinc-800 text-zinc-600'}`}>Start Charging</button>
                                </div>
                            </div>
                        )}
                        {view === 'BILLING' && (
                            <div className="absolute inset-0 z-[1003] bg-zinc-950 flex items-center justify-center p-6 text-black">
                                <div className="w-full max-w-5xl bg-white rounded-[50px] overflow-hidden flex shadow-2xl relative">
                                    <button onClick={() => setView('NAV_DETAILS')} className="absolute top-8 left-12 flex items-center gap-2 text-slate-400 font-black text-[10px] uppercase tracking-widest"><ChevronLeft size={18} /> Back</button>
                                    <div className="flex-1 p-16 pt-24 border-r border-slate-100">
                                        <h2 className="text-4xl font-black italic uppercase mb-12 tracking-tighter">Settlement</h2>
                                        <div className="space-y-6">
                                            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                                                <label className="text-[10px] font-black text-slate-400 uppercase mb-2 block ml-1">Initial SOC %</label>
                                                <input type="number" value={batteryBefore} onChange={(e) => setBatteryBefore(e.target.value)} className="w-full bg-transparent font-black text-2xl outline-none" placeholder="0" />
                                            </div>
                                            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                                                <label className="text-[10px] font-black text-slate-400 uppercase mb-2 block ml-1">Final SOC %</label>
                                                <input type="number" value={batteryAfter} onChange={(e) => setBatteryAfter(e.target.value)} className="w-full bg-transparent font-black text-2xl outline-none" placeholder="0" />
                                            </div>
                                            <button onClick={() => setAmountToPay(basePrice)} className="w-full py-5 bg-black text-white rounded-[30px] font-black uppercase text-xs tracking-widest hover:bg-zinc-800 transition-all">Generate Bill</button>
                                        </div>
                                    </div>
                                    <div className="w-[450px] bg-slate-50 p-16 pt-24 flex flex-col justify-between">
                                        <div>
                                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-8 border-b pb-4">Price Distribution</h4>
                                            <div className="space-y-4 mb-10">
                                                <div className="flex justify-between items-center">
                                                    <span className="text-xs font-bold text-slate-500 uppercase">Energy ({parseFloat(batteryAfter || 0) - parseFloat(batteryBefore || 0)}%)</span>
                                                    <span className="text-sm font-black">₹{basePrice.toFixed(2)}</span>
                                                </div>
                                                <div className="flex justify-between items-center text-blue-600">
                                                    <span className="text-xs font-black uppercase">GST (18%)</span>
                                                    <span className="text-sm font-black">+ ₹{gstAmount.toFixed(2)}</span>
                                                </div>
                                            </div>
                                            <div className="bg-black text-white p-10 rounded-[40px] shadow-2xl relative overflow-hidden">
                                                <div className="text-[10px] opacity-40 font-black uppercase mb-1 tracking-widest">Total Payable</div>
                                                <div className="text-5xl font-black italic tracking-tighter">₹ {totalPayable.toFixed(2)}</div>
                                                <Zap size={80} className="absolute -right-4 -bottom-4 opacity-10 rotate-12" />
                                            </div>
                                        </div>
                                        <button onClick={() => setView('PAY_METHODS')} disabled={amountToPay <= 0} className={`w-full py-6 rounded-[30px] font-black uppercase text-xs tracking-widest shadow-xl transition-all ${amountToPay > 0 ? 'bg-blue-600 text-white hover:scale-105 active:scale-95' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}>Confirm Payment</button>
                                    </div>
                                </div>
                            </div>
                        )}
                        {view === 'PAY_METHODS' && (
                            <div className="absolute inset-0 z-[1004] bg-black/95 flex items-center justify-center p-6 backdrop-blur-xl text-white">
                                <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-[50px] p-12 shadow-2xl relative">
                                    <button onClick={() => setView('BILLING')} className="text-zinc-500 font-black text-[10px] mb-10 uppercase tracking-widest hover:text-white transition-colors flex items-center gap-2"><ChevronLeft size={16}/> Back to Bill</button>
                                    <h2 className="text-3xl font-black italic uppercase mb-10 tracking-tighter">Choose Payment</h2>
                                    <div className="space-y-4">
                                        <button onClick={() => handleFinalPayment('UPI')} className="w-full flex items-center gap-5 p-6 bg-zinc-800/50 border border-zinc-700 rounded-3xl hover:border-yellow-400 hover:bg-zinc-800 transition-all group text-left">
                                            <div className="bg-yellow-400 p-3 rounded-2xl text-black group-hover:scale-110 transition-transform"><Smartphone size={24}/></div>
                                            <div><p className="font-black text-sm uppercase">UPI Transfer</p><p className="text-[9px] text-zinc-500 font-bold uppercase">Google Pay, PhonePe, Paytm</p></div>
                                        </button>
                                        <button onClick={() => handleFinalPayment('CARD')} className="w-full flex items-center gap-5 p-6 bg-zinc-800/50 border border-zinc-700 rounded-3xl hover:border-blue-500 hover:bg-zinc-800 transition-all group text-left">
                                            <div className="bg-blue-600 p-3 rounded-2xl text-white group-hover:scale-110 transition-transform"><CreditCard size={24}/></div>
                                            <div><p className="font-black text-sm uppercase">Credit / Debit Card</p><p className="text-[9px] text-zinc-500 font-bold uppercase">Visa, Mastercard, RuPay</p></div>
                                        </button>
                                    </div>
                                    <p className="mt-10 text-[8px] text-zinc-600 font-bold text-center uppercase tracking-[0.2em]">Secure Encryption Active • Protocol GL-25</p>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>

            {showForm && (
                <RegisterHubForm 
                    userLocation={userLocation} 
                    readableAddress={readableAddress} 
                    onClose={() => setShowForm(false)} 
                    onHubRegistered={handleHubRegistered}
                    darkMode={darkMode} 
                />
            )}

            {isEditingCar && (
                <div className="fixed inset-0 z-[2000] bg-black/95 flex items-center justify-center p-6 backdrop-blur-md">
                    <div className="bg-zinc-900 border border-zinc-800 p-10 rounded-[40px] w-full max-w-md text-white shadow-2xl">
                        <h3 className="text-2xl font-black uppercase italic mb-8">Update Fleet</h3>
                        <input type="text" value={vehicleInfo.model} onChange={(e) => setVehicleInfo({...vehicleInfo, model: e.target.value})} className="w-full bg-black border border-zinc-800 p-5 rounded-2xl text-xs font-bold outline-none mb-6 focus:border-blue-500" placeholder="Vehicle Model"/>
                        <div className="flex gap-4">
                            <button onClick={() => setIsEditingCar(false)} className="flex-1 py-4 bg-zinc-800 rounded-2xl font-black text-[10px] uppercase">Cancel</button>
                            <button onClick={() => setIsEditingCar(false)} className="flex-1 py-4 bg-blue-600 rounded-2xl font-black text-[10px] uppercase">Save Vehicle</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}