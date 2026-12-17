import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contactErrors, emailJsRequest, hasErrors } from '../src/lib/contactForm.js';

test('contactErrors flags a missing first name, a missing email and a malformed one', () => {
  assert.deepEqual(contactErrors({ firstname: '', email: '' }), { firstname: true, email: true, isValidEmail: false });
  assert.deepEqual(contactErrors({ firstname: 'Jean', email: 'jean@' }), { firstname: false, email: false, isValidEmail: true });
  assert.equal(hasErrors(contactErrors({ firstname: 'Jean', email: 'jean@example.com' })), false);
});

test('emailJsRequest maps the ids and appends the source to the message', () => {
  const body = emailJsRequest(
    { serviceId: 's', templateId: 't', publicKey: 'k' },
    { firstname: 'Jean', lastname: 'Dupont', email: 'jean@example.com', tel: '', description: 'Projet', source: 'Autre' },
    2026,
  );
  assert.equal(body.service_id, 's');
  assert.equal(body.template_id, 't');
  assert.equal(body.user_id, 'k');
  assert.equal(body.template_params.description, 'Projet\n\nComment nous avez-vous connus : Autre');
  assert.equal(body.template_params.currentYear, 2026);
});
