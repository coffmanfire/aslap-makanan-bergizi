import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, ProgressBar } from 'react-bootstrap';
import axios from 'axios';

const Monitoring = ({ user }) => {
  const [monitoringData, setMonitoringData] = useState({
    cooked_portions: 0,
    packed_portions: 0,
    delivered_portions: 0
  });
  const [inputValue, setInputValue] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchMonitoringData();
  }, []);

  const fetchMonitoringData = async () => {
    try {
      const response = await axios.get('/api/monitoring/today');
      setMonitoringData(response.data);
    } catch (error) {
      console.error('Error fetching monitoring data:', error);
    }
  };

  const handleUpdate = async (field) => {
    if (!inputValue || isNaN(inputValue)) {
      setMessage('Masukkan jumlah yang valid');
      return;
    }

    try {
      await axios.post('/api/monitoring/update', {
        field,
        value: parseInt(inputValue)
      });
      setMessage('Data berhasil diperbarui');
      setInputValue('');
      fetchMonitoringData();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Error memperbarui data');
    }
  };

  const getRoleSpecificContent = () => {
    const totalTarget = 1000; // Contoh target total porsi

    switch(user.role) {
      case 'aslap':
        return (
          <>
            <Row className="mt-4">
              <Col>
                <h5>Progress Hari Ini</h5>
                <ProgressBar className="mb-2">
                  <ProgressBar 
                    variant="primary" 
                    now={(monitoringData.cooked_portions / totalTarget) * 100} 
                    label={`Masak: ${monitoringData.cooked_portions}`}
                  />
                  <ProgressBar 
                    variant="warning" 
                    now={(monitoringData.packed_portions / totalTarget) * 100}
                    label={`Packing: ${monitoringData.packed_portions}`}
                  />
                  <ProgressBar 
                    variant="success" 
                    now={(monitoringData.delivered_portions / totalTarget) * 100}
                    label={`Terkirim: ${monitoringData.delivered_portions}`}
                  />
                </ProgressBar>
                <small className="text-muted">Target: {totalTarget} porsi</small>
              </Col>
            </Row>
          </>
        );

      case 'masak':
        return (
          <Card className="text-center">
            <Card.Body>
              <Card.Title>Input Porsi Dimasak</Card.Title>
              <Form.Group className="mb-3">
                <Form.Label>Jumlah Porsi Dimasak</Form.Label>
                <Form.Control
                  type="number"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Masukkan jumlah porsi"
                />
              </Form.Group>
              <Button 
                variant="primary" 
                onClick={() => handleUpdate('cooked_portions')}
              >
                Simpan Data Masak
              </Button>
            </Card.Body>
          </Card>
        );

      case 'packing':
        return (
          <Card className="text-center">
            <Card.Body>
              <Card.Title>Input Porsi Dipacking</Card.Title>
              <Form.Group className="mb-3">
                <Form.Label>Jumlah Porsi Dipacking</Form.Label>
                <Form.Control
                  type="number"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Masukkan jumlah porsi"
                />
              </Form.Group>
              <Button 
                variant="warning" 
                onClick={() => handleUpdate('packed_portions')}
              >
                Simpan Data Packing
              </Button>
            </Card.Body>
          </Card>
        );

      case 'driver':
        return (
          <Card className="text-center">
            <Card.Body>
              <Card.Title>Input Porsi Dikirim</Card.Title>
              <Form.Group className="mb-3">
                <Form.Label>Jumlah Porsi Dikirim</Form.Label>
                <Form.Control
                  type="number"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Masukkan jumlah porsi"
                />
              </Form.Group>
              <Button 
                variant="success" 
                onClick={() => handleUpdate('delivered_portions')}
              >
                Simpan Data Pengiriman
              </Button>
            </Card.Body>
          </Card>
        );

      default:
        return null;
    }
  };

  return (
    <Container className="mt-4">
      <Row>
        <Col>
          <h2>Monitoring Produksi & Pengiriman</h2>
          <p className="text-muted">Update status porsi makanan bergizi</p>
        </Col>
      </Row>

      {message && (
        <Row className="mt-3">
          <Col>
            <Alert variant={message.includes('Error') ? 'danger' : 'success'}>
              {message}
            </Alert>
          </Col>
        </Row>
      )}

      <Row className="mt-4">
        <Col md={4}>
          <Card className={user.role === 'masak' ? 'border-primary' : ''}>
            <Card.Body className="text-center">
              <Card.Title>Divisi Masak</Card.Title>
              <h1 className="text-primary">{monitoringData.cooked_portions}</h1>
              <Card.Text>Porsi Dimasak</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className={user.role === 'packing' ? 'border-warning' : ''}>
            <Card.Body className="text-center">
              <Card.Title>Divisi Packing</Card.Title>
              <h1 className="text-warning">{monitoringData.packed_portions}</h1>
              <Card.Text>Porsi Dipacking</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className={user.role === 'driver' ? 'border-success' : ''}>
            <Card.Body className="text-center">
              <Card.Title>Pengiriman</Card.Title>
              <h1 className="text-success">{monitoringData.delivered_portions}</h1>
              <Card.Text>Porsi Dikirim</Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mt-4">
        <Col md={8} className="mx-auto">
          {getRoleSpecificContent()}
        </Col>
      </Row>
    </Container>
  );
};

export default Monitoring;