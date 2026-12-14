const trigger = document.querySelector('.day-trigger');
const menu = document.querySelector('.day-menu');
let forecastData = null;
const whole = document.querySelector('.area');

trigger.onclick = () => menu.classList.toggle('show');

menu.onclick = (e) => {
  if (!e.target.matches('.day-option')) return;

  menu.querySelector('.active')?.classList.remove('active');
  e.target.classList.add('active');
  trigger.querySelector('span').textContent = e.target.textContent;
  menu.classList.remove('show');

  if (!forecastData) return;

const selectedDay = e.target.textContent.trim();

const selectedDate = forecastData.daily.time.find((date) => {
  const weekday = new Date(`${date}T12:00:00`).toLocaleDateString(
    "en-US",
    { weekday: "long" }
  );
  return weekday===selectedDay;  
  });
  if (selectedDate){
   selectedForecastDate = selectedDate;
   renderHourlyForecast(selectedDate); 
  }  
};

document.onclick = (e) => {
  if (!e.target.closest('.day-dropdown')) menu.classList.remove('show');


  if (!e.target.closest('.units-dropdown')) {
    units.classList.remove('show');
    unitbut.setAttribute('aria-expanded', 'false');
  }
}
const units=document.querySelector(".units-menu");
const unitbut=document.querySelector(".dropbut");
const unitTrigger=document.querySelector(".group");
const switchUnits = document.querySelector('.switch-units');
let isImperial = false;
let selectedForecastDate = null;

function getSelectedUnits() {
  return {
    temperature: document.querySelector('input[name="temperature"]:checked').value,
    speed: document.querySelector('input[name="speed"]:checked').value,
    precipitation: document.querySelector('input[name="precipitation"]:checked').value,
  };
}

function convertTemperature(celsius) {
  const selectedUnit = getSelectedUnits().temperature;
  return selectedUnit === "fahrenheit"
    ? `${Math.round((celsius * 9) / 5 + 32)}°F`
    : `${Math.round(celsius)}°C`;
}

function convertWindSpeed(kmh) {
  const selectedUnit = getSelectedUnits().speed;
  return selectedUnit === "mph"
    ? `${Math.round(kmh * 0.621371)} mph`
    : `${Math.round(kmh)} km/h`;
}

function convertPrecipitation(mm) {
  const selectedUnit = getSelectedUnits().precipitation;
  if (selectedUnit === "in") {
    const inches = mm / 25.4;
    return `${inches.toFixed(inches > 0 ? 2 : 0)} in`;
  }
  return `${Math.round(mm)} mm`;
}

function renderWeatherUnits() {
  if (!forecastData) return;

  const current = forecastData.current;
  document.querySelector(".current-temperature").textContent = convertTemperature(current.temperature_2m);
  document.querySelector(".eight-a .a2").textContent = convertTemperature(current.apparent_temperature);
  document.querySelector(".eight-c .c2").textContent = convertWindSpeed(current.wind_speed_10m);
  document.querySelector(".eight-d .d2").textContent = convertPrecipitation(current.precipitation);

  const daily = forecastData.daily;
  const firstDate = selectedForecastDate || daily.time[0];
  renderDailyForecastTemperatures(daily);
  renderHourlyForecast(firstDate);
}

function renderDailyForecastTemperatures(daily) {
  const dailyData = document.querySelectorAll(".nine-grid > div");

  dailyData.forEach((card, index) => {
    const temperatures = card.querySelectorAll("span");
    temperatures[0].textContent = convertTemperature(daily.temperature_2m_max[index]);
    temperatures[1].textContent = convertTemperature(daily.temperature_2m_min[index]);
  });
}

switchUnits.onclick = () => {
  isImperial = !isImperial;

  document.querySelector(
    `input[name="temperature"][value="${isImperial ? 'fahrenheit' : 'celsius'}"]`
  ).checked = true;

  document.querySelector(
    `input[name="speed"][value="${isImperial ? 'mph' : 'km/h'}"]`
  ).checked = true;

  document.querySelector(
    `input[name="precipitation"][value="${isImperial ? 'in' : 'mm'}"]`
  ).checked = true;

  switchUnits.textContent = isImperial ? 'Switch to Metric' : 'Switch to Imperial';
  renderWeatherUnits();
};
unitTrigger.onclick = () => {
  units.classList.toggle('show');
  unitbut.setAttribute('aria-expanded', units.classList.contains('show'));
};

document.querySelectorAll(
  'input[name="temperature"], input[name="speed"], input[name="precipitation"]'
).forEach((input) => {
  input.onchange = () => {
    const selectedUnits = getSelectedUnits();
    isImperial =
      selectedUnits.temperature === "fahrenheit" &&
      selectedUnits.speed === "mph" &&
      selectedUnits.precipitation === "in";
    switchUnits.textContent = isImperial ? "Switch to Metric" : "Switch to Imperial";
    renderWeatherUnits();
  };
});
const searchForm = document.querySelector(".tff");
const searchInput = document.querySelector(".four");
const searchStatus = document.querySelector(".search-status");
const searchButton = searchForm.querySelector('button[type="submit"]');

function getWeatherIcon(weatherCode) {
  if (weatherCode === 0) return "assets/images/icon-sunny.webp";
  if (weatherCode === 1 || weatherCode === 2) return "assets/images/icon-partly-cloudy.webp";
  if (weatherCode === 3) return "assets/images/icon-overcast.webp";
  if (weatherCode === 45 || weatherCode === 48) return "assets/images/icon-fog.webp";
  if ((weatherCode >= 51 && weatherCode <= 57) || weatherCode === 80) return "assets/images/icon-drizzle.webp";
  if ((weatherCode >= 61 && weatherCode <= 67) || (weatherCode >= 81 && weatherCode <= 82)) return "assets/images/icon-rain.webp";
  if ((weatherCode >= 71 && weatherCode <= 77) || weatherCode === 85 || weatherCode === 86) return "assets/images/icon-snow.webp";
  if (weatherCode >= 95 && weatherCode <= 99) return "assets/images/icon-storm.webp";
  return "assets/images/icon-overcast.webp";
}

function setWeatherIcon(image, weatherCode) {
  image.src = getWeatherIcon(weatherCode);
  image.alt = "";
}

searchForm.addEventListener("submit", async (event) => {
   event.preventDefault();
   let city = searchInput.value.trim();
   if(!city){
    searchStatus.textContent='please enter a city'
    ;
    return;}
    searchStatus.textContent = "Search in progress";
    searchStatus.classList.add("is-loading");
    searchButton.disabled=true;
  try{
    const location =  await findLocation(city);
    if(!location){
      searchStatus.textContent = "No search result found!";
      whole.classList.add('is-hidden');
      return;
    }
    const weatherData= await getCurrentWeather(location.latitude,location.longitude);
    whole.classList.remove("is-hidden");
    forecastData = weatherData;
    selectedForecastDate = forecastData.daily.time[0];
    const current = weatherData.current;

    const temp = document.querySelector('.current-temperature');
    temp.textContent = convertTemperature(current.temperature_2m);

    const humi = document.querySelector('.eight-b .b2');
    humi.textContent = `${current.relative_humidity_2m} %`;

    const feels = document.querySelector('.eight-a .a2');
    feels.textContent = convertTemperature(current.apparent_temperature);

    const wind = document.querySelector('.eight-c .c2');
    wind.textContent = convertWindSpeed(current.wind_speed_10m);

    const prep = document.querySelector('.eight-d .d2');
    prep.textContent = convertPrecipitation(current.precipitation);

    const place = document.querySelector('.six-ap');
    place.textContent = `${location.name}  ,${location.country}`;

    const currentIcon = document.querySelector('.six-b img');
    setWeatherIcon(currentIcon, current.weather_code);

    const time = document.querySelector('.six-bp');
    time.textContent = `${ new Date(current.time).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric", year: "numeric"})}`;

    const dailyData = document.querySelectorAll(".nine-grid > div")
    
    const daily = weatherData.daily;
    
    dailyData.forEach((card,index) =>{
      const dayLabel = card.querySelector("p");
dayLabel.textContent = new Date(`${daily.time[index]}T12:00:00`)
  .toLocaleDateString("en-US", { weekday: "short" });

const temperatures = card.querySelectorAll("span");
temperatures[0].textContent = convertTemperature(daily.temperature_2m_max[index]);
temperatures[1].textContent = convertTemperature(daily.temperature_2m_min[index]);
setWeatherIcon(card.querySelector("img"), daily.weather_code[index]);

    })
    renderHourlyForecast(selectedForecastDate);
    searchStatus.textContent = "";
  
    
  }
  catch (error){
  console.error("Location lookup failed:",error);
 searchStatus.textContent='could not load weather.Please try again';
  
}
  finally{
    searchButton.disabled=false;
    searchStatus.classList.remove("is-loading");
  }
;
   });
async function findLocation(city) {
  const params = new URLSearchParams({
    name: city,
    count: "5",
    language: "en",
    format: "json",
  });

  const url = `https://geocoding-api.open-meteo.com/v1/search?${params}`;
  const response = await fetch(url);
  if(!response.ok){
    throw new Error(`HTTP error status:${response.status}`);
  }
  const data = await response.json();
  if(!data.results || data.results.length===0){
    console.log("location not found");
    return;
  }
  const geo = data.results[0];
  console.log({
    name: geo.name,
    country: geo.country,
    latitude: geo.latitude,
    longitude: geo.longitude,
  });
  return geo;
}
async function getCurrentWeather(latitude, longitude) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m",
    timezone: "auto",
    daily:"temperature_2m_max,temperature_2m_min,weather_code",
    forecast_days : "7",
    hourly : "temperature_2m,weather_code",


  });
  const url = `https://api.open-meteo.com/v1/forecast?${params}`;
  const weath = await fetch(url);
  if(!weath.ok){
    throw new Error(`HTTP error status:${weath.status}`);
  }
  const result =  await weath.json();
  return result;
  }
  
  function renderHourlyForecast(selectedDate){
    const hourly = forecastData.hourly;


const startIndex = hourly.time.findIndex(
  (time) => time === `${selectedDate}T15:00`
);

if (startIndex === -1) {
  console.error("Could not find 3 PM data for the first forecast day");
} else {
  const hourlyCards = document.querySelectorAll(".ten > div");

  hourlyCards.forEach((card, cardIndex) => {
    const dataIndex = startIndex + cardIndex;
    const paragraphs = card.querySelectorAll("p");
     paragraphs[0].textContent = `${ new Date(hourly.time[dataIndex]).toLocaleTimeString("en-US", { hour: "numeric" })}`;
    paragraphs[1].textContent = convertTemperature(hourly.temperature_2m[dataIndex]);
     setWeatherIcon(card.querySelector("img"), hourly.weather_code[dataIndex]);
  });
}
  }

  






  
 




