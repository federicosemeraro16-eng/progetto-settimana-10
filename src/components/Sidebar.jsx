import SunCard from "./SunCard"
import { formatLocalTime } from "../utils/time"

const weatherIcons = {
  Clear: "☀️",
  Clouds: "☁️",
  Rain: "🌧️",
  Drizzle: "🌦️",
  Thunderstorm: "⛈️",
  Snow: "❄️",
}
const DEFAULT_ICON = "🌫️"

const countryNames = new Intl.DisplayNames(["it"], { type: "region" })

const Sidebar = ({ current, place }) => {
  const cityName = place.local_names?.it ?? place.name
  const countryName = countryNames.of(current.sys.country)

  const nowSeconds = Math.floor(Date.now() / 1000)
  const localTime = formatLocalTime(nowSeconds, current.timezone)

  const weather = current.weather[0]
  const bigIcon = weatherIcons[weather.main] ?? DEFAULT_ICON

  return (
    <div className="p-4 h-100">
      <div className="d-flex justify-content-between">
        <h2 className="mb-0">{cityName}</h2>
        <span className="fs-4">{localTime}</span>
      </div>
      <p className="fs-4 text-muted">{countryName}</p>

      <div className="d-flex align-items-center justify-content-between my-4">
        <div>
          <h2 className="fw-bold mb-0">{Math.round(current.main.temp)} °C</h2>
          <p className="mb-0">{weather.description}</p>
        </div>
        <span style={{ fontSize: "5rem" }}>{bigIcon}</span>
      </div>

      <hr />
      <h4 className="my-4">Alba e tramonto</h4>

      <SunCard icon="🌅" title="Alba" timestamp={current.sys.sunrise} timezone={current.timezone} />
      <SunCard icon="🌇" title="Tramonto" timestamp={current.sys.sunset} timezone={current.timezone} />
    </div>
  )
}

export default Sidebar