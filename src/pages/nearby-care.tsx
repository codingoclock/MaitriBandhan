import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useTranslation } from 'react-i18next';
import {
  MapPin, Phone, Navigation, Search, Hospital,
  Heart, Building2, Clock, Star, Loader2, AlertCircle, Map, AlertTriangle
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';

// ── Fix Leaflet default marker icons (broken in Vite) ──────────────────────
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

// Coloured pin icons for each type
function makeIcon(color: string) {
  return L.divIcon({
    className: '',
    html: `<div style="width:28px;height:28px;border-radius:50% 50% 50% 0;background:${color};border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35);transform:rotate(-45deg)"></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -30],
  });
}

// Function to normalize type to simple category
function normalizeType(type: string): 'hospital' | 'clinic' | 'ngo' {
  const lower = type.toLowerCase();
  if (lower.includes('hospital')) return 'hospital';
  if (lower.includes('clinic') || lower.includes('nursing')) return 'clinic';
  if (lower.includes('ngo')) return 'ngo';
  return 'clinic'; // default
}

const ICONS = {
  hospital: makeIcon('#3b82f6'),
  clinic:   makeIcon('#22c55e'),
  ngo:      makeIcon('#ec4899'),
};

// ── Static realistic Indian care-centre data ───────────────────────────────
interface CareCenter {
  id: string;
  name: string;
  type: string; // Can be 'hospital' | 'clinic' | 'ngo' OR full string like 'Government Hospital'
  address: string;
  phone?: string;
  distance?: number;
  rating?: number;
  isOpen?: boolean;
  isFree: boolean;
  lat: number;
  lng: number;
  city?: string;
  state?: string;
  specialization?: string;
  hasEmergency?: boolean;
}

const STATIC_CENTERS: CareCenter[] = [
  { id: '1',  name: 'जिला महिला अस्पताल',          type: 'hospital', address: 'सिविल लाइन्स, लखनऊ',        phone: '0522-2237411', distance: 1.2, rating: 4.2, isOpen: true,  isFree: true,  lat: 26.8500, lng: 80.9500, city: 'Lucknow', state: 'Uttar Pradesh' },
  { id: '2',  name: 'ममता मातृत्व क्लीनिक',         type: 'clinic',   address: 'हजरतगंज, लखनऊ',             phone: '9876543210',   distance: 2.1, rating: 4.5, isOpen: true,  isFree: false, lat: 26.8600, lng: 80.9400, city: 'Lucknow', state: 'Uttar Pradesh' },
  { id: '3',  name: 'स्नेही NGO मातृत्व देखभाल',    type: 'ngo',      address: 'अलीगंज, लखनऊ',              phone: '9988776655',   distance: 3.4, rating: 4.8, isOpen: true,  isFree: true,  lat: 26.8800, lng: 80.9600, city: 'Lucknow', state: 'Uttar Pradesh' },
  { id: '4',  name: 'KGMU प्रसूति विभाग',           type: 'hospital', address: 'चौक, लखनऊ',                 phone: '0522-2257540', distance: 4.0, rating: 4.6, isOpen: true,  isFree: true,  lat: 26.8400, lng: 80.9300, city: 'Lucknow', state: 'Uttar Pradesh' },
  { id: '5',  name: 'पालना कल्याण समिति',           type: 'ngo',      address: 'गोमती नगर, लखनऊ',           phone: '9123456789',   distance: 5.2, rating: 4.3, isOpen: false, isFree: true,  lat: 26.8700, lng: 80.9900, city: 'Lucknow', state: 'Uttar Pradesh' },
  { id: '6',  name: 'शुभ प्रसव क्लीनिक',            type: 'clinic',   address: 'इंदिरा नगर, लखनऊ',          phone: '9000111222',   distance: 6.1, rating: 4.1, isOpen: true,  isFree: false, lat: 26.9000, lng: 80.9800, city: 'Lucknow', state: 'Uttar Pradesh' },
  { id: '7',  name: 'Safdarjung Hospital',           type: 'hospital', address: 'Ansari Nagar, New Delhi',    phone: '011-26707444', distance: 2.8, rating: 4.4, isOpen: true,  isFree: true,  lat: 28.5672, lng: 77.2100, city: 'New Delhi', state: 'Delhi' },
  { id: '8',  name: 'Janani Maternity Clinic',       type: 'clinic',   address: 'Karol Bagh, New Delhi',      phone: '9811223344',   distance: 3.5, rating: 4.3, isOpen: true,  isFree: false, lat: 28.6520, lng: 77.1900, city: 'New Delhi', state: 'Delhi' },
  { id: '9',  name: 'Snehi Women Welfare NGO',       type: 'ngo',      address: 'Lajpat Nagar, New Delhi',    phone: '9900112233',   distance: 4.2, rating: 4.7, isOpen: true,  isFree: true,  lat: 28.5700, lng: 77.2400, city: 'New Delhi', state: 'Delhi' },
  { id: '10', name: 'KEM Hospital Maternity Ward',   type: 'hospital', address: 'Parel, Mumbai',              phone: '022-24107000', distance: 1.9, rating: 4.5, isOpen: true,  isFree: true,  lat: 18.9980, lng: 72.8420, city: 'Mumbai', state: 'Maharashtra' },
];

// Default fallback location — New Delhi
const DEFAULT_LAT = 28.6139;
const DEFAULT_LNG = 77.2090;

// ── Helper: recenter map when position changes ─────────────────────────────
function MapRecenter({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => { map.setView([lat, lng], 12); }, [lat, lng, map]);
  return null;
}

type FilterType = 'all' | 'hospital' | 'ngo' | 'clinic';

function getTypeIcon(type: string) {
  const normalized = normalizeType(type);
  if (normalized === 'hospital') return Hospital;
  if (normalized === 'ngo') return Heart;
  return Building2;
}
function getTypeLabel(type: string, isHindi: boolean) {
  const normalized = normalizeType(type);
  if (normalized === 'hospital') return isHindi ? 'अस्पताल' : 'Hospital';
  if (normalized === 'ngo') return 'NGO';
  return isHindi ? 'क्लीनिक' : 'Clinic';
}
function getTypeColor(type: string) {
  const normalized = normalizeType(type);
  if (normalized === 'hospital') return { text: 'text-blue-600',  bg: 'bg-blue-100'  };
  if (normalized === 'ngo')      return { text: 'text-pink-600',  bg: 'bg-pink-100'  };
  return                          { text: 'text-green-600', bg: 'bg-green-100' };
}

// ── Main component ─────────────────────────────────────────────────────────
export default function NearbyCare() {
  const { i18n } = useTranslation();
  const isHindi = i18n.language === 'hi';

  const [centers, setCenters]                 = useState<CareCenter[]>(STATIC_CENTERS);
  const [filtered, setFiltered]               = useState<CareCenter[]>(STATIC_CENTERS);
  const [activeFilter, setActiveFilter]       = useState<FilterType>('all');
  const [search, setSearch]                   = useState('');
  const [selected, setSelected]               = useState<CareCenter | null>(null);
  const [loading, setLoading]                 = useState(true);
  const [locationError, setLocationError]     = useState(false);
  const [userLat, setUserLat]                 = useState(DEFAULT_LAT);
  const [userLng, setUserLng]                 = useState(DEFAULT_LNG);
  const [apiError, setApiError]               = useState<string | null>(null);
  const apiFetchedRef                         = useRef(false);

  // Fetch healthcare centers from API
  useEffect(() => {
    const fetchHealthcareCenters = async () => {
      if (apiFetchedRef.current) return; // Prevent double fetch
      apiFetchedRef.current = true;

      try {
        // Try to fetch from API
        const response = await fetch('/api/healthcare/centers?limit=500');
        if (response.ok) {
          const data = await response.json();
          
          // Normalize API response
          if (data.centers && Array.isArray(data.centers)) {
            const apiCenters: CareCenter[] = data.centers.map((center: any) => ({
              id: center.id,
              name: center.name,
              type: normalizeType(center.type), // Normalize type
              address: center.address,
              phone: center.contact,
              isFree: center.isFree || false,
              lat: center.lat,
              lng: center.lng,
              rating: center.rating,
              city: center.city,
              state: center.state,
              specialization: center.specialization,
              hasEmergency: center.hasEmergency,
            }));
            
            // Merge with static data, avoiding duplicates
            const mergedIds = new Set(STATIC_CENTERS.map(c => c.id));
            const newCenters = [
              ...STATIC_CENTERS,
              ...apiCenters.filter(c => !mergedIds.has(c.id))
            ];
            setCenters(newCenters);
          }
        } else {
          console.warn('Failed to load healthcare centers from API');
        }
      } catch (error) {
        console.warn('Error fetching healthcare centers:', error);
        setApiError('Could not load full database, showing available centers');
        // Continue with static data
      }
    };

    fetchHealthcareCenters();
  }, []);

  // Geolocation — just update the map centre; data is always static + API
  useEffect(() => {
    if (!navigator.geolocation) { setLoading(false); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLat(pos.coords.latitude);
        setUserLng(pos.coords.longitude);
        setLoading(false);
      },
      () => {
        setLocationError(true);
        setLoading(false);
      },
      { timeout: 8000 }
    );
  }, []);

  // Filter + search
  useEffect(() => {
    let list = centers;
    if (activeFilter !== 'all') list = list.filter(c => normalizeType(c.type) === activeFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(c =>
        c.name.toLowerCase().includes(q) || 
        c.address.toLowerCase().includes(q) ||
        (c.city && c.city.toLowerCase().includes(q)) ||
        (c.state && c.state.toLowerCase().includes(q))
      );
    }
    setFiltered(list);
  }, [activeFilter, search, centers]);

  const filters: { key: FilterType; labelHi: string; labelEn: string }[] = [
    { key: 'all',      labelHi: 'सभी',      labelEn: 'All'       },
    { key: 'hospital', labelHi: 'अस्पताल',  labelEn: 'Hospitals' },
    { key: 'clinic',   labelHi: 'क्लीनिक',  labelEn: 'Clinics'   },
    { key: 'ngo',      labelHi: 'NGO',      labelEn: 'NGOs'      },
  ];

  // Nearest centre for emergency call button
  const nearest = filtered[0] ?? centers[0];

  return (
    <>
      <title>{isHindi ? 'नज़दीकी देखभाल' : 'Nearby Care'} — MaitriBandhan</title>
      <meta name="description" content="Find nearby maternity hospitals, clinics and NGOs." />

      <div style={{ background: '#FFF5F7' }} className="min-h-screen">
        {/* ── Header ── */}
        <div className="bg-white border-b border-border px-4 py-5 shadow-sm">
          <div className="container mx-auto max-w-5xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <MapPin size={20} className="text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                  {isHindi ? 'नज़दीकी देखभाल केंद्र' : 'Nearby Care Centers'}
                </h1>
                <p className="text-sm text-muted-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                  {isHindi ? 'अस्पताल, क्लीनिक और NGO खोजें' : 'Find hospitals, clinics and NGOs'}
                </p>
              </div>
            </div>

            {/* Search */}
            <div className="relative mb-3">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder={isHindi ? 'नाम या पता खोजें...' : 'Search by name or address...'}
                className="w-full pl-9 pr-4 py-2.5 rounded-2xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all text-sm"
                style={{ fontFamily: "'Hind', sans-serif" }}
              />
            </div>

            {/* Filters */}
            <div className="flex gap-2 overflow-x-auto pb-1 items-center">
              {filters.map(f => (
                <button
                  key={f.key}
                  onClick={() => setActiveFilter(f.key)}
                  className={`px-4 py-1.5 rounded-full text-sm font-semibold shrink-0 transition-all ${
                    activeFilter === f.key
                      ? 'bg-primary text-white shadow-sm'
                      : 'bg-muted text-muted-foreground hover:bg-primary/10'
                  }`}
                  style={{ fontFamily: "'Hind', sans-serif" }}
                >
                  {isHindi ? f.labelHi : f.labelEn}
                </button>
              ))}
              {/* Results count */}
              <div className="ml-auto px-3 py-1.5 rounded-full text-xs text-muted-foreground bg-muted/50" style={{ fontFamily: "'Hind', sans-serif" }}>
                {isHindi ? `${filtered.length} केंद्र` : `${filtered.length} centers`}
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto max-w-5xl px-4 py-6">
          {/* Location error banner */}
          {locationError && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3"
            >
              <AlertCircle size={16} className="text-amber-600 shrink-0" />
              <p className="text-sm text-amber-700" style={{ fontFamily: "'Hind', sans-serif" }}>
                {isHindi
                  ? 'स्थान की अनुमति नहीं मिली। नमूना डेटा दिखाया जा रहा है।'
                  : 'Location access denied. Showing sample data.'}
              </p>
            </motion.div>
          )}

          {/* API Error banner */}
          {apiError && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 flex items-center gap-3 bg-blue-50 border border-blue-200 rounded-2xl px-4 py-3"
            >
              <AlertTriangle size={16} className="text-blue-600 shrink-0" />
              <p className="text-sm text-blue-700" style={{ fontFamily: "'Hind', sans-serif" }}>
                {apiError}
              </p>
            </motion.div>
          )}

          {/* Emergency call strip */}
          {nearest?.phone && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 flex items-center justify-between gap-3 bg-red-50 border border-red-200 rounded-2xl px-4 py-3"
            >
              <div className="flex items-center gap-2">
                <Phone size={15} className="text-red-600 shrink-0" />
                <p className="text-sm font-semibold text-red-700" style={{ fontFamily: "'Hind', sans-serif" }}>
                  {isHindi ? 'आपातकालीन कॉल' : 'Emergency Call'} — {nearest.name}
                </p>
              </div>
              <a
                href={`tel:${nearest.phone}`}
                className="shrink-0 px-4 py-1.5 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700 transition-colors"
                style={{ fontFamily: "'Hind', sans-serif" }}
              >
                📞 {nearest.phone}
              </a>
            </motion.div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
            {/* ── Card list ── */}
            <div className="lg:col-span-2 space-y-3">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-16 gap-3">
                  <Loader2 size={32} className="text-primary animate-spin" />
                  <p className="text-sm text-muted-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                    {isHindi ? 'आपके पास के केंद्र खोज रहे हैं...' : 'Finding centers near you...'}
                  </p>
                </div>
              ) : filtered.length === 0 ? (
                <div className="text-center py-12">
                  <MapPin size={32} className="text-muted-foreground mx-auto mb-2" />
                  <p className="text-muted-foreground text-sm" style={{ fontFamily: "'Hind', sans-serif" }}>
                    {isHindi ? 'कोई केंद्र नहीं मिला' : 'No centers found'}
                  </p>
                </div>
              ) : (
                <AnimatePresence>
                  {filtered.map((center, i) => {
                    const Icon = getTypeIcon(center.type);
                    const colors = getTypeColor(center.type);
                    const isSelected = selected?.id === center.id;

                    return (
                      <motion.div
                        key={center.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: i * 0.05 }}
                        onClick={() => setSelected(isSelected ? null : center)}
                        className={`bg-white rounded-2xl p-4 border cursor-pointer transition-all shadow-sm hover:shadow-md ${
                          isSelected ? 'border-primary ring-2 ring-primary/20' : 'border-border'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`w-10 h-10 rounded-xl ${colors.bg} flex items-center justify-center shrink-0`}>
                            <Icon size={18} className={colors.text} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="font-bold text-foreground text-sm leading-tight" style={{ fontFamily: "'Hind', sans-serif" }}>
                                {center.name}
                              </h3>
                              {center.distance !== undefined && (
                                <span className="text-xs text-muted-foreground shrink-0 font-medium">
                                  {center.distance} km
                                </span>
                              )}
                            </div>

                            <p className="text-xs text-muted-foreground mt-0.5 truncate" style={{ fontFamily: "'Hind', sans-serif" }}>
                              {center.address}
                            </p>

                            <div className="flex items-center gap-2 mt-2 flex-wrap">
                              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${colors.bg} ${colors.text}`}>
                                {getTypeLabel(center.type, isHindi)}
                              </span>
                              {center.isFree && (
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-green-100 text-green-700">
                                  {isHindi ? 'मुफ्त' : 'Free'}
                                </span>
                              )}
                              {center.isOpen !== undefined && (
                                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                                  center.isOpen ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'
                                }`}>
                                  <Clock size={9} />
                                  {center.isOpen ? (isHindi ? 'खुला' : 'Open') : (isHindi ? 'बंद' : 'Closed')}
                                </span>
                              )}
                              {center.rating && (
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 flex items-center gap-1">
                                  <Star size={9} className="fill-amber-500" />
                                  {center.rating}
                                </span>
                              )}
                            </div>

                            {/* Action buttons */}
                            <div className="flex gap-2 mt-3">
                              {center.phone && (
                                <a
                                  href={`tel:${center.phone}`}
                                  onClick={e => e.stopPropagation()}
                                  className="flex items-center gap-1 px-3 py-1.5 bg-primary text-white rounded-xl text-xs font-semibold hover:bg-primary/90 transition-colors"
                                  style={{ fontFamily: "'Hind', sans-serif" }}
                                >
                                  <Phone size={11} />
                                  {isHindi ? 'कॉल करें' : 'Call'}
                                </a>
                              )}
                              <a
                                href={`https://www.google.com/maps/dir/?api=1&destination=${center.lat},${center.lng}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={e => e.stopPropagation()}
                                className="flex items-center gap-1 px-3 py-1.5 bg-muted text-foreground rounded-xl text-xs font-semibold hover:bg-primary/10 hover:text-primary transition-colors"
                                style={{ fontFamily: "'Hind', sans-serif" }}
                              >
                                <Navigation size={11} />
                                {isHindi ? 'रास्ता' : 'Directions'}
                              </a>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}
            </div>

            {/* ── Leaflet Map ── */}
            <div className="lg:col-span-3">
              <div className="sticky top-24 bg-white rounded-3xl border border-border shadow-sm overflow-hidden">
                <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
                  <Map size={16} className="text-primary" />
                  <span className="text-sm font-semibold text-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                    {selected
                      ? selected.name
                      : (isHindi ? 'नक्शा — केंद्र चुनें' : 'Map — Select a center')}
                  </span>
                  {selected && (
                    <button
                      onClick={() => setSelected(null)}
                      className="ml-auto text-xs text-muted-foreground hover:text-primary transition-colors"
                      style={{ fontFamily: "'Hind', sans-serif" }}
                    >
                      {isHindi ? 'सभी दिखाएं' : 'Show all'}
                    </button>
                  )}
                </div>

                {!loading && (
                  <MapContainer
                    center={[userLat, userLng]}
                    zoom={12}
                    style={{ height: '460px', width: '100%' }}
                    scrollWheelZoom={false}
                  >
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    {/* Recenter when user location or selected changes */}
                    <MapRecenter
                      lat={selected ? selected.lat : userLat}
                      lng={selected ? selected.lng : userLng}
                    />

                    {/* User location dot */}
                    <Marker
                      position={[userLat, userLng]}
                      icon={L.divIcon({
                        className: '',
                        html: `<div style="width:16px;height:16px;border-radius:50%;background:#6366f1;border:3px solid #fff;box-shadow:0 0 0 3px rgba(99,102,241,.35)"></div>`,
                        iconSize: [16, 16],
                        iconAnchor: [8, 8],
                      })}
                    >
                      <Popup>
                        <span style={{ fontFamily: "'Hind', sans-serif", fontSize: '13px' }}>
                          {isHindi ? '📍 आपकी वर्तमान स्थिति' : '📍 Your location'}
                        </span>
                      </Popup>
                    </Marker>

                    {/* Care centre markers */}
                    {(selected ? [selected] : filtered).map(center => (
                      <Marker
                        key={center.id}
                        position={[center.lat, center.lng]}
                        icon={ICONS[normalizeType(center.type)]}
                        eventHandlers={{ click: () => setSelected(center) }}
                      >
                        <Popup>
                          <div style={{ fontFamily: "'Hind', sans-serif", minWidth: '180px' }}>
                            <p style={{ fontWeight: 700, fontSize: '13px', marginBottom: '4px' }}>{center.name}</p>
                            <p style={{ fontSize: '11px', color: '#666', marginBottom: '2px' }}>{getTypeLabel(center.type, isHindi)}</p>
                            <p style={{ fontSize: '11px', color: '#555', marginBottom: '6px' }}>{center.address}</p>
                            {center.phone && (
                              <a
                                href={`tel:${center.phone}`}
                                style={{
                                  display: 'inline-flex', alignItems: 'center', gap: '4px',
                                  background: '#e11d48', color: '#fff', borderRadius: '8px',
                                  padding: '4px 10px', fontSize: '11px', fontWeight: 600,
                                  textDecoration: 'none',
                                }}
                              >
                                📞 {center.phone}
                              </a>
                            )}
                          </div>
                        </Popup>
                      </Marker>
                    ))}
                  </MapContainer>
                )}

                {loading && (
                  <div className="h-[460px] flex flex-col items-center justify-center gap-3 bg-muted/30">
                    <Loader2 size={32} className="text-primary animate-spin" />
                    <p className="text-sm text-muted-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                      {isHindi ? 'नक्शा लोड हो रहा है...' : 'Loading map...'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
