import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import axios from 'axios';

const Login = ({ onLogin }) => {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('/api/login', formData);
      onLogin(response.data.user, response.data.token);
    } catch (err) {
      setError('Login gagal. Periksa username dan password.');
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
  <div class="container-fluid">
    <div class="row">
      <div class="col-12">
    <Container 
      fluid 
      className="bg-light min-vh-100 d-flex align-items-center justify-content-center p-3"
      style={{ 
        background:'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' 
      }}
    >
      <Row className="justify-content-center w-100 m-0">
        <Col 
          xs={12} 
          sm={10} 
          md={8} 
          lg={5} 
          xl={4}
          className="p-0"
        >
          <Card className="shadow-lg border-0 rounded-3">
            <Card.Body className="p-4 p-md-5">
              {/* Header */}
              <div className="text-center mb-4">
                <div className="mb-3">
                  <div 
                    style={{
                      width: '60px',
                      height: '60px',
                      backgroundColor: '#007bff',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto',
                      color: 'white',
                      fontSize: '24px',
                      fontWeight: 'bold'
                    }}
                  >
                    SPPG
                  </div>
                </div>
                <h4 className="text-primary fw-bold mb-2">SPPG KHALISAH NURUL HASANAH</h4>
                <p className="text-muted mb-0">Makanan Bergizi Gratis</p>
              </div>
              
              {/* Error Alert */}
              {error && (
                <Alert 
                  variant="danger" 
                  className="text-center py-2 mb-3 rounded-2"
                >
                  {error}
                </Alert>
              )}
              
              {/* Login Form */}
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold">Username</Form.Label>
                  <Form.Control
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="Masukkan username"
                    required
                    className="py-2 rounded-2 border-0 shadow-sm"
                    style={{ backgroundColor: '#f8f9fa' }}
                  />
                </Form.Group>
                
                <Form.Group className="mb-4">
                  <Form.Label className="fw-semibold">Password</Form.Label>
                  <Form.Control
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Masukkan password"
                    required
                    className="py-2 rounded-2 border-0 shadow-sm"
                    style={{ backgroundColor: '#f8f9fa' }}
                  />
                </Form.Group>
                
                <Button 
                  variant="primary" 
                  type="submit" 
                  className="w-100 py-2 rounded-2 fw-semibold border-0"
                  style={{ 
                    fontSize: '16px',
                    background: 'linear-gradient(135deg, #007bff 0%, #0056b3 100%)'
                  }}
                >
                  Login
                </Button>
              </Form>

              {/* Demo Accounts */}
              <div className="mt-4 pt-3 border-top">
                <h6 className="text-center text-muted mb-3 fw-semibold">Akun Demo:</h6>
                <div className="text-center">
                  <small className="text-muted d-block mb-1">
                    <strong>admin</strong> / password123 (Aslap - Full Access)
                  </small>
                  <small className="text-muted d-block mb-1">
                    <strong>masak</strong> / password123 (Divisi Masak)
                  </small>
                  <small className="text-muted d-block mb-1">
                    <strong>packing</strong> / password123 (Divisi Packing)
                  </small>
                  <small className="text-muted d-block">
                    <strong>driver</strong> / password123 (Driver)
                  </small>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
    </div>
    </div>
    </div>
  );
};

export default Login;