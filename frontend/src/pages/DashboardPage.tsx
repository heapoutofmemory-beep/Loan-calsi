import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Navbar,
  Nav,
  Table,
  Form,
  Spinner,
  Alert,
  Image,
  Badge,
} from 'react-bootstrap';

const DashboardPage = () => {
  const { user, idToken, logout, loading, role, permissions } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [adminLoading, setAdminLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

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
      const data = await authService.getAllUsers(idToken);
      setUsers(data.users || []);
    } catch (err) {
      console.error('Error fetching users:', err);
      setError(err.error || 'Failed to fetch users');
    } finally {
      setAdminLoading(false);
    }
  };

  const handleRoleChange = async (targetUserId, newRole) => {
    if (!idToken) {
      setError('Authentication token not found. Please log in again.');
      return;
    }
    if (user.uid === targetUserId) {
        setError("You cannot change your own role.");
        return;
    }

    try {
      setError('');
      await authService.updateUserRole(idToken, targetUserId, newRole);
      // Refresh user list to reflect changes
      await fetchAllUsers();
      // Optionally, show a success message
    } catch (err) {
      console.error('Error updating user role:', err);
      setError(err.error || 'Failed to update user role');
    }
  };

  const handleLogout = useCallback(async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      alert('Logout failed: ' + error.message);
    }
  }, [logout, navigate]);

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
  
  // Common Header Component
  const renderHeader = ({ user, role, handleLogout, isSidebarCollapsed, setIsSidebarCollapsed }) => (
    <Navbar bg="dark" variant="dark" expand="lg">
      <Container fluid>
        <Button variant="outline-light" className="me-2" onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}>
          <i className={`bi ${isSidebarCollapsed ? 'bi-chevron-right' : 'bi-chevron-left'}`}></i>
        </Button>
        <Navbar.Brand href="#">LoanLogic</Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto">
            <Nav.Link disabled className="text-white">
              {user?.displayName || user?.email} ({role})
            </Nav.Link>
            <Button variant="outline-light" onClick={handleLogout}>Logout</Button>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );

  // Side Menu Component
  const renderSideMenu = ({ navigate, permissions, isSidebarCollapsed }) => (
    <Nav className="flex-column bg-light p-3 sidebar" style={{ height: '100vh', position: 'sticky', top: 0, width: isSidebarCollapsed ? '70px' : '250px', transition: 'width 0.3s ease-in-out' }}>
      <div className="mb-auto"> {/* Pushes content to bottom */}
        <Nav.Item className="mb-2">
          <Nav.Link onClick={() => navigate('/dashboard')} className="text-dark">
            <i className="bi bi-house-door me-2"></i> {!isSidebarCollapsed && 'Dashboard'}
          </Nav.Link>
        </Nav.Item>
        {permissions.includes('canViewAllUsers') && (
          <Nav.Item className="mb-2">
            <Nav.Link onClick={() => navigate('/dashboard')} className="text-dark">
              <i className="bi bi-people me-2"></i> {!isSidebarCollapsed && 'User Management'}
            </Nav.Link>
          </Nav.Item>
        )}
        <Nav.Item className="mb-2">
          <Nav.Link href="#amortization" className="text-dark">
            <i className="bi bi-calculator me-2"></i> {!isSidebarCollapsed && 'Amortization'}
          </Nav.Link>
        </Nav.Item>
        {/* Add more menu items here */}
      </div>
    </Nav>
  );

  // Common Footer Component
  const renderFooter = ({ handleLogout }) => (
    <Navbar bg="light" variant="light" className="mt-4">
      <Container fluid className="text-center">
        <span className="text-muted">© {new Date().getFullYear()} LoanLogic. All rights reserved.</span>
      </Container>
    </Navbar>
  );

  if (loading) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
        <Spinner animation="border" />
      </Container>
    );
  }

  const renderAdminMainContent = ({ error, userStats, adminLoading, filteredUsers, permissions, handleRoleChange, currentUser, searchTerm, setSearchTerm }) => (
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
                      {permissions.includes('canEditUserRole') && <th>Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) => (
                      <tr key={u.uid}>
                        <td>
                          <Image src={u.photoURL} roundedCircle width="30" height="30" className="me-2" />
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
                        {permissions.includes('canEditUserRole') && (
                          <td>
                            <Form.Select
                              value={u.role}
                              onChange={(e) => handleRoleChange(u.uid, e.target.value)}
                              disabled={adminLoading || currentUser.uid === u.uid}
                              size="sm"
                            >
                              <option value="user">User</option>
                              <option value="admin">Admin</option>
                            </Form.Select>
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

      const renderUserMainContent = ({ currentUser, role }) => (
        <>
          <h1 className="mb-4">Loan Calculator Dashboard</h1>
          <Row>
            <Col md={4}>
              <Card>
                <Card.Img variant="top" src={currentUser?.photoURL} />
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
      );  return (
    <div className="d-flex flex-column min-vh-100">
      {renderHeader({ user, role, handleLogout, isSidebarCollapsed, setIsSidebarCollapsed })}
      <Container fluid className="flex-grow-1">
        <Row>
          <Col md={isSidebarCollapsed ? 1 : 2} className="bg-light p-3 sidebar-col"> {/* Sidebar */}
            {renderSideMenu({ navigate, permissions, isSidebarCollapsed })}
          </Col>
          <Col md={isSidebarCollapsed ? 11 : 10} className="p-3"> {/* Main Content */}
            {role === 'admin'
              ? renderAdminMainContent({ error, userStats, adminLoading, filteredUsers, permissions, handleRoleChange, currentUser: user, searchTerm, setSearchTerm })
              : renderUserMainContent({ currentUser: user, role })}
          </Col>
        </Row>
      </Container>
      {renderFooter({ handleLogout })}
    </div>
  );
};

export default DashboardPage;
