import React, { useState, useEffect } from 'react';
import { Cloud, CloudRain, CloudLightning, CloudSnow, Wind, Thermometer, AlertTriangle } from 'lucide-react';

const WeatherAlert = ({ location }) => {
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [userLocation, setUserLocation] = useState(null);

  // Default location if user location is not available
  const defaultLocation = { lat: 20.5937, lon: 78.9629 }; // Center of India

  useEffect(() => {
    // For demo purposes, we'll use mock data instead of actual API calls
    const mockWeatherData = {
      current: {
        temp: 32,
        humidity: 65,
        wind_speed: 12,
        weather: [{ main: 'Clouds', description: 'scattered clouds' }]
      },
      daily: [
        {
          dt: Date.now() / 1000,
          temp: { max: 33, min: 24 },
          weather: [{ main: 'Clouds', description: 'scattered clouds' }]
        },
        {
          dt: (Date.now() / 1000) + 86400,
          temp: { max: 34, min: 25 },
          weather: [{ main: 'Rain', description: 'light rain' }]
        },
        {
          dt: (Date.now() / 1000) + 172800,
          temp: { max: 30, min: 23 },
          weather: [{ main: 'Rain', description: 'moderate rain' }]
        },
        {
          dt: (Date.now() / 1000) + 259200,
          temp: { max: 29, min: 22 },
          weather: [{ main: 'Clouds', description: 'broken clouds' }]
        },
        {
          dt: (Date.now() / 1000) + 345600,
          temp: { max: 31, min: 23 },
          weather: [{ main: 'Clear', description: 'clear sky' }]
        }
      ]
    };

    // Simulate API call delay
    setTimeout(() => {
      setWeatherData(mockWeatherData);
      generateAlerts(mockWeatherData);
      setLoading(false);
    }, 1000);

    // Try to get user's location if available
    if (location) {
      // In a real app, you would geocode the location string to coordinates
      console.log("User location:", location);
    } else {
      // Try to get browser geolocation
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setUserLocation({
              lat: position.coords.latitude,
              lon: position.coords.longitude
            });
          },
          (err) => {
            console.error("Error getting location:", err);
          }
        );
      }
    }
  }, [location]);
  
  // Function to generate alerts based on weather conditions
  const generateAlerts = (data) => {
    const newAlerts = [];
    
    if (!data) return;
    
    // Check for extreme temperatures
    if (data.current.temp > 40) {
      newAlerts.push({
        type: 'danger',
        icon: <Thermometer className="h-5 w-5 text-red-500" />,
        message: 'Extreme heat alert! Keep crops well-watered and consider shade for sensitive plants.',
      });
    } else if (data.current.temp > 30) {
      newAlerts.push({
        type: 'warning',
        icon: <Thermometer className="h-5 w-5 text-orange-500" />,
        message: 'High temperature alert. Ensure adequate irrigation for your crops.',
      });
    }
    
    // Check for rain in the forecast
    const rainForecast = data.daily.slice(0, 3).some(day => 
      day.weather.some(w => w.main === 'Rain' || w.main === 'Thunderstorm')
    );
    
    if (rainForecast) {
      newAlerts.push({
        type: 'info',
        icon: <CloudRain className="h-5 w-5 text-blue-500" />,
        message: 'Rain expected in the next 3 days. Plan your harvesting and field activities accordingly.',
      });
    }
    
    // Check for strong winds
    if (data.current.wind_speed > 20) {
      newAlerts.push({
        type: 'danger',
        icon: <Wind className="h-5 w-5 text-red-500" />,
        message: 'Strong wind alert! Secure young plants and structures.',
      });
    } else if (data.current.wind_speed > 10) {
      newAlerts.push({
        type: 'warning',
        icon: <Wind className="h-5 w-5 text-orange-500" />,
        message: 'Moderate winds expected. Monitor tall crops and structures.',
      });
    }
    
    // Check for extreme weather events
    data.daily.slice(0, 3).forEach((day, index) => {
      day.weather.forEach(weather => {
        if (weather.main === 'Thunderstorm') {
          newAlerts.push({
            type: 'danger',
            icon: <CloudLightning className="h-5 w-5 text-red-500" />,
            message: `Thunderstorm expected ${index === 0 ? 'today' : index === 1 ? 'tomorrow' : 'in 2 days'}. Take necessary precautions.`,
          });
        } else if (weather.main === 'Snow') {
          newAlerts.push({
            type: 'warning',
            icon: <CloudSnow className="h-5 w-5 text-blue-500" />,
            message: `Snow expected ${index === 0 ? 'today' : index === 1 ? 'tomorrow' : 'in 2 days'}. Protect sensitive crops.`,
          });
        }
      });
    });
    
    setAlerts(newAlerts);
  };
  
  // Function to get weather icon based on weather condition
  const getWeatherIcon = (weatherCode) => {
    switch (weatherCode) {
      case 'Clear':
        return <div className="text-yellow-400">☀️</div>;
      case 'Clouds':
        return <Cloud className="h-6 w-6 text-gray-400" />;
      case 'Rain':
        return <CloudRain className="h-6 w-6 text-blue-400" />;
      case 'Thunderstorm':
        return <CloudLightning className="h-6 w-6 text-purple-500" />;
      case 'Snow':
        return <CloudSnow className="h-6 w-6 text-blue-200" />;
      default:
        return <Cloud className="h-6 w-6 text-gray-400" />;
    }
  };

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-xl shadow-md animate-pulse">
        <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
        <div className="h-32 bg-gray-200 rounded mb-4"></div>
        <div className="h-24 bg-gray-200 rounded"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white p-6 rounded-xl shadow-md border border-red-200">
        <div className="flex items-center justify-center text-red-500 mb-4">
          <AlertTriangle className="h-10 w-10" />
        </div>
        <p className="text-center text-gray-700">{error}</p>
        <button 
          className="mt-4 w-full py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
          onClick={() => window.location.reload()}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow-md">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Weather Forecast & Alerts</h2>
      
      {/* Current Weather */}
      {weatherData && (
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-700">Current Weather</h3>
              <p className="text-3xl font-bold text-gray-800 mt-1">
                {Math.round(weatherData.current.temp)}°C
              </p>
              <p className="text-gray-600 capitalize">
                {weatherData.current.weather[0].description}
              </p>
            </div>
            <div className="text-4xl">
              {getWeatherIcon(weatherData.current.weather[0].main)}
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="bg-blue-50 p-3 rounded-lg">
              <p className="text-sm text-gray-500">Humidity</p>
              <p className="text-lg font-semibold">{weatherData.current.humidity}%</p>
            </div>
            <div className="bg-blue-50 p-3 rounded-lg">
              <p className="text-sm text-gray-500">Wind</p>
              <p className="text-lg font-semibold">{Math.round(weatherData.current.wind_speed * 3.6)} km/h</p>
            </div>
          </div>
        </div>
      )}
      
      {/* Weather Alerts */}
      {alerts.length > 0 && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-3">Weather Alerts</h3>
          <div className="space-y-3">
            {alerts.map((alert, index) => (
              <div 
                key={index} 
                className={`p-3 rounded-lg flex items-start space-x-3 ${
                  alert.type === 'danger' ? 'bg-red-100 text-red-800' : 
                  alert.type === 'warning' ? 'bg-orange-100 text-orange-800' : 
                  'bg-blue-100 text-blue-800'
                }`}
              >
                <div className="flex-shrink-0 mt-0.5">{alert.icon}</div>
                <p className="text-sm">{alert.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* 5-Day Forecast */}
      {weatherData && (
        <div>
          <h3 className="text-lg font-semibold text-gray-700 mb-3">5-Day Forecast</h3>
          <div className="grid grid-cols-5 gap-2">
            {weatherData.daily.slice(0, 5).map((day, index) => {
              const date = new Date(day.dt * 1000);
              const dayName = index === 0 ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'short' });
              
              return (
                <div key={index} className="text-center">
                  <p className="text-sm font-medium text-gray-700">{dayName}</p>
                  <div className="my-2">
                    {getWeatherIcon(day.weather[0].main)}
                  </div>
                  <p className="text-sm">
                    <span className="font-medium">{Math.round(day.temp.max)}°</span>
                    <span className="text-gray-500 ml-1">{Math.round(day.temp.min)}°</span>
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
      
      {/* Crop-specific Weather Tips */}
      <div className="mt-6 p-4 bg-green-50 rounded-lg">
        <h3 className="text-lg font-semibold text-green-800 mb-2">Crop Weather Tips</h3>
        <p className="text-sm text-green-700">
          {weatherData && weatherData.current.temp > 30 
            ? "High temperature alert: Consider additional irrigation for your crops. Water early morning or evening to reduce evaporation."
            : weatherData && weatherData.daily[0].weather[0].main === 'Rain'
            ? "Rain expected: Hold off on applying fertilizers or pesticides as they may wash away. Ensure proper drainage in your fields."
            : "Current weather conditions are favorable for most farming activities. Monitor your crops regularly."
          }
        </p>
      </div>
      
      {/* Voice Alert Option */}
      <div className="mt-6 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-700">Voice Alerts</h3>
          <p className="text-sm text-gray-500">Receive voice alerts for critical weather changes</p>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input type="checkbox" className="sr-only peer" />
          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
        </label>
      </div>
    </div>
  );
};

export default WeatherAlert;