import authFetch from '../authFetch';
import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FaCheckCircle, FaSpinner } from 'react-icons/fa';
import API_URL from '../config';
import './PaymentResult.css';

export default function PaymentSuccess() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const checkoutId = params.get('checkoutId');
  const type = params.get('type');
  const accessToken = params.get('accessToken');
  const [status, setStatus] = useState('pending');
  const [message, setMessage] = useState('Waiting for PayFast confirmation. This can take a moment.');
  const [attempt, setAttempt] = useState(0);
  const application = type === 'application';
  const guest = type === 'express';

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (!checkoutId || !['r19_unlock', 'application', 'express'].includes(type)) {
      setStatus('unknown'); setMessage('No payment reference found. Return to your account to check your payment.');
      return;
    }
    if ((!guest && !token) || (guest && !accessToken)) {
      setStatus('unknown'); setMessage('Please sign in to check your payment. Your payment will still be recorded.');
      return;
    }
    let cancelled = false;
    let timer;
    const controller = new AbortController();
    const started = Date.now();
    setStatus('pending');
    const check = async () => {
      try {
        const response = await authFetch(`${API_URL}/api/payment/verify-${guest ? 'express' : application ? 'application' : 'r19'}-payment`, {
          method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ checkoutId, accessToken }), signal: controller.signal
        });
        const data = await response.json();
        if (cancelled) return;
        if (response.ok && data.success && data.status === 'completed') {
          const prefix = application ? 'application' : 'r19';
          if (!guest && localStorage.getItem(`${prefix}_checkout_id`) === checkoutId) {
            localStorage.removeItem(`${prefix}_payment_pending`);
            localStorage.removeItem(`${prefix}_checkout_id`);
          }
          if (!application && !guest) localStorage.setItem('r19_paid', 'true');
          setStatus('completed');
          setMessage(application || guest ? 'Payment confirmed. Your application has been recorded.' : 'Payment confirmed. Your results are unlocked.');
          return;
        }
        if (['failed', 'cancelled'].includes(data.status)) {
          setStatus(data.status); setMessage('Payment was not completed. Return to checkout when you are ready.'); return;
        }
        if ([401, 403, 404].includes(response.status)) {
          setStatus('unknown'); setMessage(data.error || 'Please sign in again to check this payment.'); return;
        }
      } catch (error) { if (cancelled) return; }
      if (Date.now() - started >= 120000) {
        setStatus('unconfirmed'); setMessage('Confirmation is taking longer than expected. Check again or contact support before paying again.');
      } else timer = setTimeout(check, 3000);
    };
    check();
    return () => { cancelled = true; clearTimeout(timer); controller.abort(); };
  }, [checkoutId, type, application, guest, accessToken, attempt]);

  return <div className="payment-result-container"><div className={`payment-result-card ${status === 'completed' ? 'success' : ''}`}>
    <div className="result-icon">{status === 'completed' ? <FaCheckCircle /> : status === 'pending' ? <FaSpinner className="spinner-icon" /> : null}</div>
    <h1>{status === 'completed' ? 'Payment confirmed' : 'Payment confirmation'}</h1>
    <div className="result-message"><p>{message}</p></div>
    <div className="result-actions">
      {status === 'unconfirmed' && <button className="primary-btn" onClick={() => setAttempt(value => value + 1)}>Check again</button>}
      <button className="primary-btn" onClick={() => navigate(guest ? '/' : application ? '/profile' : '/payment')}>{guest ? 'Return home' : application ? 'View my application' : 'Return to my results'}</button>
    </div>
  </div></div>;
}
