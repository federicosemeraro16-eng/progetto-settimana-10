import { Outlet } from "react-router"
import { Container } from "react-bootstrap"
import Header from "./Header"

const Layout = () => {
  return (
    <>
      <Header />
      <Container fluid>
        <Outlet />
      </Container>
    </>
  )
}

export default Layout