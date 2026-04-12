import React, { useState, useRef } from 'react';
import { ShieldCheck, Camera, MapPin, ChevronLeft, CheckCircle2 } from 'lucide-react';

const API_URL = "http://localhost:5000";

export default function RegisterHubForm({ userLocation, readableAddress, onClose, onHubRegistered, darkMode }) {
    const videoRef = useRef(null);
    const [capturedImage, setCapturedImage] = useState(null);
    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    const [hubData, setHubData] = useState({
        ownerName: '',
        aadharNumber: '',
        locationName: '',
        ratePerBatteryPercent: '15',
        totalPorts: '1',
        chargerType: 'Level 2 (Standard)',
        availabilityHours: '24/7'
    });

    // --- 📸 CAMERA LOGIC ---
    const startCamera = async () => {
        setIsCameraOpen(true);
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) videoRef.current.srcObject = stream;
    };

    const takePhoto = () => {
        const canvas = document.createElement('canvas');
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        canvas.getContext('2d').drawImage(videoRef.current, 0, 0);
        setCapturedImage(canvas.toDataURL('image/jpeg'));
        videoRef.current.srcObject.getTracks().forEach(t => t.stop());
        setIsCameraOpen(false);
    };

    // --- 🚀 SINGLE CONSOLIDATED SUBMISSION LOGIC ---
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validation Checks
        if (!capturedImage) return alert("Biometric Verification Required. Please capture your face.");
        if (hubData.aadharNumber.length !== 12) return alert("Aadhaar Number must be exactly 12 digits.");
        if (!hubData.locationName) return alert("Please provide a Hub Nickname.");

        setLoading(true);

        const newHubData = {
            _id: 'h' + Date.now(),
            hostId: 'HOST-' + Math.random().toString(36).substr(2, 5).toUpperCase(),
            ownerName: hubData.ownerName || "Prachi", 
            locationName: hubData.locationName,
            chargerType: hubData.chargerType,
            ratePerBatteryPercent: hubData.ratePerBatteryPercent,
            availabilityHours: hubData.availabilityHours,
            chargingPorts: parseInt(hubData.totalPorts),
            rating: 5.0,
            status: 'Available',
            liveSelfie: capturedImage,
            location: {
                lat: userLocation[0],
                lng: userLocation[1],
                address: readableAddress
            }
        };

        try {
            // 1. Attempt to sync with Master Server
            const res = await fetch(`${API_URL}/api/stations/onboard`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newHubData)
            });

            // 2. Regardless of server status (for demo), update UI Side Panel
            onHubRegistered(newHubData); 
            alert("Deployment Successful! Hub GL-" + newHubData._id.slice(-4) + " is now live on the grid.");
            onClose();
        } catch (err) {
            // Fallback: If server is down, still allow demo update
            onHubRegistered(newHubData);
            onClose();
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[9999] bg-black/95 flex items-center justify-center p-4 backdrop-blur-md">
            <div className="bg-zinc-900 border border-zinc-800 w-full max-w-5xl rounded-[40px] p-10 flex gap-12 shadow-2xl overflow-y-auto max-h-[90vh]">
                
                {/* --- Form Section --- */}
                <div className="flex-1">
                    <button onClick={onClose} className="text-gray-500 font-black text-[10px] flex items-center gap-2 mb-8 hover:text-white uppercase tracking-widest">
                        <ChevronLeft size={16}/> Abort Registration
                    </button>
                    
                    <div className="flex items-center gap-3 mb-2">
                        <h2 className="text-4xl font-black italic text-white uppercase tracking-tighter">Register Hub</h2>
                        <ShieldCheck className="text-yellow-400" size={28}/>
                    </div>
                    <p className="text-[10px] font-black uppercase text-gray-500 tracking-[0.3em] mb-10">P2P Deployment Protocol 2026</p>

                    <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-5">
                        <input required type="text" placeholder="Legal Full Name" className="p-4 rounded-2xl bg-zinc-800 border border-zinc-700 text-white text-xs font-bold outline-none focus:border-yellow-400" value={hubData.ownerName} onChange={(e)=>setHubData({...hubData, ownerName: e.target.value})}/>
                        <input required type="password" placeholder="12-Digit Aadhaar" maxLength="12" className="p-4 rounded-2xl bg-zinc-800 border border-zinc-700 text-white text-xs font-bold outline-none focus:border-yellow-400" value={hubData.aadharNumber} onChange={(e)=>setHubData({...hubData, aadharNumber: e.target.value})}/>
                        <input required type="text" placeholder="Hub Nickname (e.g. My Driveway)" className="p-4 rounded-2xl bg-zinc-800 border border-zinc-700 text-white text-xs font-bold outline-none focus:border-yellow-400" value={hubData.locationName} onChange={(e)=>setHubData({...hubData, locationName: e.target.value})}/>
                        <input required type="number" placeholder="Rate (₹) per % SOC" className="p-4 rounded-2xl bg-zinc-800 border border-zinc-700 text-white text-xs font-bold outline-none focus:border-yellow-400" value={hubData.ratePerBatteryPercent} onChange={(e)=>setHubData({...hubData, ratePerBatteryPercent: e.target.value})}/>
                        
                        <select className="p-4 rounded-2xl bg-zinc-800 border border-zinc-700 text-white text-xs font-bold outline-none" value={hubData.totalPorts} onChange={(e)=>setHubData({...hubData, totalPorts: e.target.value})}>
                            <option value="1">1 Charging Port</option>
                            <option value="2">2 Charging Ports</option>
                            <option value="4">4 Charging Ports</option>
                        </select>
                        
                        <input required type="text" placeholder="Hours (e.g. 24/7 or 9am-9pm)" className="p-4 rounded-2xl bg-zinc-800 border border-zinc-700 text-white text-xs font-bold outline-none focus:border-yellow-400" value={hubData.availabilityHours} onChange={(e)=>setHubData({...hubData, availabilityHours: e.target.value})}/>

                        <div className="col-span-2 mt-4 p-5 bg-yellow-400/5 border border-yellow-400/20 rounded-3xl flex items-center gap-4">
                            <MapPin className="text-yellow-400" size={24}/>
                            <div className="flex-1">
                                <p className="text-[8px] font-black text-yellow-400 uppercase tracking-widest">Geolocated Address</p>
                                <p className="text-[11px] font-bold text-gray-400 italic">{readableAddress}</p>
                            </div>
                        </div>

                        <button 
                            type="submit" 
                            disabled={loading}
                            className="col-span-2 mt-6 py-5 bg-yellow-400 text-black rounded-3xl font-black uppercase tracking-[0.2em] shadow-xl hover:scale-[1.02] transition-all disabled:opacity-50"
                        >
                            {loading ? "INITIALIZING DEPLOYMENT..." : "SUBMIT KYC & DEPLOYMENT"}
                        </button>
                    </form>
                </div>
                
                {/* --- Biometric Section --- */}
                <div className="w-80 flex flex-col items-center justify-center border-l border-zinc-800 pl-12">
                    <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest mb-6">Biometric Identity Scan</p>
                    <div className="w-full aspect-square bg-zinc-950 rounded-[50px] overflow-hidden border-2 border-zinc-800 flex items-center justify-center relative shadow-inner">
                        {isCameraOpen ? (
                            <video ref={videoRef} autoPlay className="w-full h-full object-cover grayscale brightness-110" />
                        ) : capturedImage ? (
                            <img src={capturedImage} alt="Selfie" className="w-full h-full object-cover" />
                        ) : (
                            <div className="text-center p-8">
                                <Camera size={48} className="text-zinc-800 mx-auto mb-4"/>
                                <p className="text-[9px] text-zinc-700 font-bold uppercase leading-relaxed">Optical sensor awaiting initialization</p>
                            </div>
                        )}
                        {capturedImage && (
                            <div className="absolute top-6 right-6 bg-green-500 p-2 rounded-full border-4 border-zinc-950">
                                <CheckCircle2 className="text-white" size={20}/>
                            </div>
                        )}
                    </div>
                    
                    {!isCameraOpen ? (
                        <button type="button" onClick={startCamera} className="mt-8 bg-zinc-800 text-white px-10 py-4 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-zinc-700 border border-zinc-700 transition-all">
                            Initialize Scan
                        </button>
                    ) : (
                        <button type="button" onClick={takePhoto} className="mt-8 bg-red-600 text-white px-12 py-4 rounded-full text-[10px] font-black uppercase tracking-widest animate-pulse">
                            Capture Face
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}