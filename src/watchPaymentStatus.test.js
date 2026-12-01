import { watchPaymentStatus } from './watchPaymentStatus';
const flush = async () => { for (let i = 0; i < 10; i++) await Promise.resolve(); };
beforeEach(() => { jest.useFakeTimers(); });
afterEach(() => { jest.useRealTimers(); });
test('recovers a delayed payment and stops checking after server confirmation', async () => {
  const check = jest.fn().mockResolvedValueOnce(false).mockResolvedValue(true);
  const onConfirmed = jest.fn();
  const stop = watchPaymentStatus({ check, onConfirmed, hasPending: () => true });
  jest.advanceTimersByTime(15000); await flush();
  expect(onConfirmed).not.toHaveBeenCalled();
  jest.advanceTimersByTime(15000); await flush();
  expect(onConfirmed).toHaveBeenCalledTimes(1);
  jest.advanceTimersByTime(30000);
  expect(check).toHaveBeenCalledTimes(2); stop();
});
test('returning to the tab rechecks the server without a pending browser flag', async () => {
  const check = jest.fn().mockResolvedValue(true);
  const onConfirmed = jest.fn();
  const stop = watchPaymentStatus({ check, onConfirmed, hasPending: () => false });
  jest.advanceTimersByTime(15000); expect(check).not.toHaveBeenCalled();
  window.dispatchEvent(new Event('focus')); await flush();
  expect(onConfirmed).toHaveBeenCalledTimes(1); stop();
});
test('failed requests do not unlock access, and cleanup cancels future checks', async () => {
  const check = jest.fn().mockRejectedValue(new Error('offline'));
  const onConfirmed = jest.fn();
  const stop = watchPaymentStatus({ check, onConfirmed, hasPending: () => true });
  window.dispatchEvent(new Event('focus')); await flush();
  expect(onConfirmed).not.toHaveBeenCalled(); stop();
  window.dispatchEvent(new Event('focus')); jest.advanceTimersByTime(30000);
  expect(check).toHaveBeenCalledTimes(1);
});
