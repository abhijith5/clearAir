export const PRESET_CITIES = [
  {
    id: 'delhi',
    name: 'Delhi NCR',
    country: 'India',
    lat: 28.6139,
    lon: 77.209,
    fallback: {
      aqi: 342,
      pm25: 218.4,
      pm10: 312.0,
      no2: 68.5,
      tempC: 11.2,
      windKmh: 4.1,
      humidity: 78,
      inversionRisk: 'Severe',
      bestVentilationWindow: '1:30 PM – 3:30 PM',
    },
  },
  {
    id: 'lahore',
    name: 'Lahore',
    country: 'Pakistan',
    lat: 31.5204,
    lon: 74.3587,
    fallback: {
      aqi: 368,
      pm25: 241.0,
      pm10: 335.0,
      no2: 72.0,
      tempC: 10.5,
      windKmh: 3.4,
      humidity: 82,
      inversionRisk: 'Severe',
      bestVentilationWindow: '2:00 PM – 3:30 PM',
    },
  },
  {
    id: 'slc',
    name: 'Salt Lake City',
    country: 'USA',
    lat: 40.7608,
    lon: -111.891,
    fallback: {
      aqi: 168,
      pm25: 88.5,
      pm10: 112.0,
      no2: 49.0,
      tempC: -2.4,
      windKmh: 5.2,
      humidity: 71,
      inversionRisk: 'High',
      bestVentilationWindow: '1:00 PM – 4:00 PM',
    },
  },
  {
    id: 'beijing',
    name: 'Beijing',
    country: 'China',
    lat: 39.9042,
    lon: 116.4074,
    fallback: {
      aqi: 194,
      pm25: 114.2,
      pm10: 158.0,
      no2: 56.3,
      tempC: 1.8,
      windKmh: 6.0,
      humidity: 64,
      inversionRisk: 'High',
      bestVentilationWindow: '12:30 PM – 3:30 PM',
    },
  },
  {
    id: 'london',
    name: 'London',
    country: 'UK',
    lat: 51.5072,
    lon: -0.1276,
    fallback: {
      aqi: 92,
      pm25: 31.8,
      pm10: 46.5,
      no2: 44.2,
      tempC: 5.4,
      windKmh: 9.5,
      humidity: 84,
      inversionRisk: 'Moderate',
      bestVentilationWindow: '11:30 AM – 3:30 PM',
    },
  },
];

export function getAqiMeta(aqi) {
  if (aqi <= 50) {
    return {
      label: 'Good',
      color: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/25',
      bar: 'bg-emerald-500',
      advice: 'Air is clean. Safe for normal outdoor family activities and natural cross-ventilation.',
    };
  }
  if (aqi <= 100) {
    return {
      label: 'Moderate',
      color: 'text-amber-600 dark:text-amber-300',
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/25',
      bar: 'bg-amber-400',
      advice: 'Acceptable for most, but sensitive groups (asthma, infants) should limit prolonged roadside exertion.',
    };
  }
  if (aqi <= 150) {
    return {
      label: 'Unhealthy for Sensitive Groups',
      color: 'text-orange-600 dark:text-orange-400',
      bg: 'bg-orange-500/10',
      border: 'border-orange-500/25',
      bar: 'bg-orange-500',
      advice: 'Reduce vigorous outdoor play for children and elderly; avoid morning rush-hour traffic corridors.',
    };
  }
  if (aqi <= 200) {
    return {
      label: 'Unhealthy',
      color: 'text-rose-600 dark:text-rose-400',
      bg: 'bg-rose-500/10',
      border: 'border-rose-500/25',
      bar: 'bg-rose-500',
      advice: 'Winter smog buildup active. Keep windows sealed during morning/evening peaks and wear N95/KF94 outdoors.',
    };
  }
  if (aqi <= 300) {
    return {
      label: 'Very Unhealthy',
      color: 'text-purple-600 dark:text-purple-400',
      bg: 'bg-purple-500/10',
      border: 'border-purple-500/25',
      bar: 'bg-purple-500',
      advice: 'Health alert: Move all exercise indoors, run HEPA/DIY purifiers continuously, and eliminate indoor combustion.',
    };
  }
  return {
    label: 'Hazardous Winter Smog',
    color: 'text-red-600 dark:text-red-400',
    bg: 'bg-red-500/10',
    border: 'border-red-500/30',
    bar: 'bg-red-500',
    advice: 'Emergency smog conditions. Seal window gaps, create a clean-air safe room, and avoid all non-essential outdoor travel.',
  };
}

export async function fetchCurrentLocation() {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    throw new Error('Geolocation is not supported by your browser');
  }

  const position = await new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: false,
      timeout: 8000,
      maximumAge: 300000,
    });
  });

  const lat = position.coords.latitude;
  const lon = position.coords.longitude;

  let name = 'Current Location';
  let country = `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`;

  try {
    const geoUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`;
    const res = await fetch(geoUrl);
    if (res.ok) {
      const data = await res.json();
      name = data.city || data.locality || data.principalSubdivision || name;
      const regionParts = [data.principalSubdivision, data.countryName].filter(
        (part) => part && part !== name
      );
      if (regionParts.length > 0) {
        country = regionParts.join(', ');
      }
    }
  } catch {
    // Keep coordinate fallback label if reverse geocoding is unavailable
  }

  return {
    id: 'current-location',
    name,
    country,
    lat,
    lon,
    isCurrent: true,
  };
}

export async function searchLocations(query) {
  if (!query || query.trim().length < 2) return [];
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query.trim())}&count=5&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Location search failed');
  const data = await res.json();
  return (data.results || []).map((item) => ({
    id: `${item.id}`,
    name: item.name,
    country: [item.admin1, item.country].filter(Boolean).join(', '),
    lat: item.latitude,
    lon: item.longitude,
  }));
}

export async function fetchAirQualityForLocation(location, simulateSevereSmog = false) {
  if (simulateSevereSmog) {
    return {
      city: location.name,
      country: location.country,
      aqi: 385,
      pm25: 256.4,
      pm10: 362.0,
      no2: 79.5,
      tempC: 6.2,
      windKmh: 2.8,
      humidity: 86,
      inversionRisk: 'Severe',
      bestVentilationWindow: '1:45 PM – 3:00 PM (Brief only)',
      source: 'Severe Winter Inversion Simulation',
      hourlyAqi: [390, 405, 385, 340, 275, 230, 245, 310, 365, 395],
    };
  }

  try {
    const aqUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${location.lat}&longitude=${location.lon}&current=us_aqi,pm10,pm2_5,nitrogen_dioxide&hourly=us_aqi&timezone=auto&forecast_days=1`;
    const wxUrl = `https://api.open-meteo.com/v1/forecast?latitude=${location.lat}&longitude=${location.lon}&current=temperature_2m,wind_speed_10m,relative_humidity_2m&timezone=auto`;

    const [aqRes, wxRes] = await Promise.all([fetch(aqUrl), fetch(wxUrl)]);
    if (!aqRes.ok || !wxRes.ok) throw new Error('Live API unavailable');

    const aqData = await aqRes.json();
    const wxData = await wxRes.json();

    const aqi = Math.round(aqData.current?.us_aqi ?? location.fallback?.aqi ?? 145);
    const windKmh = Number((wxData.current?.wind_speed_10m ?? 6).toFixed(1));
    const tempC = Number((wxData.current?.temperature_2m ?? 8).toFixed(1));
    const humidity = Math.round(wxData.current?.relative_humidity_2m ?? 72);

    const inversionRisk =
      windKmh < 5 && tempC < 12 ? 'Severe' : windKmh < 9 && tempC < 15 ? 'High' : 'Moderate';

    const hourlyRaw = aqData.hourly?.us_aqi || [];
    const hourlyAqi =
      hourlyRaw.length >= 10
        ? [0, 3, 6, 9, 12, 14, 16, 18, 20, 22].map((idx) => Math.round(hourlyRaw[idx] ?? aqi))
        : [aqi + 20, aqi + 35, aqi + 15, aqi - 10, aqi - 35, aqi - 45, aqi - 25, aqi, aqi + 18, aqi + 28];

    return {
      city: location.name,
      country: location.country,
      aqi,
      pm25: Number((aqData.current?.pm2_5 ?? location.fallback?.pm25 ?? 55).toFixed(1)),
      pm10: Number((aqData.current?.pm10 ?? location.fallback?.pm10 ?? 82).toFixed(1)),
      no2: Number((aqData.current?.nitrogen_dioxide ?? location.fallback?.no2 ?? 38).toFixed(1)),
      tempC,
      windKmh,
      humidity,
      inversionRisk,
      bestVentilationWindow: aqi > 200 ? '1:30 PM – 3:00 PM' : '12:00 PM – 3:30 PM',
      source: 'Live Open-Meteo Telemetry',
      hourlyAqi,
    };
  } catch {
    const fb = location.fallback || {
      aqi: 215,
      pm25: 132.0,
      pm10: 185.0,
      no2: 52.0,
      tempC: 7.5,
      windKmh: 4.5,
      humidity: 76,
      inversionRisk: 'High',
      bestVentilationWindow: '1:00 PM – 3:30 PM',
    };
    return {
      city: location.name,
      country: location.country,
      ...fb,
      source: 'Regional Winter Smog Baseline',
      hourlyAqi: [fb.aqi + 25, fb.aqi + 40, fb.aqi + 20, fb.aqi - 15, fb.aqi - 45, fb.aqi - 55, fb.aqi - 30, fb.aqi, fb.aqi + 20, fb.aqi + 30],
    };
  }
}
