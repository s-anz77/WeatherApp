import '../css/header.css'
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import logo from '../images/weather-logo.png'
import CitySearch from './CitySearch';
import { getLocationName } from '../getweather';
import { getLocalizedCityLabel } from '../utils/localizeCity';

const Header = (props) => {
    const [locationLoading, setLocationLoading] = useState(false);
    const [locationError, setLocationError] = useState('');
    const [favoritesOpen, setFavoritesOpen] = useState(false);
    const { t, i18n } = useTranslation();
    const language = i18n.resolvedLanguage || i18n.language;

    function handleUseLocation() {
        setLocationError('');

        if (!navigator.geolocation) {
            setLocationError('locationUnsupported');
            return;
        }

        setLocationLoading(true);
        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                getLocationName(coords.latitude, coords.longitude, language)
                    .then((place) => {
                        const locationName = [place.city, place.country].filter(Boolean).join(', ');
                        props.setSelectedCity({
                            name: t('myLocation'),
                            locationName,
                            country: '',
                            isCurrentLocation: true,
                            latitude: coords.latitude,
                            longitude: coords.longitude,
                        });
                    })
                    .catch(() => {
                        props.setSelectedCity({
                            name: t('myLocation'),
                            country: '',
                            isCurrentLocation: true,
                            latitude: coords.latitude,
                            longitude: coords.longitude,
                        });
                    })
                    .finally(() => setLocationLoading(false));
            },
            (error) => {
                const message = error.code === error.PERMISSION_DENIED
                    ? 'locationPermission'
                    : 'locationError';
                setLocationError(message);
                setLocationLoading(false);
            },
            { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
        );
    }

    return (
        <header>
            <div className='nav1'>
                <div className='logo'>
                    <img src={logo} alt="WeatherApp" />
                </div>
                <h1>WeatherApp</h1>
            </div>
            <CitySearch onSelectCity={props.setSelectedCity}/>
            <div className="weather-header-actions">
                <div className="weather-language-switch" role="radiogroup" aria-label={t('language')}>
                    <span
                        className={`weather-language-switch__thumb${language === 'en' ? ' is-english' : ''}`}
                        aria-hidden="true"
                    />
                    {['ru', 'en'].map((option) => (
                        <button
                            key={option}
                            className="weather-language-switch__option"
                            type="button"
                            role="radio"
                            aria-checked={language === option}
                            aria-label={option.toUpperCase()}
                            onClick={() => i18n.changeLanguage(option)}
                        >
                            {option.toUpperCase()}
                        </button>
                    ))}
                </div>
                <button
                    className="weather-location-button"
                    type="button"
                    onClick={handleUseLocation}
                    disabled={locationLoading}
                    aria-label={t('showWeatherByLocation')}
                    title={t('weatherByLocation')}
                >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                        <circle cx="12" cy="10" r="2.5" />
                    </svg>
                    <span>{locationLoading ? t('determiningLocation') : t('myLocation')}</span>
                </button>
            </div>
            <div className="weather-favorites">
                <button
                    className="weather-favorites__toggle"
                    type="button"
                    aria-expanded={favoritesOpen}
                    aria-controls="weather-favorites-list"
                    onClick={() => setFavoritesOpen((open) => !open)}
                >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="m12 3 2.78 5.63 6.22.9-4.5 4.38 1.06 6.19L12 17.18l-5.56 2.92 1.06-6.19L3 9.53l6.22-.9L12 3Z" />
                    </svg>
                    <span>{t('favorites')}</span>
                    {props.favorites.length > 0 && <span className="weather-favorites__count">{props.favorites.length}</span>}
                </button>
                {favoritesOpen && (
                    <div className="weather-favorites__list" id="weather-favorites-list">
                        {props.favorites.length > 0 ? props.favorites.map((city) => (
                            <div className="weather-favorites__row" key={`${city.latitude}-${city.longitude}`}>
                                <button
                                    className="weather-favorites__item"
                                    type="button"
                                    onClick={() => {
                                        props.setSelectedCity(city);
                                        setFavoritesOpen(false);
                                    }}
                                >
                                    {getLocalizedCityLabel(city, t)}
                                </button>
                                <button
                                    className="weather-favorites__remove"
                                    type="button"
                                    aria-label={t('removeFavorite', { city: getLocalizedCityLabel(city, t) })}
                                    title={t('removeFavoriteTitle')}
                                    onClick={() => props.onRemoveFavorite(city)}
                                >
                                    <svg viewBox="0 0 24 24" aria-hidden="true">
                                        <path d="m12 3 2.78 5.63 6.22.9-4.5 4.38 1.06 6.19L12 17.18l-5.56 2.92 1.06-6.19L3 9.53l6.22-.9L12 3Z" />
                                        <path d="M4 4 20 20" />
                                    </svg>
                                </button>
                            </div>
                        )) : (
                            <p className="weather-favorites__empty">{t('favoritesEmpty')}</p>
                        )}
                    </div>
                )}
            </div>
            {locationError && <p className="weather-location-status" role="status">{t(locationError)}</p>}
        </header>
    )
}

export default Header;
