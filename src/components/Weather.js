import City from './City.js'
import '../css/weather.css'

function Weather(props) {

    return (<div>
        <h2>Все города</h2>
        <div className='cities'>
            {props.cities.map(el => (
            <City key={el.name} city={el} />
        ))}
        </div>
    </div>)
}

export default Weather;