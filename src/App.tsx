import React, { useState, useEffect, useMemo } from 'react';
import { Search, MapPin, Wind, Thermometer, Calendar, CloudSun, TrendingUp } from 'lucide-react';
import { motion } from 'motion/react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { City, WeatherData } from './types';
import { getWeatherDetails, formatDate } from './utils';

export default function App() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [city, setCity] = useState<City | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [searchResults, setSearchResults] = useState<City[]>([]);
  const [showResults, setShowResults] = useState(false);

  const searchCities = async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    
    try {
      const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(searchQuery)}&count=10&language=en&format=json`);
      if (!res.ok) throw new Error('Failed to fetch cities');
      
      const data = await res.json();
      const results = data.results || [];
      
      // Deduplicate and filter out smaller cities if a dominant city with the same name exists
      const uniqueResults = results.filter((result: City, index: number, self: City[]) => {
        // Keep it if it's the first occurrence of this exact location
        const isFirstExact = index === self.findIndex((t) => (
          t.name === result.name && 
          t.admin1 === result.admin1 && 
          t.country === result.country
        ));
        
        if (!isFirstExact) return false;

        // If there's another city with the same name that is vastly larger, skip this small one
        const hasMuchLargerNamesake = self.some(t => 
           t.name === result.name && 
           (t.population || 0) > (result.population || 0) * 10 &&
           (t.population || 0) > 100000
        );
        
        return !hasMuchLargerNamesake;
      }).slice(0, 5); // Keep top 5 unique results

      setSearchResults(uniqueResults);
      setShowResults(true);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      searchCities(query);
    }, 500);
    return () => clearTimeout(timer);
  }, [query]);

  const fetchWeather = async (selectedCity: City) => {
    setLoading(true);
    setError('');
    setShowResults(false);
    
    try {
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${selectedCity.latitude}&longitude=${selectedCity.longitude}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`
      );
      if (!res.ok) throw new Error('Failed to fetch weather data');
      
      const data = await res.json();
      setWeather(data);
      setCity(selectedCity);
      setQuery('');
    } catch (err) {
      setError('Failed to load weather data. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCitySelect = (selectedCity: City) => {
    fetchWeather(selectedCity);
  };

  const chartData = useMemo(() => {
    if (!weather) return [];
    return weather.daily.time.map((time, index) => ({
      name: new Date(time).toLocaleDateString('en-US', { weekday: 'short' }),
      high: Math.round(weather.daily.temperature_2m_max[index]),
      low: Math.round(weather.daily.temperature_2m_min[index]),
    }));
  }, [weather]);

  // Load a default city on mount
  useEffect(() => {
    fetchWeather({
      id: 5128581,
      name: 'New York',
      latitude: 40.71427,
      longitude: -74.00597,
      country: 'United States',
      admin1: 'New York'
    });
  }, []);

  return (
    <div className="bg-slate-950 text-white flex flex-col overflow-x-hidden font-sans relative min-h-screen">
      {/* Atmospheric Background Glows */}
      <div className="absolute top-[-100px] left-[-100px] w-[600px] h-[600px] bg-blue-600/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-100px] right-[-100px] w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[100px] pointer-events-none"></div>

      {/* Top Navigation / Search Bar */}
      <header className="relative z-50 flex flex-col sm:flex-row items-center justify-between px-4 sm:px-8 py-6 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-6 h-6" strokeWidth="2.5">
              <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41m11.32-11.32l1.41-1.41M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </div>
          <h1 className="text-xl font-bold tracking-tight">Weather<span className="text-blue-400">Intelligence</span></h1>
        </div>

        <div className="flex-1 w-full max-w-md mx-auto relative z-20">
          <div className="relative group">
            <input 
              type="text" 
              placeholder="Search city (e.g., San Francisco, CA)" 
              className="w-full bg-slate-900/50 border border-slate-700/50 rounded-full py-3 px-6 pl-12 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all placeholder:text-slate-500 backdrop-blur-md text-white"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => { if (searchResults.length > 0) setShowResults(true) }}
            />
            <Search className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
          </div>
          
          {showResults && searchResults.length > 0 && (
            <ul className="absolute w-full mt-2 bg-slate-900 border border-slate-700 rounded-xl shadow-lg max-h-60 overflow-auto py-1 text-left z-50">
              {searchResults.map((result, index) => (
                <li key={`${result.id}-${index}`}>
                  <button
                    className="w-full text-left px-4 py-3 hover:bg-slate-800 flex items-center transition-colors border-b border-slate-800 last:border-0"
                    onClick={() => handleCitySelect(result)}
                  >
                    <MapPin className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
                    <span className="font-medium">{result.name}</span>
                    <span className="text-slate-400 text-sm ml-2 truncate">
                      {result.admin2 ? `${result.admin2}, ` : ''}{result.admin1 ? `${result.admin1}, ` : ''}{result.country}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="hidden sm:flex gap-4 items-center">
          <span className="text-sm text-slate-400">v2.4.0</span>
          <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700"></div>
        </div>
      </header>

      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 pb-8 flex flex-col">
        {error && (
          <div className="bg-red-900/50 text-red-200 border border-red-800/50 p-4 rounded-xl text-center mb-8 backdrop-blur-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center items-center py-20 flex-1">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        ) : weather && city ? (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1"
          >
            {/* Left Section: Current Weather & Insights */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              
              {/* Hero Current Weather Card */}
              <div className="bg-gradient-to-br from-blue-600/40 to-indigo-900/40 rounded-3xl p-6 sm:p-10 border border-blue-400/20 backdrop-blur-xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center">
                <div className="relative z-10">
                  <p className="text-blue-200 text-sm font-medium tracking-widest uppercase mb-1 flex items-center">
                    <MapPin className="w-4 h-4 mr-1 inline" /> {city.country}
                  </p>
                  <h2 className="text-4xl sm:text-5xl font-bold mb-2">{city.name}</h2>
                  <p className="text-slate-300">
                    {formatDate(weather.current_weather.time)} • {getWeatherDetails(weather.current_weather.weathercode).label}
                  </p>
                  
                  <div className="mt-8 sm:mt-12 flex items-baseline gap-4">
                    <span className="text-8xl sm:text-9xl font-black tracking-tighter">{Math.round(weather.current_weather.temperature)}°</span>
                    <span className="text-3xl text-blue-200 opacity-60">C</span>
                  </div>
                </div>
                
                <div className="text-left md:text-right mt-8 md:mt-0 relative z-10 w-full md:w-auto">
                  <div className="mb-8 flex justify-start md:justify-end">
                    {(() => {
                      const details = getWeatherDetails(weather.current_weather.weathercode);
                      const Icon = details.Icon;
                      return <Icon className="w-24 h-24 sm:w-32 sm:h-32 text-yellow-400 filter drop-shadow-[0_0_20px_rgba(250,204,21,0.4)]" strokeWidth={1.5} />;
                    })()}
                  </div>
                  <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                    <div className="text-left md:text-right">
                      <p className="text-xs text-blue-200/60 uppercase tracking-wider">Wind</p>
                      <p className="text-lg font-semibold">{weather.current_weather.windspeed} km/h</p>
                    </div>
                    <div className="text-left md:text-right">
                      <p className="text-xs text-blue-200/60 uppercase tracking-wider">High / Low</p>
                      <p className="text-lg font-semibold">{Math.round(weather.daily.temperature_2m_max[0])}° / {Math.round(weather.daily.temperature_2m_min[0])}°</p>
                    </div>
                    <div className="text-left md:text-right">
                      <p className="text-xs text-blue-200/60 uppercase tracking-wider">Condition</p>
                      <p className="text-lg font-semibold">{getWeatherDetails(weather.current_weather.weathercode).label}</p>
                    </div>
                    <div className="text-left md:text-right">
                      <p className="text-xs text-blue-200/60 uppercase tracking-wider">Timezone</p>
                      <p className="text-lg font-semibold truncate max-w-[120px]">{weather.timezone}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Planning Recommendations */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1">
                {(() => {
                  const details = getWeatherDetails(weather.current_weather.weathercode, weather.current_weather.temperature);
                  return (
                    <>
                      <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 backdrop-blur-sm">
                        <div className="w-10 h-10 bg-emerald-500/10 text-emerald-400 rounded-lg flex items-center justify-center mb-4">
                           <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-6 h-6" strokeWidth="2"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" /></svg>
                        </div>
                        <h3 className="font-bold mb-2">Daily Commute</h3>
                        <p className="text-sm text-slate-400 leading-relaxed">
                          {details.recommendations.commute}
                        </p>
                      </div>
                      
                      <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 backdrop-blur-sm">
                        <div className="w-10 h-10 bg-orange-500/10 text-orange-400 rounded-lg flex items-center justify-center mb-4">
                           <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-6 h-6" strokeWidth="2"><path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82zM7 7h.01" /></svg>
                        </div>
                        <h3 className="font-bold mb-2">Outfit Suggestion</h3>
                        <p className="text-sm text-slate-400 leading-relaxed">
                          {details.recommendations.outfit}
                        </p>
                      </div>

                      <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 backdrop-blur-sm">
                        <div className="w-10 h-10 bg-blue-500/10 text-blue-400 rounded-lg flex items-center justify-center mb-4">
                           <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-6 h-6" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3" /></svg>
                        </div>
                        <h3 className="font-bold mb-2">Activity Radar</h3>
                        <p className="text-sm text-slate-400 leading-relaxed">
                          {details.recommendations.activity}
                        </p>
                      </div>
                    </>
                  );
                })()}
              </div>

              {/* Temperature Trend Chart */}
              <div className="bg-slate-900/60 border border-white/5 rounded-3xl p-6 backdrop-blur-xl">
                <h3 className="text-lg font-semibold mb-6 px-2 flex items-center">
                   <TrendingUp className="w-5 h-5 mr-2 text-blue-400" />
                   Temperature Trends
                </h3>
                <div className="h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorHigh" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                      <XAxis dataKey="name" stroke="#94a3b8" tick={{fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                      <YAxis stroke="#94a3b8" tick={{fill: '#94a3b8'}} axisLine={false} tickLine={false} tickFormatter={(val) => `${val}°`} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.5rem', color: '#f8fafc' }}
                        itemStyle={{ color: '#f8fafc' }}
                      />
                      <Area type="monotone" dataKey="high" name="High" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorHigh)" />
                      <Area type="monotone" dataKey="low" name="Low" stroke="#64748b" strokeWidth={2} fillOpacity={0} strokeDasharray="5 5" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Right Section: 7-Day Forecast */}
            <div className="lg:col-span-4 flex flex-col">
              <div className="bg-slate-900/60 border border-white/5 rounded-3xl flex-1 p-6 backdrop-blur-xl flex flex-col">
                <h3 className="text-lg font-semibold mb-6 px-2 flex items-center">
                   <Calendar className="w-5 h-5 mr-2 text-blue-400" />
                   7-Day Forecast
                </h3>
                
                <div className="flex flex-col gap-1">
                  {weather.daily.time.map((time, index) => {
                    const details = getWeatherDetails(weather.daily.weathercode[index]);
                    const Icon = details.Icon;
                    const isToday = index === 0;
                    
                    return (
                      <div 
                        key={time} 
                        className={`flex items-center justify-between p-4 rounded-xl transition-all cursor-default ${
                          isToday ? 'bg-white/5 border border-blue-500/30' : 'border border-transparent hover:border-slate-700 hover:bg-slate-800/50'
                        }`}
                      >
                        <span className="w-12 font-medium">{isToday ? 'Today' : new Date(time).toLocaleDateString('en-US', { weekday: 'short' })}</span>
                        <Icon className={`w-6 h-6 ${isToday ? 'text-blue-400' : 'text-slate-400'}`} />
                        <span className="text-sm text-slate-400 flex-1 ml-4 hidden sm:block">{details.label}</span>
                        <div className="flex gap-3 min-w-[60px] justify-end font-mono">
                          <span className="font-bold text-white">{Math.round(weather.daily.temperature_2m_max[index])}°</span>
                          <span className="text-slate-500">{Math.round(weather.daily.temperature_2m_min[index])}°</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Status Footer Inside Sidebar */}
                <div className="mt-auto pt-6 border-t border-white/5">
                  <div className="flex items-center gap-2 text-xs text-blue-400 font-medium">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                    </span>
                    Connected to Open-Meteo API
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="flex-1"></div>
        )}
      </main>

      {/* Bottom Status Bar */}
      <footer className="relative z-10 px-8 py-3 bg-slate-900/80 border-t border-white/5 flex items-center justify-between text-[10px] text-slate-500 uppercase tracking-widest mt-auto">
        <div className="flex gap-6">
          <span>Weather-Int</span>
          <span className="hidden sm:inline">Build: PROD</span>
        </div>
        <div className="flex gap-4">
          <span className="text-slate-400">Powered by <span className="text-blue-500/80">Google AI Studio</span></span>
        </div>
      </footer>
    </div>
  );
}
