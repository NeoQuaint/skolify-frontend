import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function PayFastPayment() {
  const navigate = useNavigate();
  return <button type="button" onClick={() => navigate('/payment')}>Continue to secure checkout</button>;
}
