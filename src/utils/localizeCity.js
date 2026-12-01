export function localizeCityName(name, t) {
    return t(`cities.${name}`, { defaultValue: name });
}

export function localizeCountryName(country, t) {
    return t(`countries.${country}`, { defaultValue: country });
}

export function getLocalizedCityLabel(city, t) {
    if (city.isCurrentLocation) {
        const place = city.locationName
            ?.split(',')
            .map((part) => part.trim())
            .filter(Boolean)
            .map((part, index) => index === 0
                ? localizeCityName(part, t)
                : localizeCountryName(part, t));
        return place?.length
            ? `${t('myLocation')} (${place.join(', ')})`
            : t('myLocation');
    }

    const name = localizeCityName(city.name, t);
    const country = localizeCountryName(city.country, t);
    return country ? `${name}, ${country}` : name;
}
