import React, { useState } from 'react';
import { Zap, ShieldCheck, ArrowRight, Smartphone, User, IdCard, Globe } from 'lucide-react';

export default function AuthPortal({ onLoginSuccess }) {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        aadhaar: '',
        country: 'India',
        age: '',
        licenseNumber: ''
    });

    const handleComplete = () => {
        // Save to local storage for persistence
        localStorage.setItem('gridlock_user', JSON.stringify(formData));
        onLoginSuccess(formData);
    };

    return (
        <div className="fixed inset-0 z-[5000] bg-zinc-950 flex items-center justify-center p-6 overflow-y-auto">
            <div className="w-full max-w-xl bg-zinc-900 border border-zinc-800 rounded-[50px] p-10 shadow-2xl relative overflow-hidden">
                
                {/* Visual Flair */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 rounded-full blur-[100px] -mr-32 -mt-32"></div>

                <div className="relative z-10">
                    <div className="flex items-center gap-4 mb-12">
                        <div className="bg-yellow-400 p-3 rounded-2xl text-black shadow-lg shadow-yellow-400/20">
                            <Zap size={24} fill="currentColor"/>
                        </div>
                        <div>
                            <h1 className="text-3xl font-black italic uppercase tracking-tighter text-white leading-none">Grid-Lock</h1>
                            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] mt-1">Identity Protocol 2026</p>
                        </div>
                    </div>

                    {step === 1 ? (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="space-y-2">
                                <h2 className="text-xl font-black text-white uppercase italic">Basic Credentials</h2>
                                <div className="h-1 w-12 bg-yellow-400 rounded-full"></div>
                            </div>

                            <div className="grid gap-4">
                                <div className="relative">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18}/>
                                    <input type="text" placeholder="Full Name" className="w-full bg-black border border-zinc-800 p-5 pl-12 rounded-3xl text-xs font-bold text-white outline-none focus:border-yellow-400 transition-all" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}/>
                                </div>
                                <div className="relative">
                                    <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18}/>
                                    <input type="tel" placeholder="Mobile Number" className="w-full bg-black border border-zinc-800 p-5 pl-12 rounded-3xl text-xs font-bold text-white outline-none focus:border-yellow-400 transition-all" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})}/>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="relative">
                                        <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18}/>
                                        <input type="text" value={formData.country} readOnly className="w-full bg-zinc-800/50 border border-zinc-800 p-5 pl-12 rounded-3xl text-xs font-bold text-zinc-400 cursor-not-allowed"/>
                                    </div>
                                    <input type="number" placeholder="Age" className="w-full bg-black border border-zinc-800 p-5 rounded-3xl text-xs font-bold text-white outline-none focus:border-yellow-400 transition-all" value={formData.age} onChange={e => setFormData({...formData, age: e.target.value})}/>
                                </div>
                            </div>

                            <button onClick={() => setStep(2)} disabled={!formData.name || !formData.phone} className="w-full bg-white text-black py-5 rounded-[32px] font-black uppercase text-xs tracking-widest mt-6 hover:bg-yellow-400 transition-all active:scale-95 disabled:opacity-50">
                                Verify Legal Status <ArrowRight size={16} className="inline ml-2"/>
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                            <div className="space-y-2">
                                <h2 className="text-xl font-black text-blue-500 uppercase italic">Verification Desk</h2>
                                <div className="h-1 w-12 bg-blue-600 rounded-full"></div>
                            </div>

                            <div className="p-6 bg-blue-600/5 border border-blue-500/20 rounded-[32px] mb-4">
                                <div className="flex items-center gap-3 mb-6 text-blue-400">
                                    <ShieldCheck size={20}/>
                                    <p className="text-[10px] font-black uppercase tracking-widest">Regulatory Security Audit</p>
                                </div>

                                <div className="space-y-4">
                                    <div className="relative">
                                        <IdCard className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18}/>
                                        <input type="password" placeholder="Aadhaar Number (Masked)" className="w-full bg-black border border-zinc-800 p-5 pl-12 rounded-2xl text-xs font-bold text-white outline-none focus:border-blue-500 transition-all" value={formData.aadhaar} onChange={e => setFormData({...formData, aadhaar: e.target.value})}/>
                                    </div>
                                    <div className="relative">
                                        <IdCard className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18}/>
                                        <input type="text" placeholder="Driving License Number" className="w-full bg-black border border-zinc-800 p-5 pl-12 rounded-2xl text-xs font-bold text-white outline-none focus:border-blue-500 transition-all" value={formData.licenseNumber} onChange={e => setFormData({...formData, licenseNumber: e.target.value})}/>
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <button onClick={() => setStep(1)} className="flex-1 py-5 bg-zinc-800 text-white rounded-[32px] font-black uppercase text-[10px] hover:bg-zinc-700 transition-all">Back</button>
                                <button onClick={handleComplete} className="flex-[2] py-5 bg-blue-600 text-white rounded-[32px] font-black uppercase text-[10px] shadow-lg shadow-blue-500/20 hover:bg-blue-500 transition-all">
                                    Initialize Dashboard
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}