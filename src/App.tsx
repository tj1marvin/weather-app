import { Cloud, CloudRain, Droplets, MapPin, Navigation, Search, Sun, Thermometer, Wind } from "lucide-react";
import React, { useState } from "react";

export default function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchWeather = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!city) return;

    setLoading(true);
    setError("");
    setWeather(null);

    try {
      const geoResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
      );
      
      const geoData = await geoResponse.json();

      if (!geoData.results || geoData.results.length === 0) {
        throw new Error("City not found");
      }

      const { latitude, longitude, name, country, admin1 } = geoData.results[0];

      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`
      );

      if (!weatherResponse.ok) {
        throw new Error("Failed to fetch weather data");
      }

      const weatherData = await weatherResponse.json();

      setWeather({
        name: name,
        locationDetail: admin1 ? `${admin1}, ${country}` : country,
        temp: weatherData.current.temperature_2m,
        humidity: weatherData.current.relative_humidity_2m,
        windSpeed: weatherData.current.wind_speed_10m,
        feelsLike: weatherData.current.apparent_temperature,
        code: weatherData.current.weather_code
      });

    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getWeatherIcon = (code: number) => {
    if (code === 0) return <Sun className="w-20 h-20 text-yellow-400 drop-shadow-[0_0_15px_rgba(250,204,21,0.5)]" />;
    if (code >= 1 && code <= 3) return <Cloud className="w-20 h-20 text-blue-100 drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]" />;
    if (code >= 51 && code <= 67) return <CloudRain className="w-20 h-20 text-blue-400 drop-shadow-[0_0_15px_rgba(96,165,250,0.5)]" />;
    if (code >= 71 && code <= 86) return <Cloud className="w-20 h-20 text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]" />;
    return <CloudRain className="w-20 h-20 text-blue-300" />;
  };

  const getWeatherDescription = (code: number) => {
    if (code === 0) return "Clear Sky";
    if (code >= 1 && code <= 3) return "Partly Cloudy";
    if (code >= 45 && code <= 48) return "Foggy";
    if (code >= 51 && code <= 67) return "Rainy";
    if (code >= 71 && code <= 86) return "Snowy";
    return "Cloudy";
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-slate-950 flex flex-col items-center justify-center p-4 font-sans text-white">
      {/* Animated Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 rounded-full blur-[120px] animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-600/20 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }}></div>

      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .slide-up { animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .float { animation: float 3s ease-in-out infinite; }
        .glass-card {
          background: rgba(255, 255, 255, 0.03);
          backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
        }
        .glass-input {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          transition: all 0.3s ease;
        }
        .glass-input:focus {
          background: rgba(255, 255, 255, 0.08);
          border-color: rgba(96, 165, 250, 0.5);
          box-shadow: 0 0 20px rgba(59, 130, 246, 0.2);
        }
      `}</style>

      <div className="w-full max-w-md glass-card rounded-[2.5rem] p-8 relative z-10 slide-up">
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 via-indigo-400 to-emerald-400 bg-clip-text text-transparent">
              Weather Pulse
            </h1>
            <p className="text-[10px] uppercase tracking-[0.2em] text-blue-400/60 font-semibold">Real-time Forecast</p>
          </div>
          <div className="p-2 bg-white/5 rounded-full border border-white/10">
            <Navigation className="w-4 h-4 text-blue-400" />
          </div>
        </header>

        <form onSubmit={fetchWeather} className="relative mb-8 group">
          <input
            type="text"
            placeholder="Search city..."
            className="w-full glass-input rounded-2xl py-4 px-6 pr-14 outline-none text-lg"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
          <button 
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-blue-500 hover:bg-blue-400 rounded-xl transition-all shadow-lg shadow-blue-500/30 active:scale-95"
          >
            <Search className="w-5 h-5 text-white" />
          </button>
        </form>

        {loading && (
          <div className="text-center py-16 flex flex-col items-center">
            <div className="relative w-16 h-16">
              <div className="absolute top-0 left-0 w-full h-full border-4 border-blue-500/20 rounded-full"></div>
              <div className="absolute top-0 left-0 w-full h-full border-4 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
            </div>
            <p className="mt-6 text-blue-300/60 animate-pulse font-medium">Analyzing Atmosphere...</p>
          </div>
        )}

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-300 p-4 rounded-2xl text-center slide-up">
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        {weather && !loading && (
          <div className="slide-up space-y-10">
            <div className="text-center relative">
              <div className="flex justify-center mb-6 float">
                {getWeatherIcon(weather.code)}
              </div>
              <div className="relative inline-block">
                <span className="text-7xl font-light tracking-tighter">
                  {Math.round(weather.temp)}
                </span>
                <span className="text-3xl font-light text-blue-400 absolute top-2 -right-6">°</span>
              </div>
              <p className="text-xl text-blue-100/80 font-medium mt-2">{getWeatherDescription(weather.code)}</p>
              
              <div className="flex items-center justify-center mt-4 px-4 py-2 bg-white/5 rounded-full w-fit mx-auto border border-white/5">
                <MapPin className="w-3.5 h-3.5 mr-2 text-emerald-400" />
                <span className="text-sm font-medium text-gray-300">{weather.name}, {weather.locationDetail}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="glass-card bg-white/[0.02] p-5 rounded-3xl flex flex-col justify-between hover:bg-white/[0.05] transition-colors border-white/5">
                <Droplets className="w-5 h-5 text-blue-400 mb-3" />
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-gray-500 font-bold">Humidity</p>
                  <p className="text-xl font-semibold">{weather.humidity}%</p>
                </div>
              </div>
              <div className="glass-card bg-white/[0.02] p-5 rounded-3xl flex flex-col justify-between hover:bg-white/[0.05] transition-colors border-white/5">
                <Wind className="w-5 h-5 text-emerald-400 mb-3" />
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-gray-500 font-bold">Wind</p>
                  <p className="text-xl font-semibold">{weather.windSpeed} <span className="text-xs font-normal">km/h</span></p>
                </div>
              </div>
              <div className="glass-card bg-white/[0.02] p-5 rounded-3xl flex items-center justify-between col-span-2 hover:bg-white/[0.05] transition-colors border-white/5">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-orange-500/10 rounded-2xl">
                    <Thermometer className="w-5 h-5 text-orange-400" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-gray-500 font-bold">Apparent Temp</p>
                    <p className="text-lg font-semibold">{Math.round(weather.feelsLike)}°C</p>
                  </div>
                </div>
                <div className="text-[10px] px-3 py-1 bg-white/5 rounded-full text-gray-400">Feels Like</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}