import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';

const Register = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setError('');
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.name || !form.email || !form.password) {
      setError('All fields are required.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    try {
      setLoading(true);
      await api.post('/api/register', form);
      setSuccess('Account created successfully! Redirecting to login...');
      setTimeout(() => navigate('/'), 1800);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="logo-icon">🔍</div>
          <h1>Campus Lost & Found</h1>
          <p>Create your account to get started</p>
        </div>

        {error && (
          <div className="alert-custom alert-danger-custom" role="alert">
            <i className="bi bi-exclamation-circle-fill"></i>
            {error}
          </div>
        )}
        {success && (
          <div className="alert-custom alert-success-custom" role="alert">
            <i className="bi bi-check-circle-fill"></i>
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label htmlFor="reg-name" className="form-label">Full Name</label>
            <input
              type="text"
              id="reg-name"
              name="name"
              className="form-control"
              placeholder="Enter your full name"
              value={form.name}
              onChange={handleChange}
              autoComplete="name"
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="reg-email" className="form-label">Email Address</label>
            <input
              type="email"
              id="reg-email"
              name="email"
              className="form-control"
              placeholder="student@college.edu"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          <div className="mb-4">
            <label htmlFor="reg-password" className="form-label">Password</label>
            <input
              type="password"
              id="reg-password"
              name="password"
              className="form-control"
              placeholder="Min. 6 characters"
              value={form.password}
              onChange={handleChange}
              autoComplete="new-password"
              required
            />
          </div>

          <button
            type="submit"
            id="btn-register-submit"
            className="btn-primary-custom"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                Creating account...
              </>
            ) : (
              <>
                <i className="bi bi-person-plus-fill me-2"></i>
                Create Account
              </>
            )}
          </button>
        </form>

        <div className="auth-link-text">
          Already have an account?{' '}
          <Link to="/" id="link-to-login">Sign in here</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
