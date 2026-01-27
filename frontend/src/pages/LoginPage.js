import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Container, Card, Form, Button, Tabs, Tab, Alert, Spinner } from 'react-bootstrap';


const LoginPage = () => {
  const { signInWithGoogle, register, emailLogin, loading } = useAuth();
  const navigate = useNavigate();
  const [key, setKey] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');

  const handleGoogleLogin = async () => {
    try {
      setError('');
      await signInWithGoogle();
      navigate('/dashboard');
    } catch (error) {
      setError('Google login failed: ' + error.message);
    }
  };

  const handleUserLogin = async (e) => {
    e.preventDefault();
    try {
      setError('');
      if (!email || !password) {
        setError('Please fill in all fields');
        return;
      }
      await emailLogin(email, password, false);
      navigate('/dashboard');
    } catch (error) {
      setError(error.error || error.message || 'Login failed');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      setError('');
      if (!email || !password || !displayName) {
        setError('Please fill in all fields');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters');
        return;
      }
      await register(email, password, displayName);
      navigate('/dashboard');
    } catch (error) {
      setError(error.error || error.message || 'Registration failed');
    }
  };

  const handleTabSelect = (k) => {
    setKey(k);
    setError('');
    setEmail('');
    setPassword('');
    setDisplayName('');
  };

  return (
    <Container className="d-flex align-items-center justify-content-center" style={{ minHeight: '100vh' }}>
      <Card style={{ width: '400px' }}>
        <Card.Body>
          <h1 className="text-center mb-4">Loan Calculator</h1>
          <p className="text-center text-muted mb-4">Sign in to get started</p>

          {error && <Alert variant="danger">{error}</Alert>}

          <Tabs activeKey={key} onSelect={handleTabSelect} className="mb-3">
            <Tab eventKey="login" title="Login">
              <Form onSubmit={handleUserLogin}>
                <Form.Group className="mb-3" controlId="formBasicEmail">
                  <Form.Label>Email address</Form.Label>
                  <Form.Control
                    type="email"
                    placeholder="Enter email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                  />
                </Form.Group>

                <Form.Group className="mb-3" controlId="formBasicPassword">
                  <Form.Label>Password</Form.Label>
                  <Form.Control
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                  />
                </Form.Group>

                <Button variant="primary" type="submit" className="w-100" disabled={loading}>
                  {loading ? <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" /> : 'Sign In'}
                </Button>
              </Form>
              <div className="text-center my-3">OR</div>
              <Button variant="outline-primary" className="w-100" onClick={handleGoogleLogin} disabled={loading}>
                {loading ? <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" /> : 'Sign in with Google'}
              </Button>
            </Tab>
            <Tab eventKey="register" title="Register">
              <Form onSubmit={handleRegister}>
                <Form.Group className="mb-3" controlId="formDisplayName">
                  <Form.Label>Full Name</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Enter your full name"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    disabled={loading}
                  />
                </Form.Group>
                <Form.Group className="mb-3" controlId="formRegEmail">
                  <Form.Label>Email address</Form.Label>
                  <Form.Control
                    type="email"
                    placeholder="Enter email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                  />
                </Form.Group>

                <Form.Group className="mb-3" controlId="formRegPassword">
                  <Form.Label>Password</Form.Label>
                  <Form.Control
                    type="password"
                    placeholder="At least 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                  />
                </Form.Group>

                <Button variant="primary" type="submit" className="w-100" disabled={loading}>
                  {loading ? <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" /> : 'Create Account'}
                </Button>
              </Form>
            </Tab>
          </Tabs>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default LoginPage;
