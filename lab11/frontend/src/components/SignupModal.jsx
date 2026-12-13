import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../context/ShopContext';
import ModalWrapper from './ModalWrapper';

export default function SignupModal() {
  const { activeModal, openModal, closeModal } = useShop();
  const { signup } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isOpen = activeModal === 'signup';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await signup({ name, email, password });
      setName('');
      setEmail('');
      setPassword('');
      closeModal();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalWrapper isOpen={isOpen} title="Create Account" onClose={closeModal}>
      <form onSubmit={handleSubmit}>
        <p className="text-secondary small">
          Your account is stored securely in Neon PostgreSQL with bcrypt password
          hashing. Already registered?{' '}
          <button
            type="button"
            className="btn btn-link btn-sm p-0 align-baseline"
            onClick={() => {
              setError('');
              openModal('login');
            }}
          >
            Login here
          </button>
          .
        </p>

        <div className="mb-3">
          <label htmlFor="signupName" className="form-label">
            Full Name
          </label>
          <input
            id="signupName"
            className="form-control"
            maxLength={80}
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label htmlFor="signupEmail" className="form-label">
            Email
          </label>
          <input
            id="signupEmail"
            type="email"
            className="form-control"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label htmlFor="signupPassword" className="form-label">
            Password
          </label>
          <input
            id="signupPassword"
            type="password"
            className="form-control"
            minLength={6}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <div className="form-text">At least 6 characters.</div>
        </div>

        {error && (
          <div className="alert alert-danger py-2 small" role="alert">
            {error}
          </div>
        )}

        <div className="d-flex justify-content-end gap-2 mt-3">
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={closeModal}
            disabled={submitting}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Creating...' : 'Create Account'}
          </button>
        </div>
      </form>
    </ModalWrapper>
  );
}
