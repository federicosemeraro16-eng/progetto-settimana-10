import { NavLink } from "react-router"
import { Container, Row, Col, Nav } from "react-bootstrap"
import SearchBar from "./SearchBar"

const favoriteCities = ["Genova", "Milano", "Roma", "Napoli"]

const Header = () => {
  const today = new Date()

  const monthAndYear = today.toLocaleDateString("it-IT", {
    month: "long",
    year: "numeric",
  })

  const fullDate = today.toLocaleDateString("it-IT", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })

  return (
    <header className="py-3">
      <Container fluid className="header-content">
        <Row className="align-items-center">
          <Col xs="auto">
            <h5 className="fw-bold mb-0">{monthAndYear}</h5>
            <small className="text-muted">{fullDate}</small>
          </Col>

          <Col xs="auto">
            <SearchBar />
          </Col>

          <Col>
            <Nav variant="pills" as='nav' aria-label="Città preferite">
              {favoriteCities.map((cityName) => (
                <Nav.Item key={cityName}>
                  <Nav.Link as={NavLink} to={`/meteo/${cityName}`}>
                    {cityName}
                  </Nav.Link>
                </Nav.Item>
              ))}
            </Nav>
          </Col>
        </Row>
      </Container>
    </header>
  )
}

export default Header