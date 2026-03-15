
const form = document.getElementById('weather-form');
const cityInput = document.getElementById('city-input');
const historyContainer = document.getElementById('history-container');
const weatherInfoContent = document.getElementById('weather-info-content');


function getWeatherDescription(code) {
    const weatherCodes = {
        0: 'Clear sky',
        1: 'Mainly clear',
        2: 'Partly cloudy',
        3: 'Overcast',
        45: 'Fog',
        48: 'Depositing rime fog',
        51: 'Drizzle',
        53: 'Moderate Drizzle',
        55: 'Dense Drizzle',
        61: 'Light Rain',
        63: 'Moderate Rain',
        65: 'Heavy Rain',
        71: 'Slight Snow',
        73: 'Moderate Snow',
        75: 'Heavy Snow',
        80: 'Rain showers',
        81: 'Moderate Rain',
        82: 'Violent Rain',
        95: 'Thunderstorm',
        96: 'Thunderstorm (Hail)'
    };
    return weatherCodes[code] || 'Haze';
}

// --- Local Storage Management ---
function saveToHistory(city) {
    const existingHistory = JSON.parse(localStorage.getItem('weatherLabHistory')) || [];
    const normalizedCity = city.trim();
    
    const updatedHistory = [normalizedCity, ...existingHistory.filter(item => item.toLowerCase() !== normalizedCity.toLowerCase())].slice(0, 5);
    
    localStorage.setItem('weatherLabHistory', JSON.stringify(updatedHistory));
    renderHistory();
}

function renderHistory() {
    historyContainer.innerHTML = '';
    const history = JSON.parse(localStorage.getItem('weatherLabHistory')) || [];
    
    history.forEach(city => {
        const chip = document.createElement('span');
        chip.className = 'history-chip';
        chip.textContent = city;
        chip.onclick = () => {
            cityInput.value = city;
            triggerFetch(city);
        };
        historyContainer.appendChild(chip);
    });
}


// --- APIs ---
async function fetchWeather(city) {
    try {
       
        const geoURL = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
        const geoResponse = await fetch(geoURL);
        const geoData = await geoResponse.json();
        
        if (!geoData.results || geoData.results.length === 0) {
            throw new Error('City not found');
        }

        const { latitude, longitude, name, country } = geoData.results[0];
        const locationString = country ? `${name}, ${country}` : name;

      
        const weatherURL = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`;
        const weatherResponse = await fetch(weatherURL);
        const weatherData = await weatherResponse.json();
        const current = weatherData.current;

        // Display Data
        weatherInfoContent.innerHTML = `
            <div class="weather-row"><span>City</span><span>${locationString}</span></div>
            <div class="weather-row"><span>Temp</span><span>${current.temperature_2m} °C</span></div>
            <div class="weather-row"><span>Weather</span><span>${getWeatherDescription(current.weather_code)}</span></div>
            <div class="weather-row"><span>Humidity</span><span>${current.relative_humidity_2m}%</span></div>
            <div class="weather-row"><span>Wind</span><span>${current.wind_speed_10m} m/s</span></div>
        `;
        
        saveToHistory(name);

    } catch (error) {
        weatherInfoContent.innerHTML = `<div class="error">${error.message === 'City not found' ? 'City not found' : 'Failed to retrieve data'}</div>`;
    }
}

// --- Core Event Loop Lab Logic ---
function triggerFetch(city) {
    // Clear weather UI state
    weatherInfoContent.innerHTML = '';

    // Synchronous execution (1)
    console.log('1️⃣ Sync Start');
    
    // Synchronous execution (2)
    console.log('2️⃣ Sync End');

    // Asynchronous Fetch initial call
    console.log('[ASYNC] Start fetching');
    
    // Call the async function
    fetchWeather(city).then(() => {
        // Data populated
        console.log('[ASYNC] Data received');
    }).catch(() => {});

    // Microtask
    Promise.resolve().then(() => {
        console.log('3️⃣ Promise.then (Microtask)');
    });

    // Macrotask
    setTimeout(() => {
        console.log('4️⃣ setTimeout (Macrotask)');
    }, 0);
}

// --- Listeners ---
form.addEventListener('submit', (e) => {
    e.preventDefault();
    const city = cityInput.value.trim();
    if (city) {
        triggerFetch(city);
    }
});

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    renderHistory();
});
