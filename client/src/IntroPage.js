import React from 'react';
import { Zap, ArrowRight, ShieldCheck, Globe, Cpu } from 'lucide-react';

export default function IntroPage({ onEnter }) {
    return (
        <div className="fixed inset-0 z-[6000] bg-zinc-950 flex flex-col text-white overflow-hidden font-sans">
            {/* --- 🌌 CINEMATIC BACKGROUND --- */}
            <div className="absolute inset-0 opacity-30 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600 rounded-full blur-[140px] animate-pulse"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-yellow-400 rounded-full blur-[140px] animate-pulse delay-1000"></div>
                {/* Grid Overlay Effect */}
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"></div>
            </div>

            {/* --- ⚡ HEADER --- */}
            <nav className="relative z-10 p-10 flex justify-between items-center">
            <button 
    onClick={onEnter} 
    className="text-[10px] font-black uppercase tracking-[0.3em] bg-white/5 border border-white/10 px-6 py-3 rounded-full hover:bg-white hover:text-black transition-all"
>
    Login
</button>
                <div className="flex items-center gap-3">
                    <div className="bg-yellow-400 p-2.5 rounded-2xl text-black shadow-2xl shadow-yellow-400/20">
                        <Zap size={28} fill="currentColor"/>
                    </div>
                    <h1 className="text-3xl font-black italic uppercase tracking-tighter">Grid-Lock</h1>
                </div>
                <div className="hidden md:flex gap-10 text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500">
                    <span className="hover:text-blue-500 cursor-pointer transition-all">P2P Protocol</span>
                    <span className="hover:text-blue-500 cursor-pointer transition-all">Verification</span>
                    <span className="hover:text-blue-500 cursor-pointer transition-all">Smart Grid</span>
                </div>
            </nav>

            {/* --- 🚀 MAIN HERO CONTENT --- */}
            <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-center">
                <div className="space-y-8 max-w-5xl">
                    <div className="inline-flex items-center gap-3 px-4 py-2 bg-zinc-900/50 border border-zinc-800 rounded-full backdrop-blur-md animate-in fade-in zoom-in duration-700">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                        </span>
                        <p className="text-blue-500 font-black text-[9px] uppercase tracking-[0.4em]">System Status: Ready for Deployment</p>
                    </div>

                    <h2 className="text-7xl md:text-9xl font-black italic uppercase tracking-tighter leading-[0.85] animate-in fade-in slide-in-from-bottom-8 duration-1000">
                        Decentralizing <br/> 
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 via-zinc-100 to-yellow-400">
                            The Energy Grid.
                        </span>
                    </h2>

                    <p className="text-zinc-400 text-lg md:text-xl font-medium max-w-2xl mx-auto leading-relaxed animate-in fade-in slide-in-from-bottom-10 duration-1000 delay-300">
                        Join India's most secure P2P EV charging ecosystem. 
                        Turn your driveway into a revenue-generating hub.
                    </p>

                    <div className="flex flex-col md:row items-center justify-center gap-6 pt-12 animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-500">
                        <button 
                            onClick={onEnter}
                            className="group relative bg-white text-black px-12 py-6 rounded-[28px] font-black uppercase text-sm tracking-widest hover:bg-yellow-400 transition-all active:scale-95 shadow-[0_0_50px_rgba(255,255,255,0.15)]"
                        >
                            Launch Terminal <ArrowRight size={20} className="inline ml-2 group-hover:translate-x-2 transition-transform"/>
                        </button>
                        
                        <div className="flex gap-8 mt-4">
                            <div className="flex items-center gap-2 text-zinc-500">
                                <ShieldCheck size={16} className="text-blue-500"/>
                                <span className="text-[9px] font-black uppercase tracking-widest">Biometric Secured</span>
                            </div>
                            <div className="flex items-center gap-2 text-zinc-500">
                                <Cpu size={16} className="text-yellow-500"/>
                                <span className="text-[9px] font-black uppercase tracking-widest">IoT Integrated</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="flex flex-col md:row items-center justify-center gap-6 pt-12 animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-500">
    <button 
        onClick={onEnter}
        className="group relative bg-white text-black px-12 py-6 rounded-[28px] font-black uppercase text-sm tracking-widest hover:bg-yellow-400 transition-all active:scale-95 shadow-[0_0_50px_rgba(255,255,255,0.15)]"
    >
        Launch Terminal <ArrowRight size={20} className="inline ml-2 group-hover:translate-x-2 transition-transform"/>
    </button>
</div>
            </main>

            {/* --- 📊 REAL-TIME METRICS FOOTER --- */}
            <footer className="relative z-10 p-12 border-t border-zinc-900/50 bg-zinc-950/80 backdrop-blur-xl grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="text-center group cursor-default">
                    <p className="text-[9px] font-black text-zinc-600 uppercase tracking-[0.3em] mb-2 group-hover:text-blue-500 transition-colors">Active Grid Hubs</p>
                    <p className="text-3xl font-black italic tracking-tighter text-blue-500">2,480+</p>
                </div>
                <div className="text-center border-y md:border-y-0 md:border-x border-zinc-900 py-6 md:py-0">
                    <p className="text-[9px] font-black text-zinc-600 uppercase tracking-[0.3em] mb-2 group-hover:text-green-500 transition-colors">CO2 Compensated</p>
                    <p className="text-3xl font-black italic tracking-tighter text-green-400">12.4 Tons</p>
                </div>
                <div className="text-center group cursor-default">
                    <p className="text-[9px] font-black text-zinc-600 uppercase tracking-[0.3em] mb-2 group-hover:text-yellow-500 transition-colors">Network Reliability</p>
                    <p className="text-3xl font-black italic tracking-tighter text-yellow-400">99.98%</p>
                </div>
            </footer>
        </div>
    );
}