import authFetch from './authFetch';
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './LockIn.css';
import { FaCheck, FaTimes, FaSpinner, FaCalendarAlt, FaClock, FaEnvelope } from 'react-icons/fa';
import API_URL from '../config';

const LockInClient = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [slot, setSlot] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [lookupMode, setLookupMode] = useState(!token); // If no token, show email input

  // If token is in URL, fetch slot automatically
  useEffect(() => {
    if (token) {
      fetchSlotByToken(token);
    }
  }, [token]);

  const fetchSlotByToken = async (tokenToUse) => {
    setIsLoading(true);
    setError('');

    try {
      const res = await authFetch(`${API_URL}/api/lockin/slot/${tokenToUse}`);
      const data = await res.json();

      if (data.success) {
        setSlot(data.slot);
        if (data.slot.status === 'confirmed') {
          setConfirmed(true);
        }
      } else {
        setError(data.error || 'Slot not found.');
      }
    } catch (err) {
      setError('Failed to look up slot. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLookupByEmail = async (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // Find slot by email (using the most recent pending slot)
      const res = await authFetch(`${API_URL}/api/lockin/find-by-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase() })
      });
      const data = await res.json();

      if (data.success && data.slot) {
        setSlot(data.slot);
        if (data.slot.status === 'confirmed') {
          setConfirmed(true);
        }
        // Update URL with token
        window.history.replaceState(null, '', `/lockin/${data.slot.confirmation_token}`);
      } else {
        setError(data.error || 'No consultation slot found for this email.');
      }
    } catch (err) {
      setError('Failed to look up slot. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirm = async () => {
    if (!slot) return;

    setIsConfirming(true);
    setError('');

    try {
      const res = await authFetch(`${API_URL}/api/lockin/confirm/${slot.confirmation_token}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();

      if (data.success) {
        setConfirmed(true);
        setSlot(data.slot);
      } else {
        setError(data.error || 'Failed to confirm slot.');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setIsConfirming(false);
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-ZA', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const formatTime = (timeStr) => {
    if (!timeStr) return '';
    return timeStr.slice(0, 5);
  };

  return (
    <div className="lockin-client-page">
      <div className="lockin-client-container">
        {/* Logo */}
        <div className="lockin-client-logo">
          <img src="/Logo.jpeg" alt="Skolify" />
          <h1>Skolify</h1>
        </div>

        {!slot && !isLoading && (
          <>
            <h2 className="lockin-client-title">🔒 Consultation Lock-In</h2>
            <p className="lockin-client-subtitle">
              Enter your email to find your assigned consultation slot.
            </p>

            {/* Email Lookup Form */}
            <form onSubmit={handleLookupByEmail} className="lockin-client-form">
              <div className="lockin-client-input-group">
                <FaEnvelope className="lockin-client-input-icon" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  required
                  className="lockin-client-input"
                />
              </div>
              {error && <div className="lockin-client-error">{error}</div>}
              <button type="submit" className="lockin-client-btn" disabled={isLoading}>
                {isLoading ? <><FaSpinner className="spinner-icon" /> Looking up...</> : 'Find My Slot'}
              </button>
            </form>
          </>
        )}

        {/* Loading */}
        {isLoading && (
          <div className="lockin-client-loading">
            <FaSpinner className="spinner-icon" />
            <p>Looking up your slot...</p>
          </div>
        )}

        {/* Slot Found — Not Confirmed */}
        {slot && !confirmed && (
          <div className="lockin-client-slot-card">
            <div className="lockin-client-slot-icon">
              <FaCalendarAlt />
            </div>
            <h2>Your Consultation Slot</h2>
            <p className="lockin-client-email-display">{slot.email}</p>

            <div className="lockin-client-slot-details">
              <div className="lockin-client-detail-row">
                <FaCalendarAlt />
                <span>{formatDate(slot.slot_date)}</span>
              </div>
              <div className="lockin-client-detail-row">
                <FaClock />
                <span>{formatTime(slot.start_time)} - {formatTime(slot.end_time)} (1hr 30min)</span>
              </div>
            </div>

            <p className="lockin-client-confirm-text">
              Please confirm your attendance by clicking the button below.
            </p>

            {error && <div className="lockin-client-error">{error}</div>}

            <button
              className="lockin-client-btn lockin-client-confirm-btn"
              onClick={handleConfirm}
              disabled={isConfirming}
            >
              {isConfirming ? (
                <><FaSpinner className="spinner-icon" /> Confirming...</>
              ) : (
                <><FaCheck /> Confirm My Slot</>
              )}
            </button>
          </div>
        )}

        {/* Slot Confirmed */}
        {confirmed && slot && (
          <div className="lockin-client-slot-card lockin-client-confirmed">
            <div className="lockin-client-check-icon">
              <FaCheck />
            </div>
            <h2>Slot Confirmed! 🎉</h2>
            <p className="lockin-client-email-display">{slot.email}</p>

            <div className="lockin-client-slot-details">
              <div className="lockin-client-detail-row">
                <FaCalendarAlt />
                <span>{formatDate(slot.slot_date)}</span>
              </div>
              <div className="lockin-client-detail-row">
                <FaClock />
                <span>{formatTime(slot.start_time)} - {formatTime(slot.end_time)}</span>
              </div>
            </div>

            <div className="lockin-client-success-message">
              <p>✅ Your consultation has been locked in.</p>
              <p>Please be available at your scheduled time. A Skolify consultant will connect with you.</p>
            </div>

            <p className="lockin-client-note">
              If you need to reschedule, please contact us at{' '}
              <a href="mailto:skolifyteam@gmail.com">skolifyteam@gmail.com</a>
            </p>
          </div>
        )}

        {/* Slot Already Taken / Error State */}
        {error && slot && (
          <div className="lockin-client-slot-card lockin-client-error-card">
            <div className="lockin-client-error-icon">
              <FaTimes />
            </div>
            <h2>Slot Unavailable</h2>
            <p>{error}</p>
            <p className="lockin-client-note">
              Contact <a href="mailto:skolifyteam@gmail.com">skolifyteam@gmail.com</a> for help.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LockInClient;