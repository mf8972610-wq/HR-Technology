export interface SavedWeatherLocation {
  name: string;
  fullAddress?: string;
  lat: number;
  lon: number;
  accuracyMeters?: number;
  isLiveGps?: boolean;
  updatedAt?: number;
}

export type LocationMode = "live-gps" | "manual";

const LOCATION_STORAGE_KEY = "weatherLocation";
const LOCATION_MODE_KEY = "weatherLocationMode";

export const DEFAULT_FALLBACK_LOCATION: SavedWeatherLocation = {
  name: "Dhaka, Bangladesh",
  fullAddress: "Dhaka, Bangladesh",
  lat: 23.8103,
  lon: 90.4125,
  isLiveGps: false,
};

export function getSavedLocation(): SavedWeatherLocation {
  try {
    const raw = localStorage.getItem(LOCATION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (
        parsed &&
        typeof parsed.lat === "number" &&
        typeof parsed.lon === "number" &&
        typeof parsed.name === "string"
      ) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage parse error
  }
  return DEFAULT_FALLBACK_LOCATION;
}

export function getSavedLocationMode(): LocationMode {
  const saved = localStorage.getItem(LOCATION_MODE_KEY);
  return saved === "manual" ? "manual" : "live-gps";
}

export function persistAndBroadcastLocation(
  loc: SavedWeatherLocation,
  mode: LocationMode
): void {
  const normalized: SavedWeatherLocation = {
    ...loc,
    isLiveGps: mode === "live-gps",
    updatedAt: Date.now(),
  };
  localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(normalized));
  localStorage.setItem(LOCATION_MODE_KEY, mode);
  window.dispatchEvent(
    new CustomEvent("weatherLocationChanged", { detail: { location: normalized, mode } })
  );
}

export function distanceInMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Reverse geocodes exact latitude/longitude to street/neighborhood/village + city level
 */
export async function reverseGeocodeExact(
  lat: number,
  lon: number
): Promise<{ name: string; fullAddress: string }> {
  // 1. Try OpenStreetMap Nominatim (zoom=18 gives exact street / neighbourhood / village / mohalla)
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1&accept-language=en`
    );
    if (res.ok) {
      const data = await res.json();
      const addr = data?.address || {};
      const microArea =
        addr.neighbourhood ||
        addr.suburb ||
        addr.quarter ||
        addr.hamlet ||
        addr.village ||
        addr.road ||
        addr.residential ||
        addr.commercial ||
        addr.town ||
        "";
      const cityArea =
        addr.city ||
        addr.town ||
        addr.municipality ||
        addr.county ||
        addr.state_district ||
        addr.state ||
        "";
      const country = addr.country || "";

      const parts = [microArea, cityArea]
        .filter(Boolean)
        .filter((v, idx, arr) => arr.indexOf(v) === idx);

      const shortName =
        parts.length > 0
          ? parts.join(", ")
          : data?.name || country || `${lat.toFixed(4)}, ${lon.toFixed(4)}`;

      const fullAddress =
        data?.display_name || [microArea, cityArea, country].filter(Boolean).join(", ") || shortName;

      return { name: shortName, fullAddress };
    }
  } catch {
    // Fallback below
  }

  // 2. Fallback: BigDataCloud client reverse geocoder
  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`
    );
    if (res.ok) {
      const data = await res.json();
      const locality = data.locality || "";
      const city = data.city || data.principalSubdivision || "";
      const country = data.countryName || "";
      const parts = [locality, city]
        .filter(Boolean)
        .filter((v, idx, arr) => arr.indexOf(v) === idx);
      const shortName =
        parts.length > 0
          ? parts.join(", ")
          : country || `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
      const fullAddress = [locality, city, country].filter(Boolean).join(", ") || shortName;
      return { name: shortName, fullAddress };
    }
  } catch {
    // Final coordinate fallback
  }

  const coordLabel = `${lat.toFixed(4)}°, ${lon.toFixed(4)}°`;
  return { name: coordLabel, fullAddress: coordLabel };
}

/**
 * Searches ANY place in the world (street, village, union, upazila, city, country, or "lat, lon")
 * Supports Bengali & English queries.
 */
export async function searchAnyLocation(query: string): Promise<SavedWeatherLocation[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  // Direct "lat, lon" coordinate support
  const coordMatch = trimmed.match(
    /^(-?\d+(?:\.\d+)?)\s*[,\s]\s*(-?\d+(?:\.\d+)?)$/
  );
  if (coordMatch) {
    const lat = parseFloat(coordMatch[1]);
    const lon = parseFloat(coordMatch[2]);
    if (!isNaN(lat) && !isNaN(lon) && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180) {
      const rev = await reverseGeocodeExact(lat, lon);
      return [
        {
          name: rev.name,
          fullAddress: `${rev.fullAddress} (${lat.toFixed(5)}, ${lon.toFixed(5)})`,
          lat,
          lon,
          isLiveGps: false,
        },
      ];
    }
  }

  const results: SavedWeatherLocation[] = [];

  const [nominatimSettled, openMeteoSettled] = await Promise.allSettled([
    fetch(
      `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=8&accept-language=bn,en&q=${encodeURIComponent(
        trimmed
      )}`
    ).then((r) => (r.ok ? r.json() : [])),
    fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        trimmed
      )}&count=6&language=en&format=json`
    ).then((r) => (r.ok ? r.json() : { results: [] })),
  ]);

  if (nominatimSettled.status === "fulfilled" && Array.isArray(nominatimSettled.value)) {
    for (const item of nominatimSettled.value) {
      const lat = parseFloat(item.lat);
      const lon = parseFloat(item.lon);
      if (isNaN(lat) || isNaN(lon)) continue;
      const addr = item.address || {};
      const primary =
        item.name ||
        addr.neighbourhood ||
        addr.suburb ||
        addr.village ||
        addr.town ||
        addr.city ||
        addr.county ||
        "";
      const secondary =
        addr.city ||
        addr.town ||
        addr.state_district ||
        addr.state ||
        addr.country ||
        "";
      const nameParts = [primary, secondary]
        .filter(Boolean)
        .filter((v, idx, arr) => arr.indexOf(v) === idx);
      const shortName =
        nameParts.join(", ") || (item.display_name ? String(item.display_name).split(",")[0] : trimmed);

      results.push({
        name: shortName,
        fullAddress: item.display_name || shortName,
        lat,
        lon,
        isLiveGps: false,
      });
    }
  }

  if (
    openMeteoSettled.status === "fulfilled" &&
    Array.isArray(openMeteoSettled.value?.results)
  ) {
    for (const item of openMeteoSettled.value.results) {
      const lat = Number(item.latitude);
      const lon = Number(item.longitude);
      if (isNaN(lat) || isNaN(lon)) continue;

      const isDuplicate = results.some(
        (existing) => distanceInMeters(existing.lat, existing.lon, lat, lon) < 1500
      );
      if (isDuplicate) continue;

      const adminParts = [item.name, item.admin2, item.admin1, item.country]
        .filter(Boolean)
        .filter((v, idx, arr) => arr.indexOf(v) === idx);

      results.push({
        name: [item.name, item.admin1 || item.country].filter(Boolean).join(", "),
        fullAddress: adminParts.join(", "),
        lat,
        lon,
        isLiveGps: false,
      });
    }
  }

  return results.slice(0, 10);
}

export interface ResolvedGeolocationPosition extends GeolocationPosition {
  isApproximateIp?: boolean;
}

async function getIpFallbackPosition(): Promise<ResolvedGeolocationPosition> {
  // 1. Primary HTTPS IP lookup (CORS-friendly)
  try {
    const res = await fetch("https://ipwho.is/");
    if (res.ok) {
      const data = await res.json();
      const lat = Number(data?.latitude);
      const lon = Number(data?.longitude);
      if (data?.success !== false && !isNaN(lat) && !isNaN(lon)) {
        return {
          isApproximateIp: true,
          timestamp: Date.now(),
          toJSON() {
            return this;
          },
          coords: {
            latitude: lat,
            longitude: lon,
            accuracy: 5000,
            altitude: null,
            altitudeAccuracy: null,
            heading: null,
            speed: null,
            toJSON() {
              return this;
            },
          },
        };
      }
    }
  } catch {
    // Try secondary fallback below
  }

  // 2. Secondary HTTPS IP lookup
  const res2 = await fetch("https://get.geojs.io/v1/ip/geo.json");
  if (res2.ok) {
    const data2 = await res2.json();
    const lat = Number(data2?.latitude);
    const lon = Number(data2?.longitude);
    if (!isNaN(lat) && !isNaN(lon)) {
      return {
        isApproximateIp: true,
        timestamp: Date.now(),
        toJSON() {
          return this;
        },
        coords: {
          latitude: lat,
          longitude: lon,
          accuracy: 5000,
          altitude: null,
          altitudeAccuracy: null,
          heading: null,
          speed: null,
          toJSON() {
            return this;
          },
        },
      };
    }
  }

  throw new Error("Could not determine location from GPS or network.");
}

/**
 * Acquires current real-time exact GPS position (High Accuracy first, then network fallback, then IP fallback for desktop apps)
 */
export function getExactCurrentPosition(): Promise<ResolvedGeolocationPosition> {
  return new Promise((resolve, reject) => {
    const fallbackToIp = () => {
      getIpFallbackPosition()
        .then((pos) => resolve(pos))
        .catch((err) => reject(err));
    };

    if (typeof navigator === "undefined" || !navigator.geolocation) {
      fallbackToIp();
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => resolve(pos),
      () => {
        // Retry with network-level positioning if hardware GPS times out on desktop
        navigator.geolocation.getCurrentPosition(
          (posFallback) => resolve(posFallback),
          () => {
            // Final desktop/Electron fallback via approximate IP location
            fallbackToIp();
          },
          { enableHighAccuracy: false, timeout: 8000, maximumAge: 15000 }
        );
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
    );
  });
}
