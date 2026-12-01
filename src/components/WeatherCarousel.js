import '../css/weathercarousel.css'
import popularCities from '../data/popularcities';
import { useEffect, useRef, useState } from 'react';
import { getCarouselWeather } from '../getweather';
import { formatTemperature, formatWindSpeed, temperatureLabel, windSpeedLabel } from '../utils/weatherUnits';
import { useTranslation } from 'react-i18next';
import { localizeCityName } from '../utils/localizeCity';

function WeatherCarousel({ onSelectCity, temperatureUnit, windSpeedUnit }) {
    const { t, i18n } = useTranslation();
    const language = i18n.resolvedLanguage || i18n.language;
    const [cities, setCities] = useState([]);
    const trackRef = useRef(null);
    const positionRef = useRef(0);
    const velocityRef = useRef(-0.025);
    const dragRef = useRef(null);
    const suppressClickRef = useRef(false);

    useEffect(() => {
        let cancelled = false;

        async function loadWeather() {
            const results = await Promise.all(
                popularCities.map(async (city) => {
                    try {
                        const data = await getCarouselWeather(city.latitude, city.longitude);
                        return { ...city, weather: data.current };
                    } catch {
                        return { ...city, weather: null };
                    }
                })
            );

            if (!cancelled) setCities(results);
        }

        loadWeather();

        // Обновлять данные раз в 15 минут
        const timer = setInterval(loadWeather, 15 * 60 * 1000);

        return () => {
            cancelled = true;
            clearInterval(timer);
        };
    }, []);

    useEffect(() => {
        let frameId;
        let previousTime;

        const animate = (time) => {
            const track = trackRef.current;
            if (track) {
                const loopWidth = track.scrollWidth / 2;
                const delta = previousTime === undefined ? 0 : time - previousTime;
                previousTime = time;

                if (!dragRef.current && loopWidth > 0) {
                    // Ease from the release velocity back to the steady marquee speed.
                    const settle = 1 - Math.exp(-delta / 900);
                    velocityRef.current += (-0.025 - velocityRef.current) * settle;
                    positionRef.current += velocityRef.current * delta;
                    if (positionRef.current <= -loopWidth) {
                        positionRef.current += loopWidth;
                    }
                    track.style.transform = `translate3d(${positionRef.current}px, 0, 0)`;
                }
            }
            frameId = requestAnimationFrame(animate);
        };

        frameId = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(frameId);
    }, [cities.length]);

    function handlePointerDown(event) {
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        const captureTarget = event.target.closest('.weather-carousel__card') || event.currentTarget;
        dragRef.current = {
            pointerId: event.pointerId,
            captureTarget,
            startX: event.clientX,
            startPosition: positionRef.current,
            lastX: event.clientX,
            lastTime: event.timeStamp,
            moved: false,
        };
        suppressClickRef.current = false;
        captureTarget.setPointerCapture(event.pointerId);
    }

    function handlePointerMove(event) {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;

        const elapsed = event.timeStamp - drag.lastTime;
        if (Math.abs(event.clientX - drag.startX) > 6) {
            drag.moved = true;
        }
        if (elapsed > 0) {
            const instantVelocity = (event.clientX - drag.lastX) / elapsed;
            // Keep flicks responsive while limiting extreme pointer spikes.
            const limitedVelocity = Math.max(-1.2, Math.min(1.2, instantVelocity));
            velocityRef.current = velocityRef.current * 0.35 + limitedVelocity * 0.65;
        }
        drag.lastX = event.clientX;
        drag.lastTime = event.timeStamp;

        positionRef.current = drag.startPosition + event.clientX - drag.startX;
        const loopWidth = (trackRef.current?.scrollWidth ?? 0) / 2;
        if (loopWidth > 0) {
            while (positionRef.current <= -loopWidth) positionRef.current += loopWidth;
            while (positionRef.current > 0) positionRef.current -= loopWidth;
        }
        if (trackRef.current) {
            trackRef.current.style.transform = `translate3d(${positionRef.current}px, 0, 0)`;
        }
    }

    function handlePointerUp(event) {
        if (dragRef.current?.pointerId !== event.pointerId) return;
        suppressClickRef.current = dragRef.current.moved;
        if (Math.abs(velocityRef.current) < 0.04) {
            velocityRef.current = -0.025;
        }
        const captureTarget = dragRef.current.captureTarget;
        dragRef.current = null;
        if (captureTarget.hasPointerCapture(event.pointerId)) {
            captureTarget.releasePointerCapture(event.pointerId);
        }
    }

    function handleCardClick(city) {
        if (suppressClickRef.current) {
            suppressClickRef.current = false;
            return;
        }
        onSelectCity?.(city);
    }

    if (cities.length === 0) {
        return (
            <section className="weather-carousel" aria-label={t('loadingCarousel')} aria-busy="true">
                <div className="weather-carousel__track">
                    {Array.from({ length: 6 }, (_, index) => (
                        <div className="weather-carousel__skeleton-card" key={index}>
                            <span />
                            <span />
                            <span />
                            <span />
                        </div>
                    ))}
                </div>
            </section>
        );
    }

    const items = [...cities, ...cities];

    return (
        <section
            className="weather-carousel"
            aria-label={t('carouselLabel')}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
        >
            <div className="weather-carousel__track" ref={trackRef}>
                {items.map((city, index) => (
                    <button
                        type="button"
                        className="weather-carousel__card"
                        key={`${city.name}-${index}`}
                        aria-hidden={index >= cities.length}
                        tabIndex={index >= cities.length ? -1 : 0}
                        onClick={() => handleCardClick(city)}
                    >
                        <h3>{localizeCityName(city.name, t)}</h3>

                        {city.weather ? (
                            <>
                                <strong>
                                    {formatTemperature(city.weather.temperature_2m, temperatureUnit)}{temperatureLabel(temperatureUnit)}
                                </strong>
                                <p>{t('humidity')}: {city.weather.relative_humidity_2m}%</p>
                                <p>{t('wind')}: {formatWindSpeed(city.weather.wind_speed_10m, windSpeedUnit)} {windSpeedLabel(windSpeedUnit, language)}</p>
                            </>
                        ) : (
                            <p>{t('carouselWeatherError')}</p>
                        )}
                    </button>
                ))}
            </div>
        </section>
    );
}

export default WeatherCarousel;
