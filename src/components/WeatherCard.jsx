import { Card, Row, Col } from "react-bootstrap"

const WeatherCard = ({ icon, title, value, variation }) => {
  return (
    <Card className="border-0 rounded-4 h-100">
      <Card.Body className="py-4 px-4">
        <Row className="align-items-center">
          <Col xs={3}>{icon}</Col>

          <Col xs={5}>
            <small className="text-muted">{title}</small>
            <h3 className="fw-bold mb-0">{value}</h3>
          </Col>

          <Col xs={4}>
            <small className="text-muted">{variation}</small>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  )
}

export default WeatherCard