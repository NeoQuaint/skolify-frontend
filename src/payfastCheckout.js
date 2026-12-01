// Submit only a backend-signed checkout. No merchant configuration lives here.
export function submitPayfastCheckout(checkout, popup) {
  const allowed = ['https://www.payfast.co.za/eng/process', 'https://sandbox.payfast.co.za/eng/process'];
  if (!allowed.includes(checkout.action) || !checkout.fields?.signature || !checkout.checkoutId) {
    throw new Error('Invalid payment checkout response');
  }
  const targetWindow = popup && !popup.closed ? popup : window;
  const doc = targetWindow.document;
  const form = doc.createElement('form');
  form.method = 'POST';
  form.action = checkout.action;
  form.style.display = 'none';
  Object.entries(checkout.fields).forEach(([name, value]) => {
    if (value == null || value === '') return;
    const input = doc.createElement('input');
    input.type = 'hidden'; input.name = name; input.value = String(value);
    form.appendChild(input);
  });
  doc.body.appendChild(form);
  if (targetWindow !== window) targetWindow.opener = null;
  form.submit();
}
