import { Card } from "react-bootstrap"
import { formatLocalTime, getRelativeHours } from "../utils/time"

const SunCard = ({ icon, title, timestamp, timezone }) => {
  return (
    <Card className="border-0 rounded-4 mb-3">
      <Card.Body className="d-flex align-items-center gap-3">
        <span className="fs-3">{icon}</span>
        <div>
          <div>{title}</div>
          <h4 className="fw-bold mb-0">{formatLocalTime(timestamp, timezone)}</h4>
        </div>
        <small className="ms-auto">{getRelativeHours(timestamp)}</small>
      </Card.Body>
    </Card>
  )
}

export default SunCard