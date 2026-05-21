const elements = {
  citySearch: document.getElementById("citySearch"),
  btnSearch: document.getElementById("btnSearch"),
  btnGeolocation: document.getElementById("btnGeolocation"),
  citySelect: document.getElementById("citySelect"),
  searchResults: document.getElementById("searchResults"),
  alertBox: document.getElementById("alertBox"),
  loading: document.getElementById("loading"),
  weatherContent: document.getElementById("weatherContent"),
  welcomeMessage: document.getElementById("welcomeMessage"),
  quickCities: document.getElementById("quickCities"),
  currentDate: document.getElementById("currentDate"),
  cityName: document.getElementById("cityName"),
  cityRegion: document.getElementById("cityRegion"),
  currentTemp: document.getElementById("currentTemp"),
  weatherDescription: document.getElementById("weatherDescription"),
  feelsLike: document.getElementById("feelsLike"),
  weatherIcon: document.getElementById("weatherIcon"),
  humidity: document.getElementById("humidity"),
  windSpeed: document.getElementById("windSpeed"),
  windDirection: document.getElementById("windDirection"),
  precipitation: document.getElementById("precipitation"),
  dailyForecast: document.getElementById("dailyForecast"),
  hourlyForecast: document.getElementById("hourlyForecast"),
};

let searchTimeout = null;

function showAlert(message) {
  elements.alertBox.textContent = message;
  elements.alertBox.classList.remove("d-none");
}

function hideAlert() {
  elements.alertBox.classList.add("d-none");
}

function setLoading(isLoading) {
  elements.loading.classList.toggle("d-none", !isLoading);
}

function showWeatherPanel(show) {
  elements.weatherContent.classList.toggle("d-none", !show);
  elements.welcomeMessage.classList.toggle("d-none", show);
}

function populateCitySelect() {
  COLOMBIAN_CITIES.forEach((city) => {
    const option = document.createElement("option");
    option.value = JSON.stringify({ lat: city.lat, lon: city.lon, name: city.name, region: city.region });
    option.textContent = `${city.name} (${city.region})`;
    elements.citySelect.appendChild(option);
  });
}

function populateQuickCities() {
  const featured = COLOMBIAN_CITIES.slice(0, 8);

  featured.forEach((city) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "quick-city-btn";
    button.textContent = city.name;
    button.addEventListener("click", () => loadWeather(city.lat, city.lon, city.name, city.region));
    elements.quickCities.appendChild(button);
  });
}

function renderSearchResults(results) {
  elements.searchResults.innerHTML = "";

  if (!results.length) {
    elements.searchResults.classList.add("d-none");
    return;
  }

  results.forEach((place) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "search-result-item";
    button.innerHTML = `
      <strong>${place.name}</strong>
      <span class="text-white-50 ms-2">${place.admin1 || ""}${place.country ? `, ${place.country}` : ""}</span>
    `;
    button.addEventListener("click", () => {
      elements.citySearch.value = place.name;
      elements.searchResults.classList.add("d-none");
      loadWeather(place.latitude, place.longitude, place.name, place.admin1);
    });
    elements.searchResults.appendChild(button);
  });

  elements.searchResults.classList.remove("d-none");
}

function renderDailyForecast(daily) {
  elements.dailyForecast.innerHTML = "";

  daily.time.forEach((date, index) => {
    const info = getWeatherInfo(daily.weather_code[index]);
    const dayName = formatDate(date, { weekday: "short" });
    const dayNumber = formatDate(date, { day: "numeric", month: "short" });

    const col = document.createElement("div");
    col.className = "col-6 col-md-4 col-lg";
    col.innerHTML = `
      <div class="day-card h-100">
        <div class="day-name text-capitalize">${dayName}</div>
        <div class="small text-white-50">${dayNumber}</div>
        <div class="day-icon">${info.icon}</div>
        <div class="day-temps">
          <span class="temp-max">${Math.round(daily.temperature_2m_max[index])}°</span>
          <span class="text-white-50"> / </span>
          <span class="temp-min">${Math.round(daily.temperature_2m_min[index])}°</span>
        </div>
        <div class="small text-white-50 mt-1">${info.label}</div>
      </div>
    `;
    elements.dailyForecast.appendChild(col);
  });
}

function renderHourlyForecast(hourly) {
  elements.hourlyForecast.innerHTML = "";
  const now = new Date();
  const next24 = [];

  for (let i = 0; i < hourly.time.length; i++) {
    const hourDate = new Date(hourly.time[i]);
    if (hourDate >= now && next24.length < 24) {
      next24.push({
        time: hourly.time[i],
        temp: hourly.temperature_2m[i],
        code: hourly.weather_code[i],
      });
    }
  }

  next24.forEach((hour) => {
    const info = getWeatherInfo(hour.code);
    const card = document.createElement("div");
    card.className = "hour-card";
    card.innerHTML = `
      <div class="hour-time">${formatDate(hour.time, { hour: "2-digit", minute: "2-digit" })}</div>
      <div class="hour-icon">${info.icon}</div>
      <div class="hour-temp">${Math.round(hour.temp)}°</div>
    `;
    elements.hourlyForecast.appendChild(card);
  });
}

function renderCurrentWeather(data, name, region) {
  const current = data.current;
  const info = getWeatherInfo(current.weather_code);

  elements.currentDate.textContent = formatDate(current.time, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  elements.cityName.textContent = name;
  elements.cityRegion.textContent = region || "Colombia";
  elements.currentTemp.textContent = `${Math.round(current.temperature_2m)}°C`;
  elements.weatherDescription.textContent = info.label;
  elements.feelsLike.textContent = `${Math.round(current.apparent_temperature)}°C`;
  elements.weatherIcon.textContent = info.icon;
  elements.humidity.textContent = `${current.relative_humidity_2m}%`;
  elements.windSpeed.textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  elements.windDirection.textContent = windDirection(current.wind_direction_10m);
  elements.precipitation.textContent = `${current.precipitation} mm`;

  renderDailyForecast(data.daily);
  renderHourlyForecast(data.hourly);
}

async function loadWeather(lat, lon, name, region) {
  hideAlert();
  setLoading(true);

  try {
    const data = await fetchWeather(lat, lon);
    renderCurrentWeather(data, name, region);
    showWeatherPanel(true);
  } catch (error) {
    showAlert(error.message || "Ocurrió un error al cargar el clima.");
  } finally {
    setLoading(false);
  }
}

async function handleSearch() {
  const query = elements.citySearch.value.trim();

  if (query.length < 2) {
    showAlert("Escribe al menos 2 caracteres para buscar.");
    return;
  }

  hideAlert();
  setLoading(true);
  elements.searchResults.classList.add("d-none");

  try {
    const results = await searchColombianCities(query);

    if (!results.length) {
      showAlert(`No se encontraron ciudades en Colombia para "${query}".`);
      return;
    }

    if (results.length === 1) {
      const place = results[0];
      await loadWeather(place.latitude, place.longitude, place.name, place.admin1);
    } else {
      renderSearchResults(results);
      setLoading(false);
    }
  } catch (error) {
    showAlert(error.message || "Error al buscar la ciudad.");
    setLoading(false);
  }
}

async function handleGeolocation() {
  if (!navigator.geolocation) {
    showAlert("Tu navegador no soporta geolocalización.");
    return;
  }

  hideAlert();
  setLoading(true);

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      try {
        const { latitude, longitude } = position.coords;
        const place = getLocationLabel(latitude, longitude);
        await loadWeather(latitude, longitude, place.name, place.region);
      } catch (error) {
        showAlert(error.message || "No se pudo obtener el clima de tu ubicación.");
        setLoading(false);
      }
    },
    () => {
      showAlert("Permiso de ubicación denegado. Selecciona una ciudad manualmente.");
      setLoading(false);
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
}

function handleCitySelectChange() {
  const value = elements.citySelect.value;
  if (!value) return;

  const city = JSON.parse(value);
  loadWeather(city.lat, city.lon, city.name, city.region);
}

function handleSearchInput() {
  clearTimeout(searchTimeout);
  const query = elements.citySearch.value.trim();

  if (query.length < 2) {
    elements.searchResults.classList.add("d-none");
    return;
  }

  searchTimeout = setTimeout(async () => {
    try {
      const results = await searchColombianCities(query);
      renderSearchResults(results);
    } catch {
      elements.searchResults.classList.add("d-none");
    }
  }, 400);
}

function init() {
  populateCitySelect();
  populateQuickCities();

  elements.btnSearch.addEventListener("click", handleSearch);
  elements.btnGeolocation.addEventListener("click", handleGeolocation);
  elements.citySelect.addEventListener("change", handleCitySelectChange);
  elements.citySearch.addEventListener("input", handleSearchInput);
  elements.citySearch.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleSearch();
    }
  });

  document.addEventListener("click", (event) => {
    if (!elements.searchResults.contains(event.target) && event.target !== elements.citySearch) {
      elements.searchResults.classList.add("d-none");
    }
  });

  const bogota = COLOMBIAN_CITIES[0];
  loadWeather(bogota.lat, bogota.lon, bogota.name, bogota.region);
}

init();
