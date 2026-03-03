// ===============================
// WEATHER APP - FINAL VERSION
// ===============================

const API_KEY = 'e6f7672b1c0a9c47459cee84c53df504';
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// DOM Elements
const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const refreshBtn = document.getElementById('refresh-btn');
const themeToggle = document.getElementById('theme-toggle');
const dailyContainer = document.getElementById('daily-container');
const hourlyContainer = document.getElementById('hourly-container');

let currentCity = "Bhubaneswar";

// Weather Icon Mapping
const iconMap = {
    Clear: '☀️',
    Clouds: '☁️',
    Rain: '🌧️',
    Drizzle: '🌦️',
    Thunderstorm: '⛈️',
    Snow: '❄️',
    Mist: '🌫️',
    Haze: '🌫️'
};

// ===============================
// INITIAL LOAD
// ===============================
document.addEventListener('DOMContentLoaded', () => {
    updateDate();
    fetchWeather(currentCity);
});

// ===============================
// EVENT LISTENERS
// ===============================
searchBtn.addEventListener('click', () => {
    fetchWeather(cityInput.value);
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === "Enter") {
        fetchWeather(cityInput.value);
    }
});

refreshBtn.addEventListener('click', () => {
    fetchWeather(currentCity);
});

themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
});

// ===============================
// DATE FUNCTION
// ===============================
function updateDate() {
    const options = {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    };

    document.getElementById('current-date').innerText =
        new Date().toLocaleDateString(undefined, options);
}

// ===============================
// FETCH CURRENT WEATHER
// ===============================
async function fetchWeather(city) {
    if (!city) return alert("Please enter a city!");

    try {
        const res = await fetch(
            `${BASE_URL}/weather?q=${city}&units=metric&appid=${API_KEY}`
        );

        const data = await res.json();

        if (data.cod !== 200) {
            alert("City not found!");
            return;
        }

        currentCity = data.name;

        displayCurrentWeather(data);
        fetchForecast(city);

    } catch (error) {
        console.error("Error:", error);
        alert("Something went wrong!");
    }
}

// ===============================
// FETCH FORECAST
// ===============================
async function fetchForecast(city) {
    try {
        const res = await fetch(
            `${BASE_URL}/forecast?q=${city}&units=metric&appid=${API_KEY}`
        );

        const data = await res.json();

        displayForecast(data);
        displayHourly(data);

    } catch (error) {
        console.error("Forecast error:", error);
    }
}

// ===============================
// DISPLAY CURRENT WEATHER
// ===============================
function displayCurrentWeather(data) {
    document.getElementById('city-name').innerText =
        `${data.name}, ${data.sys.country}`;

    document.getElementById('current-temp').innerText =
        Math.round(data.main.temp);

    document.getElementById('weather-desc').innerText =
        data.weather[0].description;

    document.getElementById('humidity').innerText =
        `${data.main.humidity}%`;

    document.getElementById('wind').innerText =
        `${data.wind.speed} m/s`;

    document.getElementById('pressure').innerText =
        `${data.main.pressure} hPa`;

    document.getElementById('feels-like').innerText =
        `${Math.round(data.main.feels_like)}°C`;

    const condition = data.weather[0].main;
    document.getElementById('main-icon').innerText =
        iconMap[condition] || '☀️';

    updateBackground(condition);
}

// ===============================
// DISPLAY 5 DAY FORECAST
// ===============================
function displayForecast(data) {
    dailyContainer.innerHTML = "";

    const dailyData = data.list.filter((item, index) => index % 8 === 0);

    dailyData.slice(0, 5).forEach(day => {

        const date = new Date(day.dt * 1000);
        const dayName = date.toLocaleDateString(undefined, { weekday: 'long' });

        const condition = day.weather[0].main;
        const icon = iconMap[condition] || "☀️";

        const div = document.createElement("div");
        div.className = "daily-item";

        div.innerHTML = `
            <span>${dayName}</span>
            <span>${icon}</span>
            <span>${Math.round(day.main.temp_min)}°C / ${Math.round(day.main.temp_max)}°C</span>
            <span style="color:rgba(255,255,255,0.7)">
                ${day.weather[0].description}
            </span>
        `;

        dailyContainer.appendChild(div);
    });
}

// ===============================
// DISPLAY HOURLY FORECAST
// ===============================
function displayHourly(data) {
    if (!hourlyContainer) return;

    hourlyContainer.innerHTML = "";

    const hourlyData = data.list.slice(0, 8);

    hourlyData.forEach(hour => {

        const time = new Date(hour.dt * 1000);
        const hourTime = time.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit'
        });

        const condition = hour.weather[0].main;
        const icon = iconMap[condition] || "☀️";

        const div = document.createElement("div");
        div.className = "hourly-item";

        div.innerHTML = `
            <div>${hourTime}</div>
            <div style="font-size:25px">${icon}</div>
            <div>${Math.round(hour.main.temp)}°C</div>
        `;

        hourlyContainer.appendChild(div);
    });
}

// ===============================
// BACKGROUND UPDATE
// ===============================
function updateBackground(condition) {
    document.body.classList.remove(
        'sunny-bg',
        'cloudy-bg',
        'rainy-bg'
    );

    if (condition === 'Clear')
        document.body.classList.add('sunny-bg');
    else if (condition === 'Clouds')
        document.body.classList.add('cloudy-bg');
    else if (condition === 'Rain')
        document.body.classList.add('rainy-bg');
    else
        document.body.classList.add('sunny-bg');
}