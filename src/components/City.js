import sunny from '../weathericons/sunny.svg'
import cloudy from '../weathericons/cloudy.svg'
import rainy from '../weathericons/rainy.svg'

function City(props) {
    return(
        <div className="city">
            <div className='city-top'>
                <h3>{props.city.name}</h3>
                {props.city.weather === 'sunny' && <img src={sunny} alt='sunny'/>}
                {props.city.weather === 'rainy' && <img src={rainy} alt='rainy'/>}
                {props.city.weather === 'cloudy' && <img src={cloudy} alt='cloudy'/>}
            </div>
            <div className='city-temp'>
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-thermometer preview-icon"><path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"/></svg>
                <p>Температура: {props.city.temp} ℃</p>
            </div>
            <p>Ощущается как: {props.city.feels} ℃</p>
        </div>
    )
}

export default City;