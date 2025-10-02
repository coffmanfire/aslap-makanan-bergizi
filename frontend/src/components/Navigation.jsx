import React from 'react';
import { Navbar, Nav, Container, Button } from 'react-bootstrap';
import { Link, useLocation } from 'react-router-dom';

const Navigation = ({ user, logout }) => {
  const location = useLocation();

  const getNavTitle = () => {
    switch(user.role) {
      case 'aslap': return 'Asisten Lapangan - Manajemen & Monitoring';
      case 'masak': return 'Divisi Masak';
      case 'packing': return 'Divisi Packing';
      case 'driver': return 'Driver Pengiriman';
      default: return 'Sistem Makanan Bergizi';
    }
  };

  return (
    <Navbar bg="primary" variant="dark" expand="lg">
      <Container>
        <Navbar.Brand as={Link} to="/">
          {getNavTitle()}
        </Navbar.Brand>
        <Navbar.Toggle />
        <Navbar.Collapse>
          <Nav className="me-auto">
            {user.role === 'aslap' && (
              <>
                <Nav.Link as={Link} to="/" active={location.pathname === '/'}>
                  Dashboard
                </Nav.Link>
                <Nav.Link as={Link} to="/schools" active={location.pathname === '/schools'}>
                  Data Sekolah
                </Nav.Link>
                <Nav.Link as={Link} to="/monitoring" active={location.pathname === '/monitoring'}>
                  Monitoring
                </Nav.Link>
                <Nav.Link as={Link} to="/berita-acara" active={location.pathname === '/berita-acara'}>
                  Berita Acara
                </Nav.Link>
              </>
            )}
            {(user.role === 'masak' || user.role === 'packing' || user.role === 'driver') && (
              <Nav.Link as={Link} to="/monitoring" active={location.pathname === '/monitoring'}>
                Input Data
              </Nav.Link>
            )}
          </Nav>
          <Nav>
            <Navbar.Text className="me-3">
              Login sebagai: <strong>{user.username}</strong>
            </Navbar.Text>
            <Button variant="outline-light" size="sm" onClick={logout}>
              Logout
            </Button>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Navigation;