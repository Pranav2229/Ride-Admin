import { useCallback, useEffect, useMemo, useState } from "react";
import { Car, ExternalLink, MapPin, Navigation, RefreshCw, ShieldAlert } from "lucide-react";
import { adminApi, getAdminToken } from "../../services/api";

// Kohima, Nagaland fallback center
const DEFAULT_CENTER = { lat: 25.6751, lng: 94.1086 };

export default function LiveMap({
  drivers: propDrivers,
  rides: propRides,
  onSelectRide,
  compact = false,
}) {
  const [fetchedDrivers, setFetchedDrivers] = useState([]);
  const [fetchedRides, setFetchedRides] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedDriverId, setSelectedDriverId] = useState(null);

  const isControlled = Array.isArray(propDrivers) || Array.isArray(propRides);
  const drivers = useMemo(
    () => (isControlled ? propDrivers || [] : fetchedDrivers),
    [isControlled, propDrivers, fetchedDrivers]
  );
  const rides = useMemo(
    () => (isControlled ? propRides || [] : fetchedRides),
    [isControlled, propRides, fetchedRides]
  );

  const loadLiveMap = useCallback(async () => {
    if (isControlled) return;
    const token = getAdminToken();
    if (!token) return;
    setLoading(true);
    try {
      const res = await adminApi.getLiveMap(token);
      if (res.success && res.data) {
        setFetchedDrivers(res.data.online_drivers || []);
        setFetchedRides(res.data.active_rides || []);
      }
    } catch {
      // Ignore silent polling errors
    } finally {
      setLoading(false);
    }
  }, [isControlled]);

  useEffect(() => {
    if (isControlled) return;
    const kick = setTimeout(loadLiveMap, 0);
    const timer = setInterval(loadLiveMap, 15000);
    return () => {
      clearTimeout(kick);
      clearInterval(timer);
    };
  }, [isControlled, loadLiveMap]);

  const points = useMemo(() => {
    const validDrivers = drivers
      .map((d) => ({
        ...d,
        lat: Number(d.current_latitude),
        lng: Number(d.current_longitude),
      }))
      .filter((d) => Number.isFinite(d.lat) && Number.isFinite(d.lng) && (d.lat !== 0 || d.lng !== 0));

    if (validDrivers.length === 0) {
      return { items: [], center: DEFAULT_CENTER };
    }

    const lats = validDrivers.map((d) => d.lat);
    const lngs = validDrivers.map((d) => d.lng);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    const latSpan = Math.max(0.02, maxLat - minLat);
    const lngSpan = Math.max(0.02, maxLng - minLng);

    const items = validDrivers.map((d) => {
      const x = 12 + ((d.lng - minLng) / lngSpan) * 76;
      const y = 84 - ((d.lat - minLat) / latSpan) * 68;
      return {
        ...d,
        x: Math.min(92, Math.max(8, x)),
        y: Math.min(88, Math.max(10, y)),
      };
    });

    return {
      items,
      center: {
        lat: (minLat + maxLat) / 2,
        lng: (minLng + maxLng) / 2,
      },
    };
  }, [drivers]);

  const selectedDriver = useMemo(
    () => points.items.find((d) => d.id === selectedDriverId) || points.items[0] || null,
    [points.items, selectedDriverId]
  );

  return (
    <div
      style={{
        background: "#0f172a",
        color: "#e2e8f0",
        borderRadius: 14,
        border: "1px solid #1e293b",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          padding: "12px 16px",
          background: "#1e293b",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Navigation size={16} color="#38bdf8" />
          <span style={{ fontWeight: 700, fontSize: 14 }}>
            Live Fleet Radar ({drivers.length} online drivers • {rides.length} active rides)
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <a
            href={`https://www.google.com/maps/@${points.center.lat},${points.center.lng},13z`}
            target="_blank"
            rel="noreferrer"
            style={{
              color: "#38bdf8",
              fontSize: 12,
              textDecoration: "none",
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            Open Region in Google Maps <ExternalLink size={12} />
          </a>
          {!isControlled && (
            <button
              type="button"
              onClick={loadLiveMap}
              disabled={loading}
              style={{
                background: "#334155",
                color: "#f8fafc",
                border: "none",
                borderRadius: 8,
                padding: "5px 10px",
                fontSize: 12,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
              }}
            >
              <RefreshCw size={12} />
              Sync
            </button>
          )}
        </div>
      </div>

      <div
        style={{
          position: "relative",
          height: compact ? 240 : 340,
          background:
            "radial-gradient(circle at 50% 50%, rgba(56,189,248,0.14) 0%, rgba(15,23,42,0.98) 70%), linear-gradient(to right, rgba(148,163,184,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.08) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 36px 36px, 36px 36px",
        }}
      >
        {points.items.length === 0 ? (
          <div
            style={{
              height: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              color: "#94a3b8",
              gap: 6,
              padding: 20,
              textAlign: "center",
            }}
          >
            <MapPin size={24} color="#38bdf8" />
            <div style={{ fontWeight: 600, color: "#cbd5e1" }}>No GPS-active drivers right now</div>
            <div style={{ fontSize: 12 }}>
              Drivers appear here automatically once they go online and emit location updates.
            </div>
          </div>
        ) : (
          points.items.map((d) => {
            const isSelected = selectedDriver?.id === d.id;
            const busy = !d.is_available;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelectedDriverId(d.id)}
                title={`${d.full_name || "Driver"} (${d.vehicle_number || d.vehicle_type || "Cab"})`}
                style={{
                  position: "absolute",
                  left: `${d.x}%`,
                  top: `${d.y}%`,
                  transform: "translate(-50%, -50%)",
                  background: busy ? "#f59e0b" : "#10b981",
                  color: "#0f172a",
                  border: isSelected ? "2px solid #ffffff" : "2px solid #0f172a",
                  borderRadius: 999,
                  padding: "4px 9px",
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  boxShadow: "0 4px 12px rgba(0,0,0,0.45)",
                }}
              >
                <Car size={12} />
                {d.full_name?.split(" ")[0] || `#${d.id}`}
              </button>
            );
          })
        )}

        {rides.length > 0 && (
          <div
            style={{
              position: "absolute",
              left: 12,
              bottom: 12,
              background: "rgba(15, 23, 42, 0.88)",
              border: "1px solid #334155",
              borderRadius: 10,
              padding: "8px 12px",
              fontSize: 12,
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <ShieldAlert size={14} color="#f59e0b" />
            <span>{rides.length} live trip(s) active</span>
            {typeof onSelectRide === "function" && rides[0] && (
              <button
                type="button"
                onClick={() => onSelectRide(rides[0])}
                style={{
                  background: "#0284c7",
                  color: "#fff",
                  border: "none",
                  borderRadius: 6,
                  padding: "3px 8px",
                  fontSize: 11,
                  cursor: "pointer",
                }}
              >
                Inspect Latest
              </button>
            )}
          </div>
        )}
      </div>

      {selectedDriver && (
        <div
          style={{
            padding: "10px 16px",
            background: "#0b1220",
            borderTop: "1px solid #1e293b",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 8,
            fontSize: 12,
          }}
        >
          <div>
            <strong>{selectedDriver.full_name}</strong> ({selectedDriver.phone || "—"}) •{" "}
            {selectedDriver.vehicle_type || "Vehicle"} {selectedDriver.vehicle_number || ""} •{" "}
            <span style={{ color: selectedDriver.is_available ? "#34d399" : "#fbbf24" }}>
              {selectedDriver.is_available ? "Available" : "On Trip"}
            </span>
          </div>
          <a
            href={`https://www.google.com/maps?q=${selectedDriver.lat},${selectedDriver.lng}`}
            target="_blank"
            rel="noreferrer"
            style={{
              color: "#38bdf8",
              textDecoration: "none",
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            {selectedDriver.lat.toFixed(5)}, {selectedDriver.lng.toFixed(5)}{" "}
            <ExternalLink size={12} />
          </a>
        </div>
      )}
    </div>
  );
}
