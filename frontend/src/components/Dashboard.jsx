import React from 'react';
import { Container, Row, Col, Card, Table, Alert } from 'react-bootstrap';

const Dashboard = ({ user }) => {
  if (user.role !== 'aslap') {
    return (
      <Container className="mt-4">
        <Alert variant="info">
          Hanya role Asisten Lapangan yang dapat mengakses dashboard ini.
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <Row>
        <Col>
          <h2>Dashboard Monitoring</h2>
          <p className="text-muted">Overview program makanan bergizi gratis</p>
        </Col>
      </Row>

      <Row className="mt-4">
        <Col md={4}>
          <Card className="text-center">
            <Card.Body>
              <Card.Title>Divisi Masak</Card.Title>
              <h3 className="text-primary">0</h3>
              <Card.Text>Porsi Dimasak Hari Ini</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center">
            <Card.Body>
              <Card.Title>Divisi Packing</Card.Title>
              <h3 className="text-warning">0</h3>
              <Card.Text>Porsi Dipacking Hari Ini</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center">
            <Card.Body>
              <Card.Title>Pengiriman</Card.Title>
              <h3 className="text-success">0</h3>
              <Card.Text>Porsi Dikirim Hari Ini</Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mt-4">
        <Col>
          <Card>
            <Card.Header>
              <h5>Aktivitas Terbaru</h5>
            </Card.Header>
            <Card.Body>
              <Table responsive>
                <thead>
                  <tr>
                    <th>Tanggal</th>
                    <th>Sekolah</th>
                    <th>Porsi</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td colSpan="4" className="text-center text-muted">
                      Tidak ada data aktivitas
                    </td>
                  </tr>
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Dashboard;