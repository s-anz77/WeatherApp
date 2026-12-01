
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import search from '../weathericons/search.svg'
import '../css/search.css'

function CitySearch({ onSelectCity }) {
    const { t, i18n } = useTranslation();
    const [query, setQuery] = useState('');
    const [cities, setCities] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (query.trim().length < 2) {
            setCities([]);
            setError('');
            return;
        }

        const controller = new AbortController();

        const timer = setTimeout(async () => {
            try {
                setLoading(true);
                setError('');

            const response = await fetch(
                    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=${i18n.resolvedLanguage || i18n.language}&format=json`,
                { signal: controller.signal }
            );

            if (!response.ok) {
                throw new Error('searchError');
            }

            const data = await response.json();

            setCities(data.results ?? []);
            } 

            catch (err) {
                if (err.name !== 'AbortError') {
                setError('searchError');
                setCities([]);
                }
            } finally {
                if (!controller.signal.aborted) {
                setLoading(false);
                }
            }
            }, 300);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [query, i18n.resolvedLanguage, i18n.language]);

    function handleSelect(city) {
        onSelectCity(city);
        setQuery('');
        setCities([]);
    }

    return (
        <div className="city-search">
            <div className='search-block'>
                <img src={search} alt="" aria-hidden="true" />
                <input
                    type="text"
                    placeholder={t('searchPlaceholder')}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
            </div>
        {loading && <p className='searchInfo'>{t('searching')}</p>}

        {error && <p className='searchInfo error'>{t(error)}</p>}

        {cities.length > 0 && (
            <ul className="city-list">
            {cities.map((city) => (
                <li
                key={`${city.id}-${city.latitude}`}
                onClick={() => handleSelect(city)}
                >
                <div className='name'>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#b6cbd0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-map-pin preview-icon"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>
                    <span>{city.name}</span>
                </div>
                <small>
                    {city.admin1 ? `${city.admin1}, ` : ''}
                    {city.country}
                </small>
                </li>
            ))}
            </ul>
        )}
        </div>
    );
}

export default CitySearch;
