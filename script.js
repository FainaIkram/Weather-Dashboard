const searchBox = document.getElementById("search");
const result = document.getElementById("result");
const forecastEl = document.getElementById("forecast");
const locBtn = document.getElementById("loc");

const iconMap = {
  sunny: "https://openweathermap.org/img/wn/01d@2x.png",
  clear: "https://openweathermap.org/img/wn/01n@2x.png",
  "partly cloudy": "https://openweathermap.org/img/wn/02d@2x.png",
  cloudy: "https://openweathermap.org/img/wn/03d@2x.png",
  overcast: "https://openweathermap.org/img/wn/04d@2x.png",
  mist: "https://openweathermap.org/img/wn/50d@2x.png",
  fog: "https://openweathermap.org/img/wn/50d@2x.png",
  "patchy rain": "https://openweathermap.org/img/wn/09d@2x.png",
  "patchy rain possible": "https://openweathermap.org/img/wn/09d@2x.png",
  "light rain": "https://openweathermap.org/img/wn/10d@2x.png",
  "moderate rain": "https://openweathermap.org/img/wn/10d@2x.png",
  "heavy rain": "https://openweathermap.org/img/wn/10d@2x.png",
  thunderstorm: "https://openweathermap.org/img/wn/11d@2x.png",
  snow: "https://openweathermap.org/img/wn/13d@2x.png",
  "light snow": "https://openweathermap.org/img/wn/13d@2x.png",
  "heavy snow": "https://openweathermap.org/img/wn/13d@2x.png",
};

async function fetchJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Network error");
  return res.json();
}

function getIcon(desc, fallback) {
  desc = desc.toLowerCase();
  for (const key in iconMap) {
    if (desc.includes(key)) {
      return iconMap[key];
    }
  }
  return fallback;
}

function renderCurrent(data, cityName = "") {
  const current = data.current_condition[0];
  const name =
    cityName || data.nearest_area?.[0]?.areaName?.[0]?.value || "Your Location";
  const desc = current.weatherDesc[0].value;
  const icon = getIcon(desc, current.weatherIconUrl[0].value);

  result.innerHTML = `
    <h2>${name}</h2>
    <div class="small">${desc}</div>
    <img alt="${desc}" src="${icon}" style="width:70px;"/>
    <p style="font-size: 2rem; margin: 8px 0;">${current.temp_C}°C</p>
    <div class="small">Feels like ${current.FeelsLikeC}°C • Humidity ${current.humidity}% • Wind ${current.windspeedKmph} km/h</div>
  `;
}

function renderForecast(data) {
  const days = data.weather.slice(0, 3);
  forecastEl.innerHTML = days
    .map((d) => {
      const avgTemp = d.avgtempC;
      const desc = d.hourly[4].weatherDesc[0].value;
      const fallbackIcon = d.hourly[4].weatherIconUrl[0].value;
      const icon = getIcon(desc, fallbackIcon);

      return `
      <div class="card">
        <div class="badge">${d.date}</div>
        <img alt="${desc}" src="${icon}" style="width:60px;"/>
        <p style="font-size: 1.5rem; margin: 8px 0;">${avgTemp}°C</p>
        <div class="small">${desc}</div>
      </div>
    `;
    })
    .join("");
}

async function searchCity(city) {
  if (!city) return;
  result.textContent = "Loading...";
  forecastEl.innerHTML = "";
  try {
    const data = await fetchJSON(
      `https://wttr.in/${encodeURIComponent(city)}?format=j1`
    );
    renderCurrent(data, city);
    renderForecast(data);
  } catch (e) {
    result.textContent = "City not found or network error.";
  }
}

searchBox.addEventListener("keyup", (e) => {
  if (e.key === "Enter") searchCity(searchBox.value.trim());
});

locBtn.addEventListener("click", async () => {
  result.textContent = "Loading...";
  forecastEl.innerHTML = "";
  try {
    const data = await fetchJSON("https://wttr.in/?format=j1");
    renderCurrent(data);
    renderForecast(data);
  } catch {
    result.textContent = "Location fetch failed.";
  }
});
