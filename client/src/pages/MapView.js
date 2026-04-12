/* --- INJECTED CHANGE: IOT STATUS INDICATOR --- */

function StationCard({ st }) {
    // Logic: If lastHeartbeat > 60s ago, it's effectively Offline
    const isActuallyOnline = (new Date() - new Date(st.lastHeartbeat)) < 60000;
    const currentStatus = isActuallyOnline ? st.status : 'Offline';

    const statusColors = {
        Online: 'text-green-500 bg-green-500/10 border-green-500/20',
        Occupied: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
        Faulted: 'text-red-500 bg-red-500/10 border-red-500/20',
        Offline: 'text-zinc-500 bg-zinc-500/10 border-zinc-500/20'
    };

    return (
        <div className={`p-4 border-2 rounded-3xl transition-all ${currentStatus === 'Offline' ? 'opacity-60 grayscale' : ''} ...`}>
            <div className="flex justify-between items-center mb-2">
                <h3 className="font-black text-xs uppercase tracking-tighter">{st.locationName}</h3>
                <span className={`text-[8px] font-black px-2 py-1 rounded-md border flex items-center gap-1 ${statusColors[currentStatus]}`}>
                    <div className={`w-1 h-1 rounded-full animate-pulse ${currentStatus === 'Online' ? 'bg-green-500' : 'bg-current'}`}></div>
                    {currentStatus}
                </span>
            </div>
            {/* ... Rest of card logic ... */}
        </div>
    );
}