import SunCard from "./SunCard"
import { formatLocalTime } from "../utils/time"
import {
  Sun, Clouds, CloudRain, CloudDrizzle, CloudLightningRain, Snow, CloudFog,
  Sunrise, Sunset
} from "react-bootstrap-icons"

const weatherIcons = {
  Clear: Sun,
  Clouds: Clouds,
  Rain: CloudRain,
  Drizzle: CloudDrizzle,
  Thunderstorm: CloudLightningRain,
  Snow: Snow,
}
const DefaultIcon = CloudFog

const countryNames = new Intl.DisplayNames(["it"], { type: "region" })

const Sidebar = ({ current, place }) => {
  const cityName = place.local_names?.it ?? place.name
  const countryName = countryNames.of(current.sys.country)

  const nowSeconds = Math.floor(Date.now() / 1000)
  const localTime = formatLocalTime(nowSeconds, current.timezone)

  const weather = current.weather[0]
  const BigIcon = weatherIcons[weather.main] ?? DefaultIcon

  return (
    <aside className="sidebar p-4 h-100">
      {/* Città e ora */}
      <div className="d-flex justify-content-between">
        <h2 className="mb-0">{cityName}</h2>
        <span className="fs-4">{localTime}</span>
      </div>
      <p className="fs-4 text-muted">{countryName}</p>

      {/* Temperatura + descrizione, con l'icona grande dietro */}
      <div className="sidebar-weather">
        <BigIcon className="sidebar-big-icon" />
        <h2 className="fw-bold mb-0">{Math.round(current.main.temp)} °C</h2>
        <p className="mb-0">{weather.description}</p>
        <hr />
      </div>

      {/* Alba e tramonto */}
      <h4 className="sidebar-title">Alba e tramonto</h4>
      <SunCard icon={<Sunrise size={32} />} title="Alba" timestamp={current.sys.sunrise} timezone={current.timezone} />
      <SunCard icon={<Sunset size={32} />} title="Tramonto" timestamp={current.sys.sunset} timezone={current.timezone} />
    </aside>
  )
}

export default Sidebar