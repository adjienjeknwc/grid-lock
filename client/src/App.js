// Change the URL at the top for easy switching
const API_URL = "https://grid-lock-api.onrender.com";

// ... Inside your handleLocateMe function ...
const handleLocateMe = () => {
    if (!navigator.geolocation) { 
        alert("Geolocation not supported."); 
        return; 
    }
    
    setUserAddress("Detecting...");
    
    const options = { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 };

    navigator.geolocation.getCurrentPosition(
        (position) => {
            const { latitude, longitude } = position.coords;
            setUserLocation({ lat: latitude, lng: longitude });
            setUserAddress("Location Detected ✅");
            
            const withDist = stations.map(s => ({ 
                ...s, 
                distance: getDistance(latitude, longitude, s.location.lat, s.location.lng) 
            }));
            setNearestStations(withDist.sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance)).slice(0, 3));
        }, 
        async (error) => {
            console.warn("GPS Failed, triggering Fallback...");
            // TRIGGER THE FALLBACK
            try {
                const res = await fetch(`${API_URL}/api/auto-locate`);
                const data = await res.json();
                setUserLocation(data.location);
                setUserAddress(`${data.city} (Auto-Detected)`);
            } catch (fallbackErr) {
                setUserAddress("Location Unavailable");
                alert("Please enable GPS permissions in browser settings.");
            }
        }, 
        options
    );
};