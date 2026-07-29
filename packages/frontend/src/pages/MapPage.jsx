import { useEffect, useRef, useState } from 'react';
import { fetchLocations } from '../services/analyticsApi';
import { fetchTrialsFromCtGov, computeAnalytics, checkBackend } from '../services/ctgovDirect';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { KNH_COORDS, MAP_TILE_URL } from '../utils/constants';

/**
 * MapPage — route: /map
 * Leaflet map showing trial locations in Kenya.
 */
export default function MapPage() {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const [locations, setLocations] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadLocations() {
      try {
        const backendUp = await checkBackend();
        if (backendUp) {
          const data = await fetchLocations();
          setLocations(data.data || []);
        } else {
          const trials = await fetchTrialsFromCtGov();
          const analytics = computeAnalytics(trials);
          setLocations(analytics.locations.data || []);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadLocations();
  }, []);

  useEffect(() => {
    if (!locations || !mapRef.current || mapInstance.current) return;

    // Dynamic import of Leaflet
    import('leaflet').then((L) => {
      const map = L.map(mapRef.current).setView([KNH_COORDS.lat, KNH_COORDS.lng], 6);

      L.tileLayer(MAP_TILE_URL, {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 18,
        noWrap: true,
      }).addTo(map);

      // KNH marker
      const khnIcon = L.divIcon({
        html: '<div style="background:#1D9E75;width:12px;height:12px;border-radius:50%;box-shadow:0 0 15px 5px rgba(29,158,117,0.8);border:2px solid #fff"></div>',
        className: 'animate-pulse-glow',
        iconSize: [12, 12],
        iconAnchor: [6, 6],
      });

      L.marker([KNH_COORDS.lat, KNH_COORDS.lng], { icon: khnIcon })
        .addTo(map)
        .bindPopup('<div style="background:#0D0D0D;color:#fff;border:1px solid #1D9E75;padding:8px;font-family:monospace"><b>KNH</b><br>HUB [ACTIVE]</div>', {
          className: 'tech-popup'
        });

      // Trial location markers
      locations.forEach((loc) => {
        if (loc.lat && loc.lng) {
          const markerIcon = L.divIcon({
            html: `<div style="background:#378ADD;width:8px;height:8px;border-radius:50%;box-shadow:0 0 10px 3px rgba(55,138,221,0.6)"></div>`,
            className: '',
            iconSize: [8, 8],
            iconAnchor: [4, 4],
          });

          L.marker([loc.lat, loc.lng], { icon: markerIcon })
            .addTo(map)
            .bindPopup(`
              <div style="background:#0D0D0D;color:#fff;border:1px solid #378ADD;padding:8px;font-family:monospace;font-size:11px">
                <b>${loc.facility?.toUpperCase() || 'NODE'}</b><br>
                <span style="color:#7F77DD">${loc.city?.toUpperCase() || 'UNKNOWN'}</span><br>
                <span>TRIALS: ${loc.trialCount}</span>
              </div>
            `, {
              className: 'tech-popup'
            });
        }
      });

      mapInstance.current = map;
    });

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, [locations]);

  if (loading) return <LoadingSpinner fullPage />;

  if (error) {
    return (
      <div className="glass-card p-8 text-center animate-fade-in">
        <p className="text-sm text-[#E24B4A]">{error}</p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in flex-1 w-full flex flex-col bg-[#050505] overflow-hidden relative font-mono text-white selection:bg-[#1D9E75]/30 rounded-3xl">
      
      {/* Top HUD Bar */}
      <div className="absolute top-0 left-0 w-full p-4 border-b border-[#1D9E75]/30 bg-[#000000]/80 backdrop-blur-md z-[1000] flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-4">
          <div className="text-[#1D9E75] font-bold tracking-widest">KCTH GLOBAL TRACK SYS</div>
          <div className="h-4 w-px bg-white/20"></div>
          <div className="text-xs text-[#378ADD] animate-pulse">NETWORK SCANNING...</div>
        </div>
        <div className="flex items-center gap-6 text-xs text-white/50">
          <div>LOC: KNH-01</div>
          <div>SAT: ONLINE</div>
          <div>{new Date().toLocaleTimeString()}</div>
        </div>
      </div>

      {/* Map Container */}
      <div className="flex-1 w-full relative z-[1]">
        <div ref={mapRef} className="absolute inset-0" style={{ filter: 'sepia(1) hue-rotate(120deg) saturate(3) brightness(0.7) contrast(1.2)' }} />
      </div>

      {/* Left HUD Panel */}
      <div className="absolute top-20 left-4 w-64 bottom-24 bg-[#0D0D0D]/90 backdrop-blur-md border border-[#378ADD]/30 rounded-lg z-[1000] p-4 flex flex-col pointer-events-none">
        <div className="text-[10px] text-[#378ADD] uppercase tracking-widest border-b border-[#378ADD]/30 pb-2 mb-4">Tracking Monitor</div>
        
        <div className="space-y-4">
          <div>
            <div className="text-xs text-white/40 mb-1">GLOBAL POSITION</div>
            <div className="text-sm text-white font-bold">{KNH_COORDS.lat.toFixed(4)}, {KNH_COORDS.lng.toFixed(4)}</div>
          </div>
          <div>
            <div className="text-xs text-white/40 mb-1">ACTIVE NODES</div>
            <div className="text-xl text-[#1D9E75] font-bold">{locations?.length || 0}</div>
          </div>
          <div>
            <div className="text-xs text-white/40 mb-1">SYSTEM STATUS</div>
            <div className="text-xs text-white/80 bg-[#1D9E75]/20 px-2 py-1 rounded inline-block border border-[#1D9E75]/50">SECURE ACCESS</div>
          </div>
        </div>
      </div>

      {/* Bottom HUD Panel */}
      <div className="absolute bottom-4 left-4 right-4 h-16 bg-[#0D0D0D]/90 backdrop-blur-md border border-[#7F77DD]/30 rounded-lg z-[1000] p-4 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-8">
          <div>
            <div className="text-[10px] text-white/40">REMOTE ACCESS</div>
            <div className="text-xs text-[#7F77DD]">CONNECTED</div>
          </div>
          <div className="h-8 w-px bg-white/10"></div>
          <div>
            <div className="text-[10px] text-white/40">DATA STREAM</div>
            <div className="text-xs text-white">RX: 45MB / TX: 12MB</div>
          </div>
        </div>
        
        {/* Fake waveform / tech decoration */}
        <div className="flex items-end gap-1 h-full opacity-50">
          {[1,3,2,5,3,1,4,2,6,3,1,4].map((h, i) => (
            <div key={i} className="w-1 bg-[#378ADD]" style={{ height: `${h * 15}%` }}></div>
          ))}
        </div>
      </div>
      
    </div>
  );
}
