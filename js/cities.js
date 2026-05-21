const COLOMBIAN_CITIES = [
  { name: "Bogotá", lat: 4.711, lon: -74.0721, region: "Cundinamarca" },
  { name: "Medellín", lat: 6.2476, lon: -75.5658, region: "Antioquia" },
  { name: "Cali", lat: 3.4516, lon: -76.532, region: "Valle del Cauca" },
  { name: "Barranquilla", lat: 10.9685, lon: -74.7813, region: "Atlántico" },
  { name: "Cartagena", lat: 10.391, lon: -75.4794, region: "Bolívar" },
  { name: "Bucaramanga", lat: 7.1193, lon: -73.1227, region: "Santander" },
  { name: "Pereira", lat: 4.8133, lon: -75.6961, region: "Risaralda" },
  { name: "Santa Marta", lat: 11.2408, lon: -74.199, region: "Magdalena" },
  { name: "Ibagué", lat: 4.4389, lon: -75.2322, region: "Tolima" },
  { name: "Manizales", lat: 5.0703, lon: -75.5138, region: "Caldas" },
  { name: "Pasto", lat: 1.2136, lon: -77.2811, region: "Nariño" },
  { name: "Neiva", lat: 2.9273, lon: -75.2819, region: "Huila" },
  { name: "Villavicencio", lat: 4.142, lon: -73.6266, region: "Meta" },
  { name: "Armenia", lat: 4.5339, lon: -75.6811, region: "Quindío" },
  { name: "Montería", lat: 8.7575, lon: -75.885, region: "Córdoba" },
  { name: "Popayán", lat: 2.4448, lon: -76.6147, region: "Cauca" },
  { name: "Sincelejo", lat: 9.3047, lon: -75.3978, region: "Sucre" },
  { name: "Valledupar", lat: 10.4631, lon: -73.2532, region: "Cesar" },
  { name: "Riohacha", lat: 11.5444, lon: -72.9072, region: "La Guajira" },
  { name: "Tunja", lat: 5.5353, lon: -73.3678, region: "Boyacá" },
];

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;

  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function findNearestColombianCity(lat, lon) {
  let nearest = COLOMBIAN_CITIES[0];
  let minDistance = Infinity;

  for (const city of COLOMBIAN_CITIES) {
    const distance = haversineKm(lat, lon, city.lat, city.lon);

    if (distance < minDistance) {
      minDistance = distance;
      nearest = city;
    }
  }

  return { ...nearest, distanceKm: minDistance };
}
