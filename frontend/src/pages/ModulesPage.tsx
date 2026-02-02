import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Modal, Form, Alert, Spinner } from 'react-bootstrap';
import { domainService } from '../services/domainService';
import { useNavigate } from 'react-router-dom';
import { AppModule, AppFunction } from './types';
import { useAuth } from '../context/AuthContext';

const ModulesPage = () => {
  const { permissions } = useAuth();
  const navigate = useNavigate();
  const [modules, setModules] = useState<AppModule[]>([]);
  const [allFunctions, setAllFunctions] = useState<AppFunction[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingModule, setEditingModule] = useState<AppModule | null>(null);
  const [formData, setFormData] = useState<{ name: string; description: string; functions: string[] }>({ 
    name: '', 
    description: '', 
    functions: [] 
  });
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [modulesData, functionsData] = await Promise.all([domainService.getModules(), domainService.getFunctions()]);
      setModules(modulesData);
      setAllFunctions(functionsData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingModule) {
        await domainService.updateModule(editingModule.id, formData);
      } else {
        await domainService.createModule(formData);
      }
      setShowModal(false);
      fetchData();
    } catch (err: any) {
      setError(err.error || err.message || 'Operation failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this module?')) return;

    try {
      await domainService.deleteModule(id);
      fetchData();
    } catch (err: any) {
      if (err.requiresConfirmation) {
        const confirmCascade = window.confirm(
          `This module has ${err.dependencyCount} dependent functions. Deleting it will also delete these functions.\n\nDo you want to proceed?`
        );
        if (confirmCascade) {
          await domainService.deleteModule(id, true); // Retry with force=true
          fetchData();
        }
      } else {
        setError(err.error || 'Failed to delete module');
      }
    }
  };

  const openModal = (module?: AppModule) => {
    setEditingModule(module || null);
    setFormData({ 
      name: module?.name || '', 
      description: module?.description || '',
      functions: module?.functions || [] 
    });
    setError('');
    setShowModal(true);
  };

  const handleFunctionToggle = (functionId: string) => {
    setFormData(prev => {
      const currentFunctions = prev.functions || [];
      if (currentFunctions.includes(functionId)) {
        return { ...prev, functions: currentFunctions.filter(id => id !== functionId) };
      }
      return { ...prev, functions: [...currentFunctions, functionId] };
    });
  };

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Modules</h2>
        <div className="d-flex gap-2">
            <Button variant="secondary" onClick={() => navigate('/dashboard')}>Back</Button>
            {permissions?.includes('MODULE_EDIT') && (
              <Button onClick={() => openModal()}>+ Add Module</Button>
            )}
        </div>
      </div>

      {loading ? <Spinner animation="border" /> : (
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>Name</th>
              <th>Description</th>
              {(permissions?.includes('MODULE_EDIT') || permissions?.includes('MODULE_DELETE')) && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {modules.map(m => (
              <tr key={m.id}>
                <td>{m.name}</td>
                <td>{m.description}</td>
                {(permissions?.includes('MODULE_EDIT') || permissions?.includes('MODULE_DELETE')) && (
                  <td>
                    {permissions?.includes('MODULE_EDIT') && (
                      <Button variant="link" onClick={() => openModal(m)}><i className="bi bi-pencil-fill"></i></Button>
                    )}
                    {permissions?.includes('MODULE_DELETE') && (
                      <Button variant="link" className="text-danger" onClick={() => handleDelete(m.id)}><i className="bi bi-trash-fill"></i></Button>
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
          <Modal.Title>{editingModule ? 'Edit Module' : 'New Module'}</Modal.Title>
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
              <Form.Control 
                as="textarea" 
                value={formData.description} 
                onChange={e => setFormData({...formData, description: e.target.value})} 
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Functions</Form.Label>
              <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid #dee2e6', padding: '10px', borderRadius: '4px' }}>
                {allFunctions.map(func => (
                  <Form.Check 
                    key={func.id}
                    type="checkbox"
                    label={func.name}
                    checked={formData.functions.includes(func.id)}
                    onChange={() => handleFunctionToggle(func.id)}
                  />
                ))}
              </div>
            </Form.Group>
            <Button type="submit" className="w-100">Save</Button>
          </Form>
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default ModulesPage;