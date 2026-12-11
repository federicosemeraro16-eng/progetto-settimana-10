import { Card, Row, Col } from "react-bootstrap"

const WeatherCard = ({ icon, title, value, variation }) => {
  return (
    <Card className="border-0 rounded-4 h-100">
      <Card.Body>
        <Row className="align-items-center">
          <Col xs="auto" className="fs-1">
            {icon}
          </Col>

          <Col>
            <small className="text-muted">{title}</small>
            <h4 className="fw-bold mb-0">{value}</h4>
          </Col>

          <Col xs="auto">
            <small className="text-muted">{variation}</small>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  )
}

export default WeatherCard