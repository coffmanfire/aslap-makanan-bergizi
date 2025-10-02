import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Table, Modal, Alert } from 'react-bootstrap';
import axios from 'axios';

const BeritaAcara = ({ user }) => {
  const [schools, setSchools] = useState([]);
  const [beritaAcara, setBeritaAcara] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    school_id: '',
    portions_delivered: '',
    received_by: '',
    delivered_by: '',
    delivery_date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    fetchSchools();
    fetchBeritaAcara();
  }, []);

  const fetchSchools = async () => {
    try {
      const response = await axios.get('/api/schools');
      setSchools(response.data);
    } catch (error) {
      console.error('Error fetching schools:', error);
    }
  };

  const fetchBeritaAcara = async () => {
    try {
      const response = await axios.get('/api/berita-acara');
      setBeritaAcara(response.data);
    } catch (error) {
      console.error('Error fetching berita acara:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/berita-acara', formData);
      setShowModal(false);
      setFormData({
        school_id: '',
        portions_delivered: '',
        received_by: '',
        delivered_by: '',
        delivery_date: new Date().toISOString().split('T')[0]
      });
      fetchBeritaAcara();
    } catch (error) {
      console.error('Error creating berita acara:', error);
    }
  };

  const handlePrint = (data) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Berita Acara Pengiriman - ${data.school_name}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 40px; }
          .header { text-align: center; margin-bottom: 30px; }
          .content { margin: 20px 0; }
          .signature { margin-top: 50px; }
          .signature-table { width: 100%; margin-top: 80px; }
          .signature-table td { width: 50%; text-align: center; }
          .border-top { border-top: 1px solid #000; padding-top: 60px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h2>BERITA ACARA PENGIRIMAN MAKANAN BERGIZI</h2>
          <h3>Program Makanan Bergizi Gratis</h3>
        </div>
        
        <div class="content">
          <p>Pada hari ini, tanggal ${new Date(data.delivery_date).toLocaleDateString('id-ID')}, 
          telah dilakukan pengiriman makanan bergizi sebagai berikut:</p>
          
          <table>
            <tr><td>Sekolah Tujuan</td><td>: ${data.school_name}</td></tr>
            <tr><td>Jumlah Porsi Dikirim</td><td>: ${data.portions_delivered} porsi</td></tr>
            <tr><td>Diterima oleh</td><td>: ${data.received_by}</td></tr>
            <tr><td>Dikirim oleh</td><td>: ${data.delivered_by}</td></tr>
          </table>
        </div>

        <table class="signature-table">
          <tr>
            <td>
              <div class="border-top">
                <strong>Penerima</strong><br>
                (Kepala Sekolah)<br><br>
                ${data.received_by}
              </div>
            </td>
            <td>
              <div class="border-top">
                <strong>Pengirim</strong><br>
                (Driver)<br><br>
                ${data.delivered_by}
              </div>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  if (user.role !== 'aslap') {
    return (
      <Container className="mt-4">
        <Alert variant="info">
          Hanya role Asisten Lapangan yang dapat mengakses berita acara.
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <Row>
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2>Berita Acara Pengiriman</h2>
              <p className="text-muted">Form berita acara pengiriman makanan bergizi</p>
            </div>
            <Button variant="primary" onClick={() => setShowModal(true)}>
              Buat Berita Acara
            </Button>
          </div>
        </Col>
      </Row>

      <Row className="mt-4">
        <Col>
          <Card>
            <Card.Header>
              <h5>Daftar Berita Acara</h5>
            </Card.Header>
            <Card.Body>
              <Table responsive>
                <thead>
                  <tr>
                    <th>Tanggal</th>
                    <th>Sekolah</th>
                    <th>Porsi Dikirim</th>
                    <th>Diterima oleh</th>
                    <th>Dikirim oleh</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {beritaAcara.map(item => (
                    <tr key={item.id}>
                      <td>{new Date(item.delivery_date).toLocaleDateString('id-ID')}</td>
                      <td>{item.school_name}</td>
                      <td>{item.portions_delivered} porsi</td>
                      <td>{item.received_by}</td>
                      <td>{item.delivered_by}</td>
                      <td>
                        <Button 
                          variant="outline-primary" 
                          size="sm"
                          onClick={() => handlePrint(item)}
                        >
                          Print
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Modal Buat Berita Acara */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Buat Berita Acara Pengiriman</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Sekolah Tujuan</Form.Label>
                  <Form.Select
                    value={formData.school_id}
                    onChange={(e) => setFormData({...formData, school_id: e.target.value})}
                    required
                  >
                    <option value="">Pilih Sekolah</option>
                    {schools.map(school => (
                      <option key={school.id} value={school.id}>
                        {school.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Tanggal Pengiriman</Form.Label>
                  <Form.Control
                    type="date"
                    value={formData.delivery_date}
                    onChange={(e) => setFormData({...formData, delivery_date: e.target.value})}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <Form.Group className="mb-3">
              <Form.Label>Jumlah Porsi Dikirim</Form.Label>
              <Form.Control
                type="number"
                value={formData.portions_delivered}
                onChange={(e) => setFormData({...formData, portions_delivered: e.target.value})}
                placeholder="Masukkan jumlah porsi"
                required
              />
            </Form.Group>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Diterima oleh (Kepala Sekolah)</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.received_by}
                    onChange={(e) => setFormData({...formData, received_by: e.target.value})}
                    placeholder="Nama kepala sekolah"
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Dikirim oleh (Driver)</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.delivered_by}
                    onChange={(e) => setFormData({...formData, delivered_by: e.target.value})}
                    placeholder="Nama driver"
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Batal
            </Button>
            <Button variant="primary" type="submit">
              Simpan Berita Acara
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default BeritaAcara;