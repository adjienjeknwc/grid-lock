import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { BatteryCharging, ArrowRight, Smartphone, CreditCard, Landmark, ChevronLeft, ShieldCheck, Zap, Ticket, CheckCircle2, Download } from 'lucide-react';

export default function Checkout() {
    const { hubId } = useParams();
    const navigate = useNavigate();
    const [step, setStep] = useState('billing'); // billing -> methods -> receipt
    const [soc, setSoc] = useState({ before: '', after: '' });
    const [legalAccepted, setLegalAccepted] = useState(false);
    const [txToken, setTxToken] = useState(null); // 🔑 THE DIGITAL KEY
    
    const rate = 12; 
    const total = (soc.after - soc.before) * rate;
    const [isOvertime, setIsOvertime] = useState(false); // Can be triggered by a real-time check
    
    const calculatePenalty = (scheduledEnd, actualEnd) => {
        const delayMinutes = Math.max(0, (new Date(actualEnd) - new Date(scheduledEnd)) / 60000);
        const penaltyRate = 5; // ₹5 per minute of blocking the driveway
        return Math.floor(delayMinutes * penaltyRate);
    };


    const handleFinalPayment = async (method) => {
        // Generate a unique 6-character Alphanumeric Token
        const secureToken = Math.random().toString(36).substr(2, 6).toUpperCase();
        setTxToken(secureToken);
        
        // Real-world: Here you'd POST to /api/transactions/pay with the token
        setStep('receipt');
    };

    return (
        <div className="flex-1 flex items-center justify-center p-6">
            <div className="w-full max-w-4xl bg-white text-black rounded-[50px] flex shadow-2xl overflow-hidden relative min-h-[600px]">
                
                {step !== 'receipt' && (
                    <button onClick={() => navigate(-1)} className="absolute top-8 left-12 text-slate-400 font-black text-[10px] flex items-center gap-2 hover:text-black transition-colors uppercase">
                        <ChevronLeft size={16}/> Back to Grid
                    </button>
                )}

                {step === 'billing' ? (
                    <>
                        {/* --- Billing Logic (Keep as is) --- */}
                        <div className="flex-1 p-16 pt-24">
                            <h2 className="text-3xl font-black italic uppercase mb-8">Energy Settlement</h2>
                            <div className="space-y-4 mb-8">
                                <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Pre-Charge SOC %</label>
                                    <input type="number" value={soc.before} onChange={(e)=>setSoc({...soc, before: e.target.value})} className="w-full bg-transparent font-black text-2xl outline-none" placeholder="0"/>
                                </div>
                                <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Post-Charge SOC %</label>
                                    <input type="number" value={soc.after} onChange={(e)=>setSoc({...soc, after: e.target.value})} className="w-full bg-transparent font-black text-2xl outline-none" placeholder="0"/>
                                </div>
                            </div>


                            /* --- 🚨 2. Add this inside the right-side column of your billing step --- */
<div className="w-[400px] bg-slate-50 p-12 flex flex-col justify-between border-l border-slate-100">
    <div>
        {/* OVERTIME WARNING BLOCK */}
        {isOvertime && (
            <div className="bg-red-50 border-2 border-red-100 p-5 rounded-[32px] flex items-center gap-4 mb-6 animate-pulse">
                <div className="bg-red-600 p-2 rounded-xl text-white">
                    <Clock size={20}/>
                </div>
                <div>
                    <p className="text-[9px] font-black text-red-600 uppercase tracking-widest">Overtime Warning</p>
                    <p className="text-[11px] font-bold text-red-800">Penalty: ₹5.00 / min incurred</p>
                </div>
            </div>
        )}

        {/* Total Amount Card */}
        <div className="bg-black text-white p-8 rounded-[40px] shadow-xl relative overflow-hidden">
            {/* ... total amount logic ... */}
            <h3 className="text-4xl font-black italic">
                ₹ {total + (isOvertime ? calculatePenalty(startTime, endTime) : 0)}
            </h3>
        </div>
    </div>
    
    {/* ... Confirm & Pay Button ... */}
</div>

                            {/* Liability Waiver */}
                            <div className="p-6 bg-red-50/30 border-2 border-red-100 rounded-[32px]">
                                <div className="flex items-center gap-2 mb-3 text-red-600">
                                    <ShieldCheck size={18}/>
                                    <h3 className="font-black text-[10px] uppercase tracking-widest">Liability Waiver</h3>
                                </div>
                                <div className="h-20 overflow-y-auto text-[9px] text-slate-500 font-bold mb-4">
                                    <p>User accepts all high-voltage risks. Host and Grid-Lock are not liable for battery degradation or property damage during this P2P session.</p>
                                </div>
                                <label className="flex items-center gap-3 cursor-pointer">
                                    <input type="checkbox" checked={legalAccepted} onChange={(e) => setLegalAccepted(e.target.checked)} className="w-4 h-4 rounded accent-red-600" />
                                    <span className="text-[9px] font-black uppercase text-slate-700">Accept Liability Terms</span>
                                </label>
                            </div>
                        </div>

                        <div className="w-[400px] bg-slate-50 p-12 flex flex-col justify-between border-l border-slate-100">
                            <div className="bg-black text-white p-8 rounded-[40px] shadow-xl relative overflow-hidden">
                                <Zap className="absolute -right-6 -bottom-6 opacity-10" size={120}/>
                                <p className="text-[10px] opacity-40 font-black uppercase mb-4 tracking-widest">Payable</p>
                                <h3 className="text-4xl font-black italic">₹ {total > 0 ? total : 0}</h3>
                            </div>
                            <button onClick={() => setStep('methods')} disabled={total <= 0 || !legalAccepted} className="w-full py-6 bg-blue-600 text-white rounded-[28px] font-black uppercase text-xs tracking-widest flex items-center justify-center gap-2 shadow-2xl disabled:opacity-20">
                                Confirm & Pay <ArrowRight size={18}/>
                            </button>
                        </div>
                    </>
                ) : step === 'methods' ? (
                    <div className="w-full p-16 pt-24 text-center">
                        <h2 className="text-4xl font-black italic uppercase mb-2 tracking-tighter">Checkout</h2>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-12">Select Payment Method</p>
                        <div className="grid grid-cols-3 gap-6 max-w-2xl mx-auto">
                            <PaymentCard icon={<Smartphone size={32} className="text-blue-600"/>} title="UPI" desc="Instant" onClick={() => handleFinalPayment('UPI')}/>
                            <PaymentCard icon={<CreditCard size={32} className="text-black"/>} title="Card" desc="Debit/Credit" onClick={() => handleFinalPayment('CARD')}/>
                            <PaymentCard icon={<Landmark size={32} className="text-slate-600"/>} title="Bank" desc="NetBanking" onClick={() => handleFinalPayment('NETBANKING')}/>
                        </div>
                    </div>
                ) : (
                    /* --- 🎟️ NEW: PROFESSIONAL DIGITAL RECEIPT --- */
                    <div className="w-full p-16 flex flex-col items-center justify-center text-center animate-in fade-in zoom-in duration-500">
                        <div className="bg-green-100 p-4 rounded-full text-green-600 mb-6">
                            <CheckCircle2 size={48} />
                        </div>
                        <h2 className="text-4xl font-black italic uppercase mb-2">Payment Successful</h2>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-10">Energy Access Token Generated</p>

                        <div className="bg-slate-50 border-2 border-dashed border-slate-200 p-10 rounded-[40px] w-full max-w-md relative">
                            <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-white rounded-full border-r-2 border-slate-200"></div>
                            <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-white rounded-full border-l-2 border-slate-200"></div>
                            
                            <p className="text-[9px] font-black text-slate-400 uppercase mb-2 tracking-widest">Show this code to the Host</p>
                            <div className="text-5xl font-black tracking-[0.2em] text-blue-600 mb-6 font-mono">
                                {txToken}
                            </div>
                            <div className="flex justify-between items-center pt-6 border-t border-slate-200 border-dashed">
                                <div className="text-left">
                                    <p className="text-[8px] font-black text-slate-400 uppercase">Amount Paid</p>
                                    <p className="text-sm font-black text-black">₹ {total}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[8px] font-black text-slate-400 uppercase">Status</p>
                                    <p className="text-[10px] font-black text-green-600 uppercase italic">Verified</p>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-4 mt-12">
                            <button className="flex items-center gap-2 bg-slate-100 px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-200 transition-all">
                                <Download size={16}/> Save PDF
                            </button>
                            <button onClick={() => navigate('/')} className="bg-black text-white px-10 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-all">
                                Return to Map
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
/* --- ⭐ BEHAVIORAL FEEDBACK UNIT --- */
const [rating, setRating] = useState(0);

return (
    <div className="mt-10 pt-8 border-t border-slate-200 w-full">
        <h4 className="text-[10px] font-black uppercase text-slate-400 mb-4 tracking-[0.2em]">Rate your Experience with Host</h4>
        <div className="flex justify-center gap-3">
            {[1, 2, 3, 4, 5].map((star) => (
                <button 
                    key={star} 
                    onClick={() => setRating(star)}
                    className={`transition-all ${rating >= star ? 'text-yellow-400 scale-110' : 'text-slate-200'}`}
                >
                    <Star size={32} fill={rating >= star ? "currentColor" : "none"} />
                </button>
            ))}
        </div>
        <p className="text-[8px] font-bold text-slate-400 mt-4 italic uppercase">
            Your feedback directly impacts the Host's Hub Visibility.
        </p>
    </div>
);

function PaymentCard({ icon, title, desc, onClick }) {
    return (
        <button 
    onClick={() => window.print()} // Native professional print/save-as-pdf trigger
    className="flex items-center gap-2 bg-slate-100 px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-200 transition-all"
>
    <Download size={16}/> Save PDF Receipt
</button>
    );
}