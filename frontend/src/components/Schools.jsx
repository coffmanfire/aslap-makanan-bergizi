import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Form, Modal, Tabs, Tab, Alert } from 'react-bootstrap';
import axios from 'axios';

const Schools = ({ user }) => {
  const [schools, setSchools] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedSchool, setSelectedSchool] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    principal: '',
    address: '',
    latitude: '',
    longitude: ''
  });
  const [studentForm, setStudentForm] = useState({
    name: '',
    gender: 'Laki-laki',
    grade: '',
    has_allergy: false,
    allergy_description: ''
  });

  useEffect(() => {
    fetchSchools();
  }, []);

  const fetchSchools = async () => {
    try {
      const response = await axios.get('/api/schools');
      setSchools(response.data);
    } catch (error) {
      console.error('Error fetching schools:', error);
    }
  };

  const fetchStudents = async (schoolId) => {
    try {
      const response = await axios.get(`/api/students/${schoolId}`);
      setStudents(response.data);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const handleSchoolSelect = (school) => {
    setSelectedSchool(school);
    fetchStudents(school.id);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/schools', formData);
      setShowModal(false);
      setFormData({ name: '', principal: '', address: '', latitude: '', longitude: '' });
      fetchSchools();
    } catch (error) {
      console.error('Error creating school:', error);
    }
  };

  const handleStudentSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSchool) return;

    try {
      await axios.post('/api/students', {
        ...studentForm,
        school_id: selectedSchool.id
      });
      setShowStudentModal(false);
      setStudentForm({ name: '', gender: 'Laki-laki', grade: '', has_allergy: false, allergy_description: '' });
      fetchStudents(selectedSchool.id);
    } catch (error) {
      console.error('Error creating student:', error);
    }
  };

  if (user.role !== 'aslap') {
    return (
      <Container className="mt-4">
        <Alert variant="info">
          Hanya role Asisten Lapangan yang dapat mengakses data sekolah.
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
              <h2>Data Sekolah</h2>
              <p className="text-muted">Kelola data sekolah dan siswa penerima manfaat</p>
            </div>
            <Button variant="primary" onClick={() => setShowModal(true)}>
              Tambah Sekolah
            </Button>
          </div>
        </Col>
      </Row>

      <Tabs defaultActiveKey="list" className="mt-4">
        <Tab eventKey="list" title="Daftar Sekolah">
          <Row>
            <Col>
              <Card>
                <Card.Body>
                  <Table responsive>
                    <thead>
                      <tr>
                        <th>Nama Sekolah</th>
                        <th>Kepala Sekolah</th>
                        <th>Alamat</th>
                        <th>Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {schools.map(school => (
                        <tr 
                          key={school.id} 
                          className={selectedSchool?.id === school.id ? 'table-active' : ''}
                          style={{cursor: 'pointer'}}
                          onClick={() => handleSchoolSelect(school)}
                        >
                          <td>{school.name}</td>
                          <td>{school.principal}</td>
                          <td>{school.address}</td>
                          <td>
                            <Button 
                              variant="outline-primary" 
                              size="sm"
                              onClick={() => handleSchoolSelect(school)}
                            >
                              Pilih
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
        </Tab>

        <Tab eventKey="students" title="Data Siswa" disabled={!selectedSchool}>
          {selectedSchool && (
            <Row>
              <Col>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5>Siswa di {selectedSchool.name}</h5>
                  <Button 
                    variant="success" 
                    size="sm"
                    onClick={() => setShowStudentModal(true)}
                  >
                    Tambah Siswa
                  </Button>
                </div>
                
                <Card>
                  <Card.Body>
                    <Table responsive>
                      <thead>
                        <tr>
                          <th>Nama</th>
                          <th>Jenis Kelamin</th>
                          <th>Kelas</th>
                          <th>Alergi</th>
                          <th>Keterangan Alergi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {students.map(student => (
                          <tr key={student.id}>
                            <td>{student.name}</td>
                            <td>{student.gender}</td>
                            <td>{student.grade}</td>
                            <td>
                              {student.has_allergy ? 
                                <span className="badge bg-danger">Ya</span> : 
                                <span className="badge bg-success">Tidak</span>
                              }
                            </td>
                            <td>{student.allergy_description || '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          )}
        </Tab>
      </Tabs>

      {/* Modal Tambah Sekolah */}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Tambah Sekolah Baru</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Nama Sekolah</Form.Label>
              <Form.Control
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Kepala Sekolah</Form.Label>
              <Form.Control
                type="text"
                value={formData.principal}
                onChange={(e) => setFormData({...formData, principal: e.target.value})}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Alamat</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.address}
                onChange={(e) => setFormData({...formData, address: e.target.value})}
                required
              />
            </Form.Group>
            <Row>
              <Col>
                <Form.Group className="mb-3">
                  <Form.Label>Latitude</Form.Label>
                  <Form.Control
                    type="number"
                    step="any"
                    value={formData.latitude}
                    onChange={(e) => setFormData({...formData, latitude: e.target.value})}
                    placeholder="-6.2088"
                  />
                </Form.Group>
              </Col>
              <Col>
                <Form.Group className="mb-3">
                  <Form.Label>Longitude</Form.Label>
                  <Form.Control
                    type="number"
                    step="any"
                    value={formData.longitude}
                    onChange={(e) => setFormData({...formData, longitude: e.target.value})}
                    placeholder="106.8456"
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
              Simpan
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Modal Tambah Siswa */}
      <Modal show={showStudentModal} onHide={() => setShowStudentModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Tambah Siswa Baru</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleStudentSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Nama Siswa</Form.Label>
              <Form.Control
                type="text"
                value={studentForm.name}
                onChange={(e) => setStudentForm({...studentForm, name: e.target.value})}
                required
              />
            </Form.Group>
            <Row>
              <Col>
                <Form.Group className="mb-3">
                  <Form.Label>Jenis Kelamin</Form.Label>
                  <Form.Select
                    value={studentForm.gender}
                    onChange={(e) => setStudentForm({...studentForm, gender: e.target.value})}
                  >
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col>
                <Form.Group className="mb-3">
                  <Form.Label>Kelas</Form.Label>
                  <Form.Control
                    type="text"
                    value={studentForm.grade}
                    onChange={(e) => setStudentForm({...studentForm, grade: e.target.value})}
                    placeholder="4A"
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                label="Memiliki Alergi"
                checked={studentForm.has_allergy}
                onChange={(e) => setStudentForm({...studentForm, has_allergy: e.target.checked})}
              />
            </Form.Group>
            {studentForm.has_allergy && (
              <Form.Group className="mb-3">
                <Form.Label>Keterangan Alergi</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  value={studentForm.allergy_description}
                  onChange={(e) => setStudentForm({...studentForm, allergy_description: e.target.value})}
                  placeholder="Jenis alergi dan makanan pengganti..."
                />
              </Form.Group>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowStudentModal(false)}>
              Batal
            </Button>
            <Button variant="primary" type="submit">
              Simpan
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default Schools;