const searchButton = document.getElementById("search-btn");

const weatherCodes = {
  0: ["Clear sky", "☀️"],
  1: ["Mainly clear", "🌤️"],
  2: ["Partly cloudy", "⛅"],
  3: ["Overcast", "☁️"],
  45: ["Fog", "🌫️"],
  48: ["Rime fog", "🌫️"],
  51: ["Light drizzle", "🌦️"],
  61: ["Rain", "🌧️"],
  63: ["Moderate rain", "🌧️"],
  65: ["Heavy rain", "🌧️"],
  71: ["Snow", "❄️"],
  80: ["Rain showers", "🌦️"],
  95: ["Thunderstorm", "⛈️"]
};

searchButton.addEventListener("click", getWeather);

document.getElementById("city").addEventListener("keydown", event => {
  if (event.key === "Enter") getWeather();
});

async function getWeather() {
  const city = document.getElementById("city").value.trim();
  const message = document.getElementById("message");

  if (!city) {
    message.textContent = "Please enter a city.";
    return;
  }

  message.textContent = "Loading weather...";

  try {
    const geoResponse = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
    );

    if (!geoResponse.ok) throw new Error("Location lookup failed.");

    const geoData = await geoResponse.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error("City not found. Try another city.");
    }

    const location = geoData.results[0];

    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`
    );

    if (!response.ok) throw new Error("Weather data unavailable.");

    const data = await response.json();

    displayWeather(location, data);
    message.textContent = "";

  } catch (error) {
    message.textContent = error.message;
    document.getElementById("weather").hidden = true;
    document.getElementById("forecast").hidden = true;
  }
}

function displayWeather(location, data) {
  const current = data.current;
  const weather = weatherCodes[current.weather_code] || ["Unknown", "🌡️"];

  document.getElementById("weather").hidden = false;
  document.getElementById("forecast").hidden = false;

  document.getElementById("city-name").textContent =
    `${location.name}, ${location.country}`;

  document.getElementById("weather-icon").textContent = weather[1];

  document.getElementById("temperature").textContent =
    `${Math.round(current.temperature_2m)}°C`;

  document.getElementById("description").textContent = weather[0];

  document.getElementById("humidity").textContent =
    `${current.relative_humidity_2m}%`;

  document.getElementById("wind").textContent =
    `${current.wind_speed_10m} km/h`;

  const forecastList = document.getElementById("forecast-list");
  forecastList.innerHTML = "";

  data.daily.time.forEach((date, index) => {
    const code = data.daily.weather_code[index];
    const condition = weatherCodes[code] || ["Unknown", "🌡️"];

    const day = document.createElement("div");
    day.className = "forecast-day";

    const dateElement = document.createElement("p");
    dateElement.textContent = new Date(
      `${date}T12:00:00`
    ).toLocaleDateString("en-US", {
      weekday: "short"
    });

    const icon = document.createElement("p");
    icon.textContent = condition[1];

    const temperature = document.createElement("p");
    temperature.textContent =
      `${Math.round(data.daily.temperature_2m_max[index])}° / ${Math.round(data.daily.temperature_2m_min[index])}°`;

    day.append(dateElement, icon, temperature);
    forecastList.appendChild(day);
  });
}
