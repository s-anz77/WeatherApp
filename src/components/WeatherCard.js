import '../css/weather-card.css';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import sunnyIcon from '../weathericons/sunny.svg';
import cloudyIcon from '../weathericons/cloudy.svg';
import rainyIcon from '../weathericons/rainy.svg';
import lightningIcon from '../weathericons/lightning.svg'
import { formatTemperature, formatWindSpeed, temperatureLabel, windSpeedLabel } from '../utils/weatherUnits';
import { getLocalizedCityLabel } from '../utils/localizeCity';

function getWeatherIcon(code, maxTemperature, maxWindSpeed) {
    if ([56, 57, 66, 67].includes(code)) return { emoji: '🧊', key: 'icy' };
    if ([71, 73, 75, 77, 85, 86].includes(code)) return { emoji: '🌨️', key: 'snow' };
    if ([95, 96, 99].includes(code)) return { src: lightningIcon, key: 'thunderstorm' };
    if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) {
        return { src: rainyIcon, key: 'rain' };
    }
    if (maxWindSpeed >= 50) return { emoji: '💨', key: 'strongWind' };
    if (maxTemperature <= 0) return { emoji: '❄️', key: 'frost' };
    if ([45, 48].includes(code)) return { emoji: '🌫️', key: 'fog' };
    if (code === 0) return { src: sunnyIcon, key: 'clear' };
    if (code === 1) return { emoji: '🌤️', key: 'partlyCloudy' };
    if ([2, 3].includes(code)) return { src: cloudyIcon, key: 'cloudy' };
    return { emoji: '🌡️', key: 'variable' };
}

function formatLocalTime(dateTime) {
    return dateTime?.split('T')[1]?.slice(0, 5) ?? '—';
}

function getMinutesOfDay(dateTime) {
    const time = dateTime?.split('T')[1];
    if (!time) return null;
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
}

function getPercentOfDay(minutes) {
    return minutes === null ? undefined : `${(minutes / 1440) * 100}%`;
}

function WeatherCard({
    city,
    weather,
    photo,
    error,
    temperatureUnit,
    windSpeedUnit,
    onTemperatureUnitChange,
    onWindSpeedUnitChange,
    isFavorite,
    onToggleFavorite,
}) {
    const [dayIndex, setDayIndex] = useState(0);
    const { t, i18n } = useTranslation();
    const language = i18n.resolvedLanguage || i18n.language;
    const style = photo ? { backgroundImage: `url("${photo}")` } : undefined;
    const daily = weather?.daily;
    const dayCount = daily?.time?.length ?? 0;
    const icon = daily
        ? getWeatherIcon(
            daily.weather_code[dayIndex],
            daily.temperature_2m_max[dayIndex],
            daily.wind_speed_10m_max[dayIndex]
        )
        : null;
    const iconLabel = icon ? t(`weatherConditions.${icon.key}`) : '';
    const selectedDate = daily?.time?.[dayIndex];
    const sunrise = daily?.sunrise?.[dayIndex];
    const sunset = daily?.sunset?.[dayIndex];
    const sunriseMinutes = getMinutesOfDay(sunrise);
    const sunsetMinutes = getMinutesOfDay(sunset);
    const currentTime = weather?.current?.time;
    const currentMinutes = getMinutesOfDay(currentTime);
    const isSelectedToday = selectedDate && currentTime?.startsWith(selectedDate);
    const hourlyPoints = weather?.hourly?.time
        ?.reduce((points, time, index) => {
            if (time.startsWith(selectedDate ?? '')) {
                points.push({ time, temperature: weather.hourly.temperature_2m[index] });
            }
            return points;
        }, []) ?? [];
    const temperatures = hourlyPoints.map((point) => point.temperature).filter(Number.isFinite);
    const rawMin = temperatures.length ? Math.min(...temperatures) : 0;
    const rawMax = temperatures.length ? Math.max(...temperatures) : 1;
    const chartMin = Math.floor(rawMin / 5) * 5;
    const chartMax = Math.max(chartMin + 5, Math.ceil(rawMax / 5) * 5);
    const chartLeft = 48;
    const chartRight = 700;
    const chartTop = 18;
    const chartBottom = 170;
    const chartX = (index) => chartLeft + (index / Math.max(hourlyPoints.length - 1, 1)) * (chartRight - chartLeft);
    const chartY = (temperature) => chartBottom - ((temperature - chartMin) / (chartMax - chartMin)) * (chartBottom - chartTop);
    const temperaturePath = hourlyPoints
        .map((point, index) => `${index === 0 ? 'M' : 'L'} ${chartX(index)} ${chartY(point.temperature)}`)
        .join(' ');
    const chartTicks = Array.from({ length: 5 }, (_, index) => ({
        hour: index * 6,
        pointIndex: Math.min(index * 6, hourlyPoints.length - 1),
        x: chartLeft + (index / 4) * (chartRight - chartLeft),
    }));
    const formattedDate = selectedDate
        ? new Intl.DateTimeFormat(language === 'en' ? 'en-US' : 'ru-RU', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
        }).format(new Date(`${selectedDate}T12:00:00`))
        : '';
    const loading = !weather && !error;

    return (
        <section className="weather-card" style={style} aria-busy={loading}>
            {weather && dayCount > 0 && (
                <div className="weather-card__day-nav">
                    <button
                        type="button"
                        aria-label={t('previousDay')}
                        disabled={dayIndex === 0}
                        onClick={() => setDayIndex((index) => Math.max(0, index - 1))}
                    >
                        <span className="weather-card__arrow weather-card__arrow--left" aria-hidden="true" />
                    </button>
                    <p className="weather-card__date">{formattedDate}</p>
                    <button
                        type="button"
                        aria-label={t('nextDay')}
                        disabled={dayIndex >= dayCount - 1}
                        onClick={() => setDayIndex((index) => Math.min(dayCount - 1, index + 1))}
                    >
                        <span className="weather-card__arrow weather-card__arrow--right" aria-hidden="true" />
                    </button>
                </div>
            )}
            {loading && (
                <div className="weather-card__skeleton-day-nav" aria-hidden="true">
                    <span className="weather-card__skeleton-arrow" />
                    <span className="weather-card__skeleton-date" />
                    <span className="weather-card__skeleton-arrow" />
                </div>
            )}
            <div className="weather-card__topline">
                <div className="weather-card__city-title">
                    <h2>{getLocalizedCityLabel(city, t)}</h2>
                    <button
                        className={`weather-card__favorite-button${isFavorite ? ' is-favorite' : ''}`}
                        type="button"
                        aria-label={isFavorite ? t('removeFavoriteTitle') : t('addFavorite')}
                        aria-pressed={isFavorite}
                        title={isFavorite ? t('removeFavoriteTitle') : t('addFavorite')}
                        onClick={() => onToggleFavorite(city)}
                    >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="m12 3 2.78 5.63 6.22.9-4.5 4.38 1.06 6.19L12 17.18l-5.56 2.92 1.06-6.19L3 9.53l6.22-.9L12 3Z" />
                        </svg>
                    </button>
                </div>
                <div className="weather-card__unit-switches">
                    <div className="weather-card__unit-group" role="group" aria-label={t('temperatureUnit')}>
                        <button type="button" aria-pressed={temperatureUnit === 'celsius'} onClick={() => onTemperatureUnitChange('celsius')}>°C</button>
                        <button type="button" aria-pressed={temperatureUnit === 'fahrenheit'} onClick={() => onTemperatureUnitChange('fahrenheit')}>°F</button>
                    </div>
                    <div className="weather-card__unit-group" role="group" aria-label={t('windUnit')}>
                        <button type="button" aria-pressed={windSpeedUnit === 'kmh'} onClick={() => onWindSpeedUnitChange('kmh')}>{windSpeedLabel('kmh', language)}</button>
                        <button type="button" aria-pressed={windSpeedUnit === 'mph'} onClick={() => onWindSpeedUnitChange('mph')}>{windSpeedLabel('mph', language)}</button>
                    </div>
                </div>
            </div>
            {city.locationName && (
                <a
                    className="weather-card__location-attribution"
                    href="https://www.openstreetmap.org/copyright"
                    target="_blank"
                    rel="noreferrer"
                >
                    {t('locationAttribution')}
                </a>
            )}

            {weather && dayCount > 0 ? (
                <>
                    <div className="weather-card__temperature-row">
                        <div className="weather-card__temperature">
                            {formatTemperature(daily.temperature_2m_max[dayIndex], temperatureUnit)}{temperatureLabel(temperatureUnit)}
                        </div>
                        {icon.src ? (
                            <img className="weather-card__weather-icon" src={icon.src} alt={iconLabel} />
                        ) : (
                            <span className="weather-card__weather-emoji" role="img" aria-label={iconLabel}>
                                {icon.emoji}
                            </span>
                        )}
                    </div>
                    <p className="weather-card__condition">{iconLabel}</p>
                    <p className="weather-card__feels">
                        {t('minTemperature', {
                            value: formatTemperature(daily.temperature_2m_min[dayIndex], temperatureUnit),
                            unit: temperatureLabel(temperatureUnit),
                        })}
                    </p>
                    <div className="weather-card__lower-layout">
                        <div className="weather-card__details">
                            <div><span>{t('humidityMean')}</span><strong>{daily.relative_humidity_2m_mean[dayIndex]}%</strong></div>
                            <div><span>{t('windMaximum')}</span><strong>{formatWindSpeed(daily.wind_speed_10m_max[dayIndex], windSpeedUnit)} {windSpeedLabel(windSpeedUnit, language)}</strong></div>
                            <div><span>{t('precipitationProbability')}</span><strong>{daily.precipitation_probability_max[dayIndex]}%</strong></div>
                            <div><span>{t('condition')}</span><strong>{iconLabel}</strong></div>
                        </div>
                        {hourlyPoints.length > 0 && (
                            <div className="weather-card__temperature-chart">
                                <h3>{t('temperatureDuringDay')}</h3>
                                <svg viewBox="0 0 720 210" role="img" aria-label={t('temperatureChartLabel', { date: formattedDate })}>
                                    {Array.from({ length: 5 }, (_, index) => {
                                        const value = chartMax - ((chartMax - chartMin) * index) / 4;
                                        const y = chartTop + ((chartBottom - chartTop) * index) / 4;
                                        return (
                                            <g key={`y-${index}`}>
                                                <line x1={chartLeft} y1={y} x2={chartRight} y2={y} className="weather-card__chart-grid" />
                                                <text x={chartLeft - 10} y={y + 4} textAnchor="end" className="weather-card__chart-label">
                                                    {formatTemperature(value, temperatureUnit)}°
                                                </text>
                                            </g>
                                        );
                                    })}
                                    <path d={temperaturePath} className="weather-card__chart-line" />
                                    {hourlyPoints.map((point, index) => (
                                        <circle key={point.time} cx={chartX(index)} cy={chartY(point.temperature)} r="3" className="weather-card__chart-point">
                                            <title>{formatLocalTime(point.time)} — {formatTemperature(point.temperature, temperatureUnit)}{temperatureLabel(temperatureUnit)}</title>
                                        </circle>
                                    ))}
                                    {chartTicks.map((tick) => (
                                        <text key={`x-${tick.hour}`} x={tick.x} y="198" textAnchor="middle" className="weather-card__chart-label">
                                            {String(tick.hour).padStart(2, '0')}:00
                                        </text>
                                    ))}
                                </svg>
                            </div>
                        )}
                    </div>
                    <div className="weather-card__sun-graph" aria-label={t('daylightChartLabel')}>
                        <div className="weather-card__sun-scale">
                            {isSelectedToday && currentMinutes !== null && (
                                <span
                                    className="weather-card__sun-label weather-card__sun-label--now"
                                    style={{ left: `clamp(55px, ${getPercentOfDay(currentMinutes)}, calc(100% - 55px))` }}
                                >
                                    {t('now')} {formatLocalTime(currentTime)}
                                </span>
                            )}
                            {sunriseMinutes !== null && sunsetMinutes !== null && (
                                <span
                                    className="weather-card__daylight"
                                    style={{
                                        left: getPercentOfDay(sunriseMinutes),
                                        width: `${((sunsetMinutes - sunriseMinutes) / 1440) * 100}%`,
                                    }}
                                />
                            )}
                            {sunriseMinutes !== null && (
                                <span
                                    className="weather-card__sun-marker weather-card__sun-marker--rise"
                                    style={{ left: getPercentOfDay(sunriseMinutes) }}
                                />
                            )}
                            {sunsetMinutes !== null && (
                                <span
                                    className="weather-card__sun-marker weather-card__sun-marker--set"
                                    style={{ left: getPercentOfDay(sunsetMinutes) }}
                                />
                            )}
                            {isSelectedToday && currentMinutes !== null && (
                                <span
                                    className="weather-card__sun-marker weather-card__sun-marker--now"
                                    style={{ left: getPercentOfDay(currentMinutes) }}
                                    title={t('nowAt', { time: formatLocalTime(currentTime) })}
                                />
                            )}
                        </div>
                        <div className="weather-card__sun-axis" aria-hidden="true">
                            <span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span>
                        </div>
                    </div>
                </>
            ) : error ? (
                <p className="weather-card__status">{t(error)}</p>
            ) : (
                <div className="weather-card__skeleton" role="status" aria-label={t('loadingForecast')}>
                    <div className="weather-card__skeleton-temperature-row">
                        <span className="weather-card__skeleton-temperature" />
                        <span className="weather-card__skeleton-weather-icon" />
                    </div>
                    <span className="weather-card__skeleton-condition" />
                    <span className="weather-card__skeleton-min" />
                    <div className="weather-card__skeleton-lower-layout">
                        <div className="weather-card__skeleton-details">
                            {Array.from({ length: 4 }, (_, index) => (
                                <div className="weather-card__skeleton-metric" key={index}>
                                    <span />
                                    <strong />
                                </div>
                            ))}
                        </div>
                        <div className="weather-card__skeleton-temperature-chart">
                            <span className="weather-card__skeleton-chart-title" />
                            <div className="weather-card__skeleton-chart-plot">
                                {Array.from({ length: 5 }, (_, index) => (
                                    <span className="weather-card__skeleton-chart-gridline" key={index} />
                                ))}
                                <svg viewBox="0 0 720 210" aria-hidden="true" preserveAspectRatio="none">
                                    <path d="M48 145 C120 135 135 110 210 120 S300 150 360 95 S470 60 520 85 S630 120 700 35" />
                                </svg>
                            </div>
                            <div className="weather-card__skeleton-chart-times">
                                {Array.from({ length: 5 }, (_, index) => <span key={index} />)}
                            </div>
                        </div>
                    </div>
                    <div className="weather-card__skeleton-sun-graph">
                        <div className="weather-card__skeleton-sun-track">
                            <span />
                            <i />
                        </div>
                        <div className="weather-card__skeleton-sun-axis">
                            {Array.from({ length: 5 }, (_, index) => <span key={index} />)}
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}

export default WeatherCard;
