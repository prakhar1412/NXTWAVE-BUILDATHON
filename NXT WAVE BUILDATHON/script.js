// API Configuration
const API_KEY = "f26b5ec5de6448b1b37124640250109"; // WeatherAPI key
const BASE_URL = "http://api.weatherapi.com/v1";

// Default location (Greater Noida, Uttar Pradesh, India)
const DEFAULT_LAT = 28.4595;
const DEFAULT_LON = 77.0266;

// DOM Elements
const cityNameEl = document.getElementById("city-name");
const temperatureEl = document.getElementById("temperature");
const descriptionEl = document.getElementById("description");
const humidityEl = document.getElementById("humidity");
const windSpeedEl = document.getElementById("wind-speed");
const weatherIconEl = document.getElementById("weather-icon");
const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");
const unitSwitch = document.getElementById("unit-switch");
const historyList = document.getElementById("history-list");
const forecastCards = document.querySelector(".forecast-cards");
const errorMessageEl = document.getElementById("error-message");

// Global Variables
let currentUnit = "metric"; // 'metric' for Celsius, 'imperial' for Fahrenheit
let searchHistory =
  JSON.parse(localStorage.getItem("weatherSearchHistory")) || [];

// Weather Icons (using inline SVGs for simplicity)
const weatherIcons = {
  "01d": `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="10" fill="#FFD700"/><path d="M32 12 L32 8 M32 56 L32 52 M52 32 L56 32 M8 32 L12 32 M45.25 18.75 L47.07 16.93 M16.93 47.07 L18.75 45.25 M45.25 45.25 L47.07 47.07 M16.93 16.93 L18.75 18.75" stroke="#FFD700" stroke-width="2"/></svg>`, // Clear sky day
  "01n": `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="8" fill="#FFF"/><path d="M32 12 L32 8 M32 56 L32 52 M52 32 L56 32 M8 32 L12 32 M45.25 18.75 L47.07 16.93 M16.93 47.07 L18.75 45.25 M45.25 45.25 L47.07 47.07 M16.93 16.93 L18.75 18.75" stroke="#FFF" stroke-width="2"/><circle cx="48" cy="20" r="12" fill="#444" opacity="0.8"/></svg>`, // Clear sky night
  "02d": `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="10" fill="#FFD700"/><path d="M32 12 L32 8 M32 56 L32 52 M52 32 L56 32 M8 32 L12 32 M45.25 18.75 L47.07 16.93 M16.93 47.07 L18.75 45.25 M45.25 45.25 L47.07 47.07 M16.93 16.93 L18.75 18.75" stroke="#FFD700" stroke-width="2"/><circle cx="48" cy="20" r="12" fill="#FFF" opacity="0.7"/></svg>`, // Few clouds day
  "02n": `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="8" fill="#FFF"/><path d="M32 12 L32 8 M32 56 L32 52 M52 32 L56 32 M8 32 L12 32 M45.25 18.75 L47.07 16.93 M16.93 47.07 L18.75 45.25 M45.25 45.25 L47.07 47.07 M16.93 16.93 L18.75 18.75" stroke="#FFF" stroke-width="2"/><circle cx="48" cy="20" r="12" fill="#444" opacity="0.8"/><circle cx="40" cy="25" r="8" fill="#666" opacity="0.6"/></svg>`, // Few clouds night
  "03d": `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="15" fill="#CCC"/><circle cx="45" cy="25" r="12" fill="#AAA"/></svg>`, // Scattered clouds
  "03n": `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="15" fill="#666"/><circle cx="45" cy="25" r="12" fill="#444"/></svg>`, // Scattered clouds night
  "04d": `<svg viewBox="0 0 64 64"><rect x="8" y="24" width="48" height="16" fill="#888"/><circle cx="20" cy="32" r="8" fill="#666"/><circle cx="32" cy="32" r="8" fill="#777"/><circle cx="44" cy="32" r="8" fill="#666"/></svg>`, // Broken clouds
  "04n": `<svg viewBox="0 0 64 64"><rect x="8" y="24" width="48" height="16" fill="#444"/><circle cx="20" cy="32" r="8" fill="#333"/><circle cx="32" cy="32" r="8" fill="#444"/><circle cx="44" cy="32" r="8" fill="#333"/></svg>`, // Broken clouds night
  "09d": `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="15" fill="#666"/><path d="M20 40 L24 44 L28 40 M32 40 L36 44 L40 40 M44 40 L48 44 L52 40" stroke="#4A90E2" stroke-width="2" fill="none"/><circle cx="24" cy="44" r="2" fill="#4A90E2"/><circle cx="36" cy="44" r="2" fill="#4A90E2"/><circle cx="48" cy="44" r="2" fill="#4A90E2"/></svg>`, // Shower rain
  "09n": `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="15" fill="#444"/><path d="M20 40 L24 44 L28 40 M32 40 L36 44 L40 40 M44 40 L48 44 L52 40" stroke="#4A90E2" stroke-width="2" fill="none"/><circle cx="24" cy="44" r="2" fill="#4A90E2"/><circle cx="36" cy="44" r="2" fill="#4A90E2"/><circle cx="48" cy="44" r="2" fill="#4A90E2"/></svg>`, // Shower rain night
  "10d": `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="10" fill="#FFD700"/><path d="M32 12 L32 8 M32 56 L32 52 M52 32 L56 32 M8 32 L12 32 M45.25 18.75 L47.07 16.93 M16.93 47.07 L18.75 45.25 M45.25 45.25 L47.07 47.07 M16.93 16.93 L18.75 18.75" stroke="#FFD700" stroke-width="2"/><path d="M20 40 L24 44 L28 40 M32 40 L36 44 L40 40 M44 40 L48 44 L52 40" stroke="#4A90E2" stroke-width="2" fill="none"/><circle cx="24" cy="44" r="2" fill="#4A90E2"/><circle cx="36" cy="44" r="2" fill="#4A90E2"/><circle cx="48" cy="44" r="2" fill="#4A90E2"/></svg>`, // Rain day
  "10n": `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="8" fill="#FFF"/><path d="M32 12 L32 8 M32 56 L32 52 M52 32 L56 32 M8 32 L12 32 M45.25 18.75 L47.07 16.93 M16.93 47.07 L18.75 45.25 M45.25 45.25 L47.07 47.07 M16.93 16.93 L18.75 18.75" stroke="#FFF" stroke-width="2"/><circle cx="48" cy="20" r="12" fill="#444" opacity="0.8"/><path d="M20 40 L24 44 L28 40 M32 40 L36 44 L40 40 M44 40 L48 44 L52 40" stroke="#4A90E2" stroke-width="2" fill="none"/><circle cx="24" cy="44" r="2" fill="#4A90E2"/><circle cx="36" cy="44" r="2" fill="#4A90E2"/><circle cx="48" cy="44" r="2" fill="#4A90E2"/></svg>`, // Rain night
  "11d": `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="10" fill="#FFD700"/><path d="M32 12 L32 8 M32 56 L32 52 M52 32 L56 32 M8 32 L12 32 M45.25 18.75 L47.07 16.93 M16.93 47.07 L18.75 45.25 M45.25 45.25 L47.07 47.07 M16.93 16.93 L18.75 18.75" stroke="#FFD700" stroke-width="2"/><path d="M20 40 L16 48 L24 44 M32 40 L28 48 L36 44 M44 40 L40 48 L48 44" stroke="#FFD700" stroke-width="3" fill="none"/><circle cx="18" cy="46" r="2" fill="#FFD700"/><circle cx="30" cy="46" r="2" fill="#FFD700"/><circle cx="42" cy="46" r="2" fill="#FFD700"/></svg>`, // Thunderstorm
  "11n": `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="8" fill="#FFF"/><path d="M32 12 L32 8 M32 56 L32 52 M52 32 L56 32 M8 32 L12 32 M45.25 18.75 L47.07 16.93 M16.93 47.07 L18.75 45.25 M45.25 45.25 L47.07 47.07 M16.93 16.93 L18.75 18.75" stroke="#FFF" stroke-width="2"/><circle cx="48" cy="20" r="12" fill="#444" opacity="0.8"/><path d="M20 40 L16 48 L24 44 M32 40 L28 48 L36 44 M44 40 L40 48 L48 44" stroke="#FFD700" stroke-width="3" fill="none"/><circle cx="18" cy="46" r="2" fill="#FFD700"/><circle cx="30" cy="46" r="2" fill="#FFD700"/><circle cx="42" cy="46" r="2" fill="#FFD700"/></svg>`, // Thunderstorm night
  "13d": `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="10" fill="#FFD700"/><path d="M32 12 L32 8 M32 56 L32 52 M52 32 L56 32 M8 32 L12 32 M45.25 18.75 L47.07 16.93 M16.93 47.07 L18.75 45.25 M45.25 45.25 L47.07 47.07 M16.93 16.93 L18.75 18.75" stroke="#FFD700" stroke-width="2"/><circle cx="20" cy="44" r="3" fill="#FFF"/><circle cx="32" cy="44" r="3" fill="#FFF"/><circle cx="44" cy="44" r="3" fill="#FFF"/><circle cx="26" cy="50" r="2" fill="#FFF"/><circle cx="38" cy="50" r="2" fill="#FFF"/><circle cx="14" cy="38" r="2" fill="#FFF"/><circle cx="50" cy="38" r="2" fill="#FFF"/></svg>`, // Snow
  "13n": `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="8" fill="#FFF"/><path d="M32 12 L32 8 M32 56 L32 52 M52 32 L56 32 M8 32 L12 32 M45.25 18.75 L47.07 16.93 M16.93 47.07 L18.75 45.25 M45.25 45.25 L47.07 47.07 M16.93 16.93 L18.75 18.75" stroke="#FFF" stroke-width="2"/><circle cx="48" cy="20" r="12" fill="#444" opacity="0.8"/><circle cx="20" cy="44" r="3" fill="#FFF"/><circle cx="32" cy="44" r="3" fill="#FFF"/><circle cx="44" cy="44" r="3" fill="#FFF"/><circle cx="26" cy="50" r="2" fill="#FFF"/><circle cx="38" cy="50" r="2" fill="#FFF"/><circle cx="14" cy="38" r="2" fill="#FFF"/><circle cx="50" cy="38" r="2" fill="#FFF"/></svg>`, // Snow night
  "50d": `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="15" fill="#CCC" opacity="0.7"/><circle cx="45" cy="25" r="12" fill="#AAA" opacity="0.7"/><path d="M15 35 Q20 30 25 35 Q30 40 35 35 Q40 30 45 35 Q50 40 55 35" stroke="#888" stroke-width="2" fill="none" opacity="0.8"/></svg>`, // Mist
  "50n": `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="15" fill="#666" opacity="0.7"/><circle cx="45" cy="25" r="12" fill="#444" opacity="0.7"/><path d="M15 35 Q20 30 25 35 Q30 40 35 35 Q40 30 45 35 Q50 40 55 35" stroke="#444" stroke-width="2" fill="none" opacity="0.8"/></svg>`, // Mist night
};

document.addEventListener("DOMContentLoaded", () => {
  initApp();
});

function initApp() {
  // Set up event listeners
  searchBtn.addEventListener("click", handleSearch);
  cityInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") handleSearch();
  });
  unitSwitch.addEventListener("change", toggleUnit);

  // Add event listener for theme toggle
  const themeSwitch = document.getElementById("theme-switch");
  themeSwitch.addEventListener("change", (e) => {
    if (e.target.checked) {
      // Enable dynamic background
      const currentCondition = descriptionEl.textContent.toLowerCase();
      updateBackground(currentCondition);
    } else {
      // Disable dynamic background, reset to default
      document.body.className = "";
    }
  });

  // Load search history
  updateSearchHistory();

  // Get initial location
  getLocation();
}

// Get user's location
function getLocation() {
  console.log("Attempting to get user location..."); // Debug log
  if (navigator.geolocation) {
    console.log("Geolocation is supported, requesting position..."); // Debug log
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        console.log("Geolocation success: lat =", latitude, "lon =", longitude); // Debug log
        fetchWeatherByCoords(latitude, longitude);
      },
      (error) => {
        console.warn("Geolocation error:", error);
        console.warn("Error code:", error.code, "Message:", error.message); // Debug log
        showError("Geolocation access denied. Using default location.");
        fetchWeatherByCoords(DEFAULT_LAT, DEFAULT_LON);
      }
    );
  } else {
    console.warn("Geolocation is not supported by this browser."); // Debug log
    showError("Geolocation is not supported. Using default location.");
    fetchWeatherByCoords(DEFAULT_LAT, DEFAULT_LON);
  }
}

async function fetchWeatherByCoords(lat, lon) {
  try {
    // WeatherAPI does not use lat/lon in the same way, so we will use city name instead
    // We will reverse geocode lat/lon to city name using WeatherAPI's search endpoint
    const locationUrl = `${BASE_URL}/search.json?key=${API_KEY}&q=${lat},${lon}`;
    const locationResponse = await fetch(locationUrl);
    if (!locationResponse.ok) {
      throw new Error("Failed to fetch location data");
    }
    const locationData = await locationResponse.json();
    if (locationData.length === 0) {
      throw new Error("Location not found");
    }
    const cityName = locationData[0].name;
    await fetchWeatherByCity(cityName);
  } catch (error) {
    console.error("Error fetching weather by coordinates:", error);
    showError(
      "Failed to fetch weather data. Please check your API key and try again."
    );
  }
}

async function fetchWeatherByCity(city) {
  try {
    const currentWeatherUrl = `${BASE_URL}/current.json?key=${API_KEY}&q=${encodeURIComponent(
      city
    )}&aqi=no`;
    console.log("Current weather URL:", currentWeatherUrl); // Debug log
    const currentResponse = await fetch(currentWeatherUrl);

    if (!currentResponse.ok) {
      const errorText = await currentResponse.text();
      console.error("Weather API error:", errorText);
      throw new Error(
        `Weather API error: ${currentResponse.status} - ${errorText}`
      );
    }

    const currentData = await currentResponse.json();
    console.log("Current weather data:", currentData); // Debug log

    displayCurrentWeather(currentData);
    updateBackground(currentData.current.condition.text.toLowerCase());

    // Add to search history
    addToSearchHistory(currentData.location.name);
  } catch (error) {
    console.error("Error fetching weather by city:", error);
    showError(`City not found or API error. Details: ${error.message}`);
  }
}

// Display current weather
function displayCurrentWeather(data) {
  const { location, current } = data;
  const temp =
    currentUnit === "metric"
      ? Math.round(current.temp_c)
      : Math.round(current.temp_f);
  const unitSymbol = currentUnit === "metric" ? "°C" : "°F";
  const windSpeed =
    currentUnit === "metric" ? current.wind_kph : current.wind_mph;
  const windUnit = currentUnit === "metric" ? "km/h" : "mph";

  cityNameEl.textContent = location.name;
  temperatureEl.textContent = `${temp}${unitSymbol}`;
  descriptionEl.textContent = current.condition.text;
  humidityEl.textContent = `Humidity: ${current.humidity}%`;
  windSpeedEl.textContent = `Wind: ${Math.round(windSpeed)}${windUnit}`;

  // Map WeatherAPI condition codes to our custom icons
  const conditionText = current.condition.text.toLowerCase();
  let iconKey = "01d"; // default to clear sky day

  if (conditionText.includes("sunny") || conditionText.includes("clear")) {
    iconKey = current.is_day ? "01d" : "01n";
  } else if (
    conditionText.includes("partly cloudy") ||
    conditionText.includes("cloudy")
  ) {
    iconKey = current.is_day ? "02d" : "02n";
  } else if (
    conditionText.includes("overcast") ||
    conditionText.includes("cloudy")
  ) {
    iconKey = current.is_day ? "03d" : "03n";
  } else if (conditionText.includes("mist") || conditionText.includes("fog")) {
    iconKey = current.is_day ? "50d" : "50n";
  } else if (
    conditionText.includes("rain") ||
    conditionText.includes("drizzle")
  ) {
    if (conditionText.includes("heavy") || conditionText.includes("moderate")) {
      iconKey = current.is_day ? "10d" : "10n";
    } else {
      iconKey = current.is_day ? "09d" : "09n";
    }
  } else if (
    conditionText.includes("snow") ||
    conditionText.includes("sleet")
  ) {
    iconKey = current.is_day ? "13d" : "13n";
  } else if (
    conditionText.includes("thunder") ||
    conditionText.includes("storm")
  ) {
    iconKey = current.is_day ? "11d" : "11n";
  }

  weatherIconEl.innerHTML = weatherIcons[iconKey] || weatherIcons["01d"];
}

// Display 5-day forecast
function displayForecast(data) {
  forecastCards.innerHTML = "";

  // Group forecast by day (every 8 entries = 1 day)
  const dailyForecasts = [];
  for (let i = 0; i < data.list.length; i += 8) {
    dailyForecasts.push(data.list[i]);
  }

  dailyForecasts.slice(0, 5).forEach((forecast) => {
    const date = new Date(forecast.dt * 1000);
    const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
    const temp = Math.round(forecast.main.temp);
    const unitSymbol = currentUnit === "metric" ? "°C" : "°F";
    const icon = forecast.weather[0].icon;
    const desc = forecast.weather[0].description;

    const card = document.createElement("div");
    card.className = "forecast-card";
    card.innerHTML = `
            <div class="date">${dayName}</div>
            <div class="icon">${weatherIcons[icon] || weatherIcons["01d"]}</div>
            <div class="temp">${temp}${unitSymbol}</div>
            <div class="desc">${desc}</div>
        `;

    forecastCards.appendChild(card);
  });
}

// Update background based on weather condition
function updateBackground(condition) {
  // Remove all previous weather-related classes
  document.body.className = "";
  // Sanitize condition text to create valid CSS class name
  const sanitizedCondition = condition
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
  // Add only the new condition class
  document.body.classList.add(sanitizedCondition);
}

// Handle search
function handleSearch() {
  const city = cityInput.value.trim();
  if (city) {
    fetchWeatherByCity(city);
    cityInput.value = "";
  } else {
    showError("Please enter a city name.");
  }
}

// Toggle temperature unit
function toggleUnit() {
  currentUnit = unitSwitch.checked ? "imperial" : "metric";
  // Re-fetch current weather data with new unit
  const currentCity = cityNameEl.textContent;
  if (currentCity && currentCity !== "Loading...") {
    fetchWeatherByCity(currentCity);
  }
}

// Add city to search history
function addToSearchHistory(city) {
  if (!searchHistory.includes(city)) {
    searchHistory.unshift(city);
    if (searchHistory.length > 5) {
      searchHistory = searchHistory.slice(0, 5);
    }
    localStorage.setItem("weatherSearchHistory", JSON.stringify(searchHistory));
    updateSearchHistory();
  }
}

// Update search history display
function updateSearchHistory() {
  historyList.innerHTML = "";
  searchHistory.forEach((city) => {
    const li = document.createElement("li");
    li.textContent = city;
    li.addEventListener("click", () => fetchWeatherByCity(city));
    historyList.appendChild(li);
  });
}

// Show error message
function showError(message) {
  errorMessageEl.textContent = message;
  errorMessageEl.style.display = "block";
  setTimeout(() => {
    errorMessageEl.style.display = "none";
  }, 5000);
}
