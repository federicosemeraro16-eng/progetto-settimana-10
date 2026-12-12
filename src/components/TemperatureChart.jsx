import { Card } from "react-bootstrap"
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts"

const TemperatureChart = ({ data, title }) => {
  return (
    <Card className="border-0 rounded-4">
      <Card.Body>
        <p className="mb-3">{title}</p>

        <ResponsiveContainer width="100%" height={350}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0aa5b8" stopOpacity={0.8} />
                <stop offset="100%" stopColor="#0aa5b8" stopOpacity={0.05} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis unit="°" />
            <Tooltip formatter={(value) => [`${value} °C`, "Temperatura"]} />
            <Area
              type="monotone"
              dataKey="temp"
              stroke="#0aa5b8"
              strokeWidth={3}
              fill="url(#tempGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </Card.Body>
    </Card>
  )
}

export default TemperatureChart