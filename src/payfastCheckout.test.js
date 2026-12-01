import { submitPayfastCheckout } from './payfastCheckout';

afterEach(() => { jest.restoreAllMocks(); document.body.innerHTML = ''; });

test('blocked popups fall back to a signed POST in the current tab', () => {
  const submit = jest.spyOn(HTMLFormElement.prototype, 'submit').mockImplementation(() => {});
  submitPayfastCheckout({ checkoutId: 'PF-test', action: 'https://sandbox.payfast.co.za/eng/process',
    fields: { m_payment_id: 'PF-test', amount: '19.00', signature: 'signed', item_name: '<script>example</script>' } }, null);
  const form = document.querySelector('form');
  expect(form.method).toBe('post');
  expect(form.querySelector('[name="amount"]').value).toBe('19.00');
  expect(form.querySelector('script')).toBeNull();
  expect(submit).toHaveBeenCalledTimes(1);
});

test('refuses an unsigned checkout or untrusted destination', () => {
  expect(() => submitPayfastCheckout({ checkoutId: 'PF-test', action: 'https://attacker.example/eng/process', fields: { signature: 'signed' } })).toThrow();
  expect(() => submitPayfastCheckout({ checkoutId: 'PF-test', action: 'https://www.payfast.co.za/eng/process', fields: {} })).toThrow();
  expect(document.querySelector('form')).toBeNull();
});
