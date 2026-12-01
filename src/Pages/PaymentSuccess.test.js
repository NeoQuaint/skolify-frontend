import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import PaymentSuccess from './PaymentSuccess';

jest.mock('react-router-dom', () => ({
  useNavigate: () => jest.fn(),
  useSearchParams: () => [new URLSearchParams(global.window.location.search)]
}), { virtual: true });

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('authToken', 'test-token');
  global.fetch = jest.fn();
});
afterEach(() => { jest.restoreAllMocks(); });

test('opening the success URL without a payment reference does not unlock results', () => {
  window.history.replaceState({}, '', '/payment/success');
  render(<PaymentSuccess />);
  expect(screen.getByText(/No payment reference found/)).toBeTruthy();
  expect(localStorage.getItem('r19_paid')).toBeNull();
  expect(fetch).not.toHaveBeenCalled();
});

test('a pending backend response does not display payment success or unlock results', async () => {
  window.history.replaceState({}, '', '/payment/success?checkoutId=PF-test&type=r19_unlock');
  fetch.mockResolvedValue({ ok: true, json: async () => ({ success: false, status: 'pending' }) });
  const { unmount } = render(<PaymentSuccess />);
  await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
  expect(localStorage.getItem('r19_paid')).toBeNull();
  expect(screen.queryByText('Payment confirmed')).toBeNull();
  unmount();
});

test('only a confirmed payment unlocks results', async () => {
  window.history.replaceState({}, '', '/payment/success?checkoutId=PF-test&type=r19_unlock');
  fetch.mockResolvedValue({ ok: true, json: async () => ({ success: true, status: 'completed' }) });
  render(<PaymentSuccess />);
  await screen.findByText('Payment confirmed');
  expect(localStorage.getItem('r19_paid')).toBe('true');
});

test('confirmed guest payments do not unlock a registered users results', async () => {
  localStorage.removeItem('authToken');
  window.history.replaceState({}, '', '/payment/success?checkoutId=PF-test&type=express&accessToken=test-token');
  fetch.mockResolvedValue({ ok: true, json: async () => ({ success: true, status: 'completed' }) });
  render(<PaymentSuccess />);
  await screen.findByText('Payment confirmed');
  expect(fetch.mock.calls[0][0]).toMatch(/verify-express-payment$/);
  expect(localStorage.getItem('r19_paid')).toBeNull();
});
