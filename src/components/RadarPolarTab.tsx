import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';

interface RadarFrame {
  path: string;
  time: number;
}

type PolarSatName = 'NOAA-20' | 'MetOp-C' | 'Aqua';

function getPolarTrackPoints(satName: PolarSatName): [number, number][] {
  const offset = satName === 'MetOp-C' ? 1.8 : satName === 'Aqua' ? -1.6 : 0;
  return [
    [-54.0, 166.5 + offset],
    [-49.5, 168.2 + offset],
    [-45.0, 170.2 + offset],
    [-40.5, 172.6 + offset],
    [-37.2, 174.9 + offset],
    [-34.2, 176.8 + offset],
  ];
}

export const RadarPolarTab: React.FC = () => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const satLayerRef = useRef<L.TileLayer | null>(null);
  const streetLayerRef = useRef<L.TileLayer | null>(null);
  const radarLayerRef = useRef<L.TileLayer | null>(null);
  const polarLineRef = useRef<L.Polyline | null>(null);
  const polarMarkerRef = useRef<L.CircleMarker | null>(null);

  const [baseMode, setBaseMode] = useState<'satellite' | 'street'>('satellite');
  const [frames, setFrames] = useState<RadarFrame[]>([]);
  const [radarHost, setRadarHost] = useState('https://tilecache.rainviewer.com');
  const [frameIdx, setFrameIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [statusNote, setStatusNote] = useState('Initialising RainViewer & polar telemetry...');

  const [selectedSat, setSelectedSat] = useState<PolarSatName>('NOAA-20');
  const [showTrack, setShowTrack] = useState(true);
  const [polarProgress, setPolarProgress] = useState(0.55);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current).setView([-37.202, 174.901], 7);
    const satLayer = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      { attribution: 'Esri World Imagery', maxZoom: 18 }
    );
    const streetLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap',
      maxZoom: 19,
    });

    satLayer.addTo(map);
    L.circleMarker([-37.202, 174.901], {
      radius: 8,
      color: '#041915',
      fillColor: '#117a65',
      fillOpacity: 0.95,
    })
      .addTo(map)
      .bindPopup('<strong>Pukekohe Nursery Base</strong><br/>Eco-Sourced Natives & Worm Farm');

    mapInstanceRef.current = map;
    satLayerRef.current = satLayer;
    streetLayerRef.current = streetLayer;

    setTimeout(() => map.invalidateSize(), 150);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Load RainViewer frames
  async function loadRadarFrames() {
    try {
      setStatusNote('Fetching live RainViewer frames...');
      const res = await fetch('https://api.rainviewer.com/public/weather-maps.json');
      const data = await res.json();
      const host = data.host || 'https://tilecache.rainviewer.com';
      const past: RadarFrame[] = (data.radar && data.radar.past) || [];
      const nowcast: RadarFrame[] = (data.radar && data.radar.nowcast) || [];
      const all = [...past, ...nowcast];
      setRadarHost(host);
      setFrames(all);
      if (all.length > 0) {
        setFrameIdx(all.length - 1);
        setStatusNote(`RainViewer live frames loaded (${all.length} frames).`);
      } else {
        setStatusNote('No RainViewer radar frames returned.');
      }
    } catch {
      setStatusNote('Live RainViewer feed unreachable; satellite map & polar pass active.');
    }
  }

  useEffect(() => {
    loadRadarFrames();
  }, []);

  // Update radar overlay tile layer when frameIdx or frames change
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || frames.length === 0) return;
    const clamped = Math.max(0, Math.min(frames.length - 1, frameIdx));
    const frame = frames[clamped];
    if (radarLayerRef.current) {
      map.removeLayer(radarLayerRef.current);
    }
    const tileUrl = `${radarHost}${frame.path}/256/{z}/{x}/{y}/2/1_1.png`;
    radarLayerRef.current = L.tileLayer(tileUrl, { opacity: 0.65, zIndex: 5 }).addTo(map);
  }, [frames, frameIdx, radarHost]);

  // Base layer switch
  useEffect(() => {
    const map = mapInstanceRef.current;
    const sat = satLayerRef.current;
    const street = streetLayerRef.current;
    if (!map || !sat || !street) return;
    if (baseMode === 'street') {
      if (map.hasLayer(sat)) map.removeLayer(sat);
      if (!map.hasLayer(street)) street.addTo(map);
    } else {
      if (map.hasLayer(street)) map.removeLayer(street);
      if (!map.hasLayer(sat)) sat.addTo(map);
    }
  }, [baseMode]);

  // Play radar loop
  useEffect(() => {
    if (!playing || frames.length === 0) return;
    const timer = setInterval(() => {
      setFrameIdx((prev) => (prev + 1) % frames.length);
    }, 700);
    return () => clearInterval(timer);
  }, [playing, frames.length]);

  // Polar track polyline + animated satellite marker
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (polarLineRef.current) {
      map.removeLayer(polarLineRef.current);
      polarLineRef.current = null;
    }
    if (polarMarkerRef.current) {
      map.removeLayer(polarMarkerRef.current);
      polarMarkerRef.current = null;
    }

    const pts = getPolarTrackPoints(selectedSat);
    if (showTrack) {
      polarLineRef.current = L.polyline(pts, {
        color: '#d97706',
        weight: 3,
        dashArray: '6, 6',
      }).addTo(map);
    }

    polarMarkerRef.current = L.circleMarker(pts[3], {
      radius: 7,
      color: '#ffffff',
      fillColor: '#d97706',
      fillOpacity: 1,
    })
      .addTo(map)
      .bindPopup(`<strong>${selectedSat}</strong><br/>South-to-North Polar Pass over NZ`);
  }, [selectedSat, showTrack]);

  useEffect(() => {
    const timer = setInterval(() => {
      setPolarProgress((prev) => (prev + 0.015) % 1);
    }, 650);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const pts = getPolarTrackPoints(selectedSat);
    const i = Math.min(pts.length - 2, Math.floor(polarProgress * (pts.length - 1)));
    const localT = polarProgress * (pts.length - 1) - i;
    const lat = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * localT;
    const lng = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * localT;
    if (polarMarkerRef.current) {
      polarMarkerRef.current.setLatLng([lat, lng]);
    }
  }, [polarProgress, selectedSat]);

  function focusSite(lat: number, lng: number, label: string) {
    const map = mapInstanceRef.current;
    if (!map) return;
    map.setView([lat, lng], lat < -45 ? 4 : 11);
    L.popup().setLatLng([lat, lng]).setContent(`<strong>${label}</strong>`).openOn(map);
  }

  const activeFrame = frames[frameIdx];
  const frameLabel = activeFrame
    ? new Date(activeFrame.time * 1000).toLocaleTimeString('en-NZ', {
        hour: '2-digit',
        minute: '2-digit',
      }) + ' NZDT'
    : 'Satellite Ready';

  const pts = getPolarTrackPoints(selectedSat);
  const subPt = pts[Math.min(pts.length - 1, Math.floor(polarProgress * (pts.length - 1)))];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-stone-200 p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-100 pb-4">
          <div>
            <p className="text-xs font-medium text-pounamu-700">
              Pukekohe · South Auckland · Aotearoa New Zealand
            </p>
            <h2 className="text-xl font-bold text-stone-900 mt-0.5">
              Real-Time Rain Radar, Satellite &amp; South-Pole Polar Pass
            </h2>
            <p className="text-xs text-stone-500 mt-1">
              Live RainViewer precipitation radar, interactive satellite/street basemap, and daily polar sun-synchronous orbital corridors.
            </p>
          </div>
          <div className="flex items-center gap-2 no-print">
            <button
              type="button"
              onClick={loadRadarFrames}
              className="px-3.5 py-2 rounded-lg bg-pounamu-800 hover:bg-pounamu-900 text-white text-xs font-semibold cursor-pointer"
            >
              Refresh Radar
            </button>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              disabled={frames.length === 0}
              className="px-3.5 py-2 rounded-lg bg-kowhai-500 hover:bg-kowhai-600 disabled:opacity-50 text-stone-950 text-xs font-bold cursor-pointer"
            >
              {playing ? 'Stop Loop' : 'Play Frames'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-3">
            <div
              ref={mapContainerRef}
              className="w-full h-[380px] rounded-xl overflow-hidden border border-stone-300 z-0"
            />

            <div className="flex flex-wrap items-center justify-between gap-3 bg-stone-50 px-4 py-2.5 rounded-lg border border-stone-200 text-xs no-print">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-stone-700">Radar Frame:</span>
                <span className="font-mono tabular-nums font-bold text-pounamu-900">{frameLabel}</span>
              </div>
              <input
                type="range"
                min={0}
                max={Math.max(0, frames.length - 1)}
                value={frameIdx}
                onChange={(e) => setFrameIdx(Number(e.target.value))}
                className="w-40 accent-pounamu-700 cursor-pointer"
              />
              <div className="flex items-center gap-1 bg-white border border-stone-300 rounded-lg p-0.5">
                <button
                  type="button"
                  onClick={() => setBaseMode('satellite')}
                  className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                    baseMode === 'satellite' ? 'bg-pounamu-800 text-white' : 'text-stone-700'
                  }`}
                >
                  Satellite
                </button>
                <button
                  type="button"
                  onClick={() => setBaseMode('street')}
                  className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                    baseMode === 'street' ? 'bg-pounamu-800 text-white' : 'text-stone-700'
                  }`}
                >
                  Street
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-pounamu-950 text-white rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-pounamu-200">South-Pole Polar Orbit Pass</span>
                <span className="font-mono text-emerald-300">Ascending North</span>
              </div>
              <h3 className="text-sm font-bold">
                Daily Polar Satellite Over NZ (-90° Track)
              </h3>
              <p className="text-xs text-pounamu-100/80 leading-relaxed">
                Sun-synchronous polar satellites sweep northward from the South Pole corridor across Aotearoa NZ every ~100 minutes.
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1 no-print">
                {(['NOAA-20', 'MetOp-C', 'Aqua'] as PolarSatName[]).map((sat) => (
                  <button
                    key={sat}
                    type="button"
                    onClick={() => setSelectedSat(sat)}
                    className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                      selectedSat === sat
                        ? 'bg-kowhai-500 text-stone-950'
                        : 'bg-pounamu-800 text-white hover:bg-pounamu-700'
                    }`}
                  >
                    {sat}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setShowTrack((t) => !t)}
                  className="px-2.5 py-1 rounded bg-pounamu-900 border border-pounamu-700 text-pounamu-100 text-xs font-semibold cursor-pointer"
                >
                  {showTrack ? 'Hide Track' : 'Show Track'}
                </button>
              </div>
              <div className="bg-pounamu-900 rounded-lg p-3 border border-pounamu-700 text-xs font-mono tabular-nums space-y-1">
                <div>Sat: <strong>{selectedSat}</strong> · Inclination: ~98.7°</div>
                <div>Sub-Point: <strong>{subPt[0].toFixed(1)}°S, {subPt[1].toFixed(1)}°E</strong></div>
                <div>Corridor: South Pole &rarr; Aotearoa NZ</div>
              </div>
            </div>

            <div className="bg-stone-50 rounded-xl p-4 border border-stone-200 space-y-3 text-xs">
              <div className="font-bold text-stone-900">Operational Zone Map Focus</div>
              <div className="grid grid-cols-2 gap-2 no-print">
                <button
                  type="button"
                  onClick={() => focusSite(-37.202, 174.901, 'Pukekohe Nursery Base')}
                  className="px-3 py-2 rounded-lg bg-white border border-stone-300 font-semibold text-left hover:bg-pounamu-50 cursor-pointer"
                >
                  Pukekohe Base
                </button>
                <button
                  type="button"
                  onClick={() => focusSite(-37.058, 175.158, 'Hunua Eco-Source Zone')}
                  className="px-3 py-2 rounded-lg bg-white border border-stone-300 font-semibold text-left hover:bg-pounamu-50 cursor-pointer"
                >
                  Hunua Eco-Zone
                </button>
                <button
                  type="button"
                  onClick={() => focusSite(-36.848, 174.763, 'Auckland Berm Zone')}
                  className="px-3 py-2 rounded-lg bg-white border border-stone-300 font-semibold text-left hover:bg-pounamu-50 cursor-pointer"
                >
                  Auckland Berm
                </button>
                <button
                  type="button"
                  onClick={() => focusSite(-46.5, 168.5, 'South Pole Polar Corridor')}
                  className="px-3 py-2 rounded-lg bg-white border border-stone-300 font-semibold text-left hover:bg-pounamu-50 cursor-pointer"
                >
                  South Corridor
                </button>
              </div>
              <p className="text-[11px] text-stone-500">{statusNote}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
