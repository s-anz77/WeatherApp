import Header from './components/Header'
import WeatherCard from './components/WeatherCard';
import WeatherCarousel from './components/WeatherCarousel';
import { getWeather as fetchWeather } from './getweather';
import { getCityPhoto } from './getweather';
import popularCities from './data/popularcities';
import { useCallback, useEffect, useRef, useState } from 'react';

const defaultCity = popularCities.find((city) => city.name === 'Москва');
const FAVORITES_STORAGE_KEY = 'weather-app-favorites';

function getCityKey(city) {
    return `${Number(city.latitude).toFixed(3)},${Number(city.longitude).toFixed(3)}`;
}

function readFavorites() {
    try {
        const stored = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
        const favorites = stored ? JSON.parse(stored) : [];
        return Array.isArray(favorites)
            ? favorites.filter((city) => Number.isFinite(Number(city?.latitude)) && Number.isFinite(Number(city?.longitude)))
            : [];
    } catch {
        return [];
    }
}

function App() {
    const [selectedCity, setSelectedCity] = useState(defaultCity ?? null);
    const [weather, setWeather] = useState(null);
    const [error, setError] = useState('');
    const [temperatureUnit, setTemperatureUnit] = useState('celsius');
    const [windSpeedUnit, setWindSpeedUnit] = useState('kmh');
    const [favorites, setFavorites] = useState(readFavorites);

    const [cityPhoto, setCityPhoto] = useState(null);
    const selectionRequestRef = useRef(0);
    const initialLoadRef = useRef(false);

    useEffect(() => {
        try {
            window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
        } catch (err) {
            console.warn('Не удалось сохранить избранные города:', err);
        }
    }, [favorites]);

    const toggleFavorite = useCallback((city) => {
        const key = getCityKey(city);
        setFavorites((currentFavorites) => currentFavorites.some((item) => getCityKey(item) === key)
            ? currentFavorites.filter((item) => getCityKey(item) !== key)
            : [...currentFavorites, city]);
    }, []);

    const handleSelectCity = useCallback((city) => {
        const requestId = ++selectionRequestRef.current;
        setSelectedCity(city);
        setWeather(null);
        setCityPhoto(null);
        setError('');

        getCityPhoto(city.latitude, city.longitude)
            .then((photo) => {
                if (requestId === selectionRequestRef.current) setCityPhoto(photo);
            })
            .catch((err) => {
                console.error('Не удалось загрузить фото города:', err);
            });

        fetchWeather(city.latitude, city.longitude)
            .then((data) => {
                if (requestId === selectionRequestRef.current) setWeather(data);
            })
            .catch((err) => {
                if (requestId === selectionRequestRef.current) {
                    console.error('Не удалось загрузить прогноз:', err);
                    setError('weatherLoadError');
                }
            });
    }, []);

    useEffect(() => {
        if (!initialLoadRef.current && defaultCity) {
            initialLoadRef.current = true;
            handleSelectCity(defaultCity);
        }
    }, [handleSelectCity]);

    return (
    <div className="aura-bg">
        <div className="aura-layer-1"></div>
        <div className="aura-layer-2"></div>
        <div className="aura-layer-3"></div>
        <div className='aura-grain'></div>
        <div className="aura-content">
            <Header
                setSelectedCity={handleSelectCity}
                favorites={favorites}
                onRemoveFavorite={toggleFavorite}
            />
            <div className='page-content'>
                {selectedCity && (
                    <WeatherCard
                        key={`${selectedCity.latitude}-${selectedCity.longitude}`}
                        city={selectedCity}
                        weather={weather}
                        photo={cityPhoto}
                        error={error}
                        temperatureUnit={temperatureUnit}
                        windSpeedUnit={windSpeedUnit}
                        onTemperatureUnitChange={setTemperatureUnit}
                        onWindSpeedUnitChange={setWindSpeedUnit}
                        isFavorite={favorites.some((item) => getCityKey(item) === getCityKey(selectedCity))}
                        onToggleFavorite={toggleFavorite}
                    />
                )}
                {/* <Weather cities={cities}/> */}
                <WeatherCarousel
                    onSelectCity={handleSelectCity}
                    temperatureUnit={temperatureUnit}
                    windSpeedUnit={windSpeedUnit}
                />
            </div>
        </div>
    </div>
    )
}

export default App;
