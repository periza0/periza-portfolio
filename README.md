# Periza Portfolio

## Contact form setup

The contact form posts to the Vercel Function at `/api/contact`, which sends the message through [Resend](https://resend.com). Add the following environment variables in the Vercel project before deploying:

| Variable | Value |
| --- | --- |
| `RESEND_API_KEY` | A Resend API key with permission to send email. |
| `CONTACT_TO_EMAIL` | `periza1275@gmail.com` (or another inbox that should receive messages). |
| `CONTACT_FROM_EMAIL` | A sender address on a domain verified in Resend, such as `Periza Portfolio <contact@your-domain.com>`. |

`api/contact.mjs` is deployed automatically by Vercel. The Resend key remains on the server; it is never exposed to browser visitors.
