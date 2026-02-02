import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import { domainService } from '../services/domainService';
import { Container, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { AppModule } from './types';

const EditProfilePage = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  
  // Determine which user to edit: passed via state (from Dashboard/Profile) or current logged-in user
  const editingUser = location.state?.userProfile || user;

  const [formData, setFormData] = useState<{ displayName: string; email: string; modules: string[] }>({
    displayName: '',
    email: '',
    modules: [],
  });
  const [allModules, setAllModules] = useState<AppModule[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchModules = async () => {
      try {
        const modules = await domainService.getModules();
        setAllModules(modules);
      } catch (e) {
        console.error("Failed to fetch modules", e);
      }
    };

    if (editingUser) {
      setFormData({
        displayName: editingUser.displayName || '',
        email: editingUser.email || '',
        modules: editingUser.modules || [],
      });
    }

    if (user?.role === 'admin') fetchModules();
  }, [editingUser, user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleModuleToggle = (moduleId: string) => {
    setFormData(prev => {
      const currentModules = prev.modules || [];
      if (currentModules.includes(moduleId)) {
        return { ...prev, modules: currentModules.filter(id => id !== moduleId) };
      }
      return { ...prev, modules: [...currentModules, moduleId] };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      
      // Check if we are editing the current user or another user (as admin)
      if (editingUser.uid === user?.uid) {
        await authService.updateProfile(formData);
      } else {
        await authService.updateUser(editingUser.uid, formData);
      }

      // Navigate back to profile view or dashboard
      const returnUrl = location.state?.returnUrl || '/profile';
      navigate(returnUrl, { state: { userProfile: { ...editingUser, ...formData } } });
    } catch (err: any) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate(-1);
  };

  if (!editingUser) {
    return (
      <Container className="mt-5">
        <Alert variant="warning">User information not found.</Alert>
      </Container>
    );
  }

  return (
    <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
      <Card style={{ width: '100%', maxWidth: '500px' }}>
        <Card.Header className="bg-primary text-white">
          <h4 className="mb-0">Edit Profile</h4>
        </Card.Header>
        <Card.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3" controlId="displayName">
              <Form.Label>Display Name</Form.Label>
              <Form.Control
                type="text"
                name="displayName"
                value={formData.displayName}
                onChange={handleChange}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3" controlId="email">
              <Form.Label>Email</Form.Label>
              <Form.Control type="email" value={formData.email} disabled />
              <Form.Text className="text-muted">Email cannot be changed.</Form.Text>
            </Form.Group>

            {user?.role === 'admin' && (
              <Form.Group className="mb-3">
                <Form.Label>Assigned Modules</Form.Label>
                <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid #dee2e6', padding: '10px', borderRadius: '4px' }}>
                  {allModules.map(module => (
                    <Form.Check 
                      key={module.id}
                      type="checkbox"
                      label={module.name}
                      checked={formData.modules.includes(module.id)}
                      onChange={() => handleModuleToggle(module.id)}
                    />
                  ))}
                </div>
              </Form.Group>
            )}

            <div className="d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={handleCancel} disabled={loading}>Cancel</Button>
              <Button variant="primary" type="submit" disabled={loading}>
                {loading ? <Spinner as="span" animation="border" size="sm" /> : 'Save Changes'}
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default EditProfilePage;