/**
 * The email check every form on the site uses (sign-up, booking, contact):
 * something, an @, a domain and a top-level domain of two or more letters,
 * as in the CEO's lead forms.
 */
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
