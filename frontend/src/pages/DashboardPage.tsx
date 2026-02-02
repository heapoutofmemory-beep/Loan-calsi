import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Table,
  Form,
  Spinner,
  Alert,
  Image,
  Badge,
} from 'react-bootstrap';
import 'bootstrap-icons/font/bootstrap-icons.css';

interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: string;
  createdAt: string;
  lastLogin?: string;
  updatedAt?: string;
  permissions?: string[];
  modules?: string[];
}

const DashboardPage = () => {
  const { user, idToken, loading, role, permissions } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>([]);
  const [adminLoading, setAdminLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (role === 'admin') {
      fetchAllUsers();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, idToken]);

  const fetchAllUsers = async () => {
    try {
      setAdminLoading(true);
      setError('');
      const data = await authService.getAllUsers();
      setUsers(data.users || []);
    } catch (err: any) {
      console.error('Error fetching users:', err);
      setError(err.error || 'Failed to fetch users');
    } finally {
      setAdminLoading(false);
    }
  };

  const handleEditUser = (targetUser: User) => {
    navigate('/edit-profile', { state: { userProfile: targetUser, returnUrl: '/dashboard' } });
  };

  const handleDeleteUser = (userId: string) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      // TODO: Implement delete API call here
      console.log('Deleting user:', userId);
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const userStats = {
    total: users.length,
    admins: users.filter((u) => u.role === 'admin').length,
    regularUsers: users.filter((u) => u.role !== 'admin').length,
  };
  
  if (loading) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
        <Spinner animation="border" />
      </Container>
    );
  }

  interface AdminContentProps {
    error: string;
    userStats: { total: number; admins: number; regularUsers: number };
    adminLoading: boolean;
    filteredUsers: User[];
    permissions: string[];
    handleEditUser: (user: User) => void;
    handleDeleteUser: (uid: string) => void;
    currentUser: any;
    searchTerm: string;
    setSearchTerm: (term: string) => void;
  }

  const renderAdminMainContent = ({ error, userStats, adminLoading, filteredUsers, permissions, handleEditUser, handleDeleteUser, currentUser, searchTerm, setSearchTerm }: AdminContentProps) => (
    <>
      <h1 className="mb-4">👨‍💼 Admin Dashboard</h1>
      {error && <Alert variant="danger">{error}</Alert>}
      <Row className="mb-4">
        <Col md={4}>
          <Card bg="primary" text="white">
            <Card.Body>
              <Card.Title>{userStats.total}</Card.Title>
              <Card.Text>Total Users</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card bg="warning" text="dark">
            <Card.Body>
              <Card.Title>{userStats.admins}</Card.Title>
              <Card.Text>Admins</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card bg="success" text="white">
            <Card.Body>
              <Card.Title>{userStats.regularUsers}</Card.Title>
              <Card.Text>Regular Users</Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <Row>
        <Col>
          <Card>
            <Card.Header>
              <Row>
                <Col>
                  <h2>All Users</h2>
                </Col>
                <Col>
                  <Form.Control
                    type="text"
                    placeholder="Search by name or email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </Col>
              </Row>
            </Card.Header>
            <Card.Body>
              {adminLoading ? (
                <div className="text-center">
                  <Spinner animation="border" />
                </div>
              ) : (
                <Table striped bordered hover responsive>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Created Date</th>
                      <th>Last Login</th>
                      <th>Last Updated</th>
                      {(permissions?.includes('USER_EDIT') || permissions?.includes('USER_DELETE')) && <th>Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) => (
                      <tr key={u.uid}>
                        <td>
                          {u.photoURL ? (
                            <Image src={u.photoURL} roundedCircle width="30" height="30" className="me-2" />
                          ) : (
                            <i className="bi bi-person-circle me-2 text-secondary" style={{ fontSize: '30px', verticalAlign: 'middle' }}></i>
                          )}
                          {u.displayName}
                        </td>
                        <td>{u.email}</td>
                        <td>
                          <Badge bg={u.role === 'admin' ? 'warning' : 'success'}>
                            {u.role}
                          </Badge>
                        </td>
                        <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                        <td>{u.lastLogin ? new Date(u.lastLogin).toLocaleDateString() : 'Never'}</td>
                        <td>{u.updatedAt ? new Date(u.updatedAt).toLocaleDateString() : 'Never'}</td>
                        {(permissions?.includes('USER_EDIT') || permissions?.includes('USER_DELETE')) && (
                          <td>
                            <div className="d-flex gap-2">
                              {permissions?.includes('USER_EDIT') && (
                                <Button 
                                  variant="link" 
                                  className="p-0 text-primary" 
                                  onClick={() => handleEditUser(u)}
                                  title="Edit User"
                                >
                                  <i className="bi bi-pencil-fill" style={{ fontSize: '1.2rem' }}></i>
                                </Button>
                              )}
                              {permissions?.includes('USER_DELETE') && (
                                <Button variant="link" className="p-0 text-danger" onClick={() => handleDeleteUser(u.uid)} title="Delete User">
                                  <i className="bi bi-trash-fill" style={{ fontSize: '1.2rem' }}></i>
                                </Button>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );

      const renderUserMainContent = ({ currentUser, role }: { currentUser: any, role: string }) => (
        <>
          <h1 className="mb-4">Loan Calculator Dashboard</h1>
          <Row>
            <Col md={4}>
              <Card>
                {currentUser?.photoURL ? (
                  <Card.Img variant="top" src={currentUser.photoURL} />
                ) : (
                  <div className="text-center py-4 bg-light">
                    <i className="bi bi-person-circle text-secondary" style={{ fontSize: '6rem' }}></i>
                  </div>
                )}
                <Card.Body>
                  <Card.Title>{currentUser?.displayName || 'User'}</Card.Title>
                  <Card.Text>{currentUser?.email}</Card.Text>
                </Card.Body>
                <Card.Footer>
                  <small className="text-muted">Role: {role || 'User'}</small>
                </Card.Footer>
              </Card>
            </Col>
            <Col md={8}>
              <h2>Welcome to Loan Calculator</h2>
              <p>Start calculating your loan details here.</p>
              {/* Add your loan calculator components here */}
            </Col>
          </Row>
        </>
      );

  return (
    <>
      {role === 'admin'
        ? renderAdminMainContent({ error, userStats, adminLoading, filteredUsers, permissions, handleEditUser, handleDeleteUser, currentUser: user, searchTerm, setSearchTerm })
        : renderUserMainContent({ currentUser: user, role })}
    </>
  );
};

export default DashboardPage;
