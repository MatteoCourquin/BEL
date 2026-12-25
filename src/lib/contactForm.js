import { withContactSource } from './content.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// One flag per error message the form can show, keyed like its `data-error` spans.
export const contactErrors = ({ firstname, email }) => ({
  firstname: !firstname,
  email: !email,
  isValidEmail: Boolean(email) && !EMAIL_PATTERN.test(email),
});

export const hasErrors = (errors) => Object.values(errors).some(Boolean);

// Body for the EmailJS REST endpoint; the template expects the same params the Nuxt page sent.
export const emailJsRequest = ({ serviceId, templateId, publicKey }, fields, year) => ({
  service_id: serviceId,
  template_id: templateId,
  user_id: publicKey,
  template_params: {
    firstname: fields.firstname,
    lastname: fields.lastname,
    email: fields.email,
    tel: fields.tel,
    description: withContactSource(fields.description, fields.source),
    currentYear: year,
  },
});
