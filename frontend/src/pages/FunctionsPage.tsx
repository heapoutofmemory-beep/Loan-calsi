import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Modal, Form, Alert, Spinner } from 'react-bootstrap';
import { domainService } from '../services/domainService';
import { useNavigate } from 'react-router-dom';
import { AppFunction } from './types';
import { useAuth } from '../context/AuthContext';

const FunctionsPage = () => {
  const { permissions } = useAuth();
  const navigate = useNavigate();
  const [functions, setFunctions] = useState<AppFunction[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingFunction, setEditingFunction] = useState<AppFunction | null>(null);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const funcs = await domainService.getFunctions();
      setFunctions(funcs);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingFunction) {
        await domainService.updateFunction(editingFunction.id, formData);
      } else {
        await domainService.createFunction(formData);
      }
      setShowModal(false);
      fetchData();
    } catch (err: any) {
      setError(err.error || err.message || 'Operation failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Delete this function?')) {
      await domainService.deleteFunction(id);
      fetchData();
    }
  };

  const openModal = (func?: AppFunction) => {
    setEditingFunction(func || null);
    setFormData({ 
      name: func?.name || '', 
      description: func?.description || '',
    });
    setError('');
    setShowModal(true);
  };

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Functions</h2>
        <div className="d-flex gap-2">
            <Button variant="secondary" onClick={() => navigate('/dashboard')}>Back</Button>
            {permissions?.includes('FUN_EDIT') && (
              <Button onClick={() => openModal()}>+ Add Function</Button>
            )}
        </div>
      </div>

      {loading ? <Spinner animation="border" /> : (
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>Name</th>
              <th>Description</th>
              {(permissions?.includes('FUN_EDIT') || permissions?.includes('FUN_DELETE')) && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {functions.map(f => (
              <tr key={f.id}>
                <td>{f.name}</td>
                <td>{f.description}</td>
                {(permissions?.includes('FUN_EDIT') || permissions?.includes('FUN_DELETE')) && (
                  <td>
                    {permissions?.includes('FUN_EDIT') && (
                      <Button variant="link" onClick={() => openModal(f)}><i className="bi bi-pencil-fill"></i></Button>
                    )}
                    {permissions?.includes('FUN_DELETE') && (
                      <Button variant="link" className="text-danger" onClick={() => handleDelete(f.id)}><i className="bi bi-trash-fill"></i></Button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>{editingFunction ? 'Edit Function' : 'New Function'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Name</Form.Label>
              <Form.Control 
                value={formData.name} 
                onChange={e => setFormData({...formData, name: e.target.value})} 
                required 
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control as="textarea" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
            </Form.Group>
            <Button type="submit" className="w-100">Save</Button>
          </Form>
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default FunctionsPage;