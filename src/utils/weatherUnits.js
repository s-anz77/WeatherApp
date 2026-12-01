export function formatTemperature(celsius, unit) {
    const value = unit === 'fahrenheit' ? (celsius * 9) / 5 + 32 : celsius;
    return Math.round(value);
}

export function formatWindSpeed(kilometersPerHour, unit) {
    const value = unit === 'mph' ? kilometersPerHour / 1.609344 : kilometersPerHour;
    return Math.round(value);
}

export function temperatureLabel(unit) {
    return unit === 'fahrenheit' ? '°F' : '°C';
}

export function windSpeedLabel(unit, language = 'ru') {
    if (language === 'en') return unit === 'mph' ? 'mph' : 'km/h';
    return unit === 'mph' ? 'миль/ч' : 'км/ч';
}
