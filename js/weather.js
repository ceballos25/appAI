const WEATHER_API = "https://api.open-meteo.com/v1/forecast";
const GEOCODING_API = "https://geocoding-api.open-meteo.com/v1/search";

const WMO_CODES = {
  0: { label: "Cielo despejado", icon: "☀️" },
  1: { label: "Mayormente despejado", icon: "🌤️" },
  2: { label: "Parcialmente nublado", icon: "⛅" },
  3: { label: "Nublado", icon: "☁️" },
  45: { label: "Niebla", icon: "🌫️" },
  48: { label: "Niebla con escarcha", icon: "🌫️" },
  51: { label: "Llovizna ligera", icon: "🌦️" },
  53: { label: "Llovizna moderada", icon: "🌦️" },
  55: { label: "Llovizna intensa", icon: "🌧️" },
  56: { label: "Llovizna helada ligera", icon: "🌧️" },
  57: { label: "Llovizna helada intensa", icon: "🌧️" },
  61: { label: "Lluvia ligera", icon: "🌧️" },
  63: { label: "Lluvia moderada", icon: "🌧️" },
  65: { label: "Lluvia intensa", icon: "🌧️" },
  66: { label: "Lluvia helada ligera", icon: "🌧️" },
  67: { label: "Lluvia helada intensa", icon: "🌧️" },
  71: { label: "Nieve ligera", icon: "🌨️" },
  73: { label: "Nieve moderada", icon: "🌨️" },
  75: { label: "Nieve intensa", icon: "🌨️" },
  77: { label: "Granizo", icon: "🌨️" },
  80: { label: "Chubascos ligeros", icon: "🌦️" },
  81: { label: "Chubascos moderados", icon: "🌧️" },
  82: { label: "Chubascos intensos", icon: "⛈️" },
  85: { label: "Chubascos de nieve ligeros", icon: "🌨️" },
  86: { label: "Chubascos de nieve intensos", icon: "🌨️" },
  95: { label: "Tormenta eléctrica", icon: "⛈️" },
  96: { label: "Tormenta con granizo ligero", icon: "⛈️" },
  99: { label: "Tormenta con granizo intenso", icon: "⛈️" },
};

function getWeatherInfo(code) {
  return WMO_CODES[code] || { label: "Condición desconocida", icon: "🌡️" };
}

function windDirection(degrees) {
  const directions = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];
  const index = Math.round(degrees / 45) % 8;
  return directions[index];
}

function formatDate(dateStr, options) {
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: "America/Bogota",
    ...options,
  }).format(new Date(dateStr));
}

async function fetchWeather(lat, lon) {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    current: [
      "temperature_2m",
      "relative_humidity_2m",
      "apparent_temperature",
      "precipitation",
      "weather_code",
      "wind_speed_10m",
      "wind_direction_10m",
    ].join(","),
    hourly: "temperature_2m,precipitation,weather_code",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum",
    timezone: "America/Bogota",
    forecast_days: "7",
  });

  const response = await fetch(`${WEATHER_API}?${params}`);

  if (!response.ok) {
    throw new Error("No se pudo obtener el pronóstico del clima.");
  }

  return response.json();
}

async function searchColombianCities(query) {
  const params = new URLSearchParams({
    name: query,
    countryCode: "CO",
    count: "8",
    language: "es",
  });

  const response = await fetch(`${GEOCODING_API}?${params}`);

  if (!response.ok) {
    throw new Error("Error al buscar la ciudad.");
  }

  const data = await response.json();
  return data.results || [];
}

function getLocationLabel(lat, lon) {
  const nearest = findNearestColombianCity(lat, lon);
  const distanceText =
    nearest.distanceKm < 1
      ? "menos de 1 km"
      : `${Math.round(nearest.distanceKm)} km`;

  return {
    name: nearest.name,
    region: `${nearest.region} · Ubicación actual (${distanceText})`,
  };
}
