import React, { useState, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../src/context/AuthContext';
import {
  Container,
  Row,
  Col,
  Navbar,
  Nav,
  Button,
  Image,
  Badge,
} from 'react-bootstrap';
import 'bootstrap-icons/font/bootstrap-icons.css';

interface MainLayoutProps {
  children: ReactNode;
}

const MainLayout = ({ children }: MainLayoutProps) => {
  const { user, role, permissions, logout } = useAuth();
  const navigate = useNavigate();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error: any) {
      alert('Logout failed: ' + error.message);
    }
  };

  // Custom Nav Link Component
  interface CustomNavLinkProps {
    onClick: (e: React.MouseEvent) => void;
    icon: string;
    label: string;
    collapsed: boolean;
    href?: string;
  }

  const CustomNavLink = ({ onClick, icon, label, collapsed, href = '#' }: CustomNavLinkProps) => (
    <Nav.Link 
      onClick={onClick} 
      href={href}
      className="text-white d-flex align-items-center mb-2 position-relative"
      style={{ 
        padding: collapsed ? '12px 0' : '12px 20px', 
        justifyContent: collapsed ? 'center' : 'flex-start',
        borderRadius: '8px',
        transition: 'all 0.2s ease',
      }}
      onMouseEnter={(e) => { 
        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.15)'; 
        e.currentTarget.style.color = '#ffffff'; 
      }}
      onMouseLeave={(e) => { 
        e.currentTarget.style.backgroundColor = 'transparent'; 
        e.currentTarget.style.color = '#ffffff'; 
      }}
    >
      <i className={`bi ${icon} ${collapsed ? 'fs-4' : 'me-3 fs-5'}`}></i> 
      {!collapsed && <span style={{ fontWeight: 500 }}>{label}</span>}
    </Nav.Link>
  );

  return (
    <div className="d-flex flex-column min-vh-100">
      {/* Header */}
      <Navbar variant="dark" expand="lg" sticky="top" style={{ background: 'linear-gradient(90deg, #0052D4 0%, #4364F7 50%, #6FB1FC 100%)', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
        <Container fluid>
          <div className="d-flex align-items-center">
            <Button variant="link" className="text-white me-3 p-0 text-decoration-none" onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} style={{ fontSize: '1.5rem' }}>
              <i className="bi bi-list"></i>
            </Button>
            <Navbar.Brand href="#" className="fw-bold d-flex align-items-center">
              <i className="bi bi-bank2 me-2"></i> LoanLogic
            </Navbar.Brand>
          </div>
          <Navbar.Toggle aria-controls="basic-navbar-nav" className="border-0" />
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="ms-auto align-items-center">
              <div className="d-flex align-items-center bg-white bg-opacity-10 rounded-pill px-3 py-1 me-3 text-white border border-white border-opacity-25">
                {user?.photoURL ? (
                  <Image src={user.photoURL} roundedCircle width="24" height="24" className="me-2" />
                ) : (
                  <i className="bi bi-person-circle me-2"></i>
                )}
                <span className="me-2">{user?.displayName || user?.email}</span>
                <Badge bg="light" text="dark" className="text-uppercase" style={{ fontSize: '0.7rem' }}>{role}</Badge>
              </div>
              <Button variant="light" size="sm" onClick={handleLogout} className="rounded-pill px-3 text-primary fw-bold">Logout</Button>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <Container fluid className="flex-grow-1">
        <Row className="flex-nowrap h-100">
          {/* Sidebar */}
          <Col 
            className="p-0 border-end" 
            style={{ width: isSidebarCollapsed ? '80px' : '280px', flex: '0 0 auto', transition: 'width 0.3s ease' }}
          > 
            <Nav className="flex-column h-100 shadow-sm" 
                style={{ 
                  width: '100%', 
                  minHeight: 'calc(100vh - 60px)',
                  paddingTop: '1rem',
                  background: 'linear-gradient(180deg, #0052D4 0%, #4364F7 100%)'
                }}>
              <div className="px-2">
                <CustomNavLink onClick={() => navigate('/dashboard')} icon="bi-grid-1x2-fill" label="Dashboard" collapsed={isSidebarCollapsed} />
                
                {permissions?.includes('USER_VIEW') && (
                  <CustomNavLink onClick={() => navigate('/dashboard')} icon="bi-people-fill" label="User Management" collapsed={isSidebarCollapsed} />
                )}
                
                {permissions?.includes('MODULE_VIEW') && (
                  <CustomNavLink onClick={() => navigate('/modules')} icon="bi-box-seam-fill" label="Modules" collapsed={isSidebarCollapsed} />
                )}
                
                {permissions?.includes('FUN_VIEW') && (
                  <CustomNavLink onClick={() => navigate('/functions')} icon="bi-code-square" label="Functions" collapsed={isSidebarCollapsed} />
                )}
                
                {permissions?.includes('canAccessLoanCalculator') && (
                  <CustomNavLink onClick={() => {}} href="#amortization" icon="bi-calculator-fill" label="Amortization" collapsed={isSidebarCollapsed} />
                )}
                
                <div className="my-3 border-top border-white border-opacity-25 mx-2"></div>
                
                <CustomNavLink onClick={() => {}} icon="bi-gear-fill" label="Settings" collapsed={isSidebarCollapsed} />
              </div>
            </Nav>
          </Col>
          
          {/* Main Content */}
          <Col className="p-4" style={{ backgroundColor: '#f8f9fa' }}>
            {children}
          </Col>
        </Row>
      </Container>

      {/* Footer */}
      <Navbar bg="light" variant="light" className="mt-auto">
        <Container fluid className="text-center">
          <span className="text-muted">© {new Date().getFullYear()} LoanLogic. All rights reserved.</span>
        </Container>
      </Navbar>
    </div>
  );
};

export default MainLayout;