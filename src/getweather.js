// api/weather.js

export async function getWeather(latitude, longitude) {
    const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,precipitation,cloud_cover,pressure_msl&hourly=temperature_2m&daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max,wind_speed_10m_max,relative_humidity_2m_mean,sunrise,sunset&timezone=auto`
    );

    if (!response.ok) {
        throw new Error('Ошибка получения погоды');
    }

    return response.json();
}

export async function getCarouselWeather(latitude, longitude) {
    const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&timezone=auto`
    );

    if (!response.ok) {
        throw new Error('Ошибка получения погоды для карусели');
    }

    return response.json();
}

export async function getCityPhoto(latitude, longitude) {
    const maxAttempts = 5;

    function canLoadImage(url) {
        return new Promise((resolve) => {
            const image = new Image();
            const timeout = setTimeout(() => finish(false), 5000);

            function finish(loaded) {
                clearTimeout(timeout);
                image.onload = null;
                image.onerror = null;
                resolve(loaded);
            }

            image.onload = () => finish(true);
            image.onerror = () => finish(false);
            image.src = url;
        });
    }

    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
        try {
            const params = new URLSearchParams({
                action: 'query',
                generator: 'geosearch',
                ggsprimary: 'all',
                ggscoord: `${latitude}|${longitude}`,
                ggsradius: '10000',
                ggslimit: '10',
                ggsnamespace: '6',
                prop: 'imageinfo',
                iiprop: 'url',
                iiurlwidth: '1200',
                format: 'json',
                origin: '*',
            });

            const response = await fetch(
                `https://commons.wikimedia.org/w/api.php?${params}`
            );
            if (!response.ok) throw new Error('Ошибка запроса фото');

            const data = await response.json();
            const pages = Object.values(data.query?.pages ?? {});
            const photo = pages[attempt]?.imageinfo?.[0]?.thumburl;

            if (photo && await canLoadImage(photo)) return photo;
        } catch (error) {
            if (attempt === maxAttempts - 1) {
                console.error('Не удалось получить фото города:', error);
            }
        }

        if (attempt < maxAttempts - 1) {
            await new Promise((resolve) => setTimeout(resolve, 250 * (attempt + 1)));
        }
    }

    return null;
}

export async function getLocationName(latitude, longitude, language = 'ru') {
    const params = new URLSearchParams({
        format: 'jsonv2',
        lat: latitude,
        lon: longitude,
        zoom: '10',
        addressdetails: '1',
        'accept-language': language,
    });
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    try {
        const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?${params}`,
            { signal: controller.signal }
        );
        if (!response.ok) throw new Error('Не удалось определить название места');

        const data = await response.json();
        const address = data.address ?? {};
        const city = address.city
            ?? address.town
            ?? address.village
            ?? address.municipality
            ?? address.city_district
            ?? address.county
            ?? '';

        return { city, country: address.country ?? '' };
    } finally {
        clearTimeout(timeout);
    }
}
