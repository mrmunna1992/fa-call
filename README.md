# FA Call — Starter Website

This is the first visual prototype for the FA Call audio/video calling platform.

## Current status
- Responsive Bengali landing page
- Initial FA Call branding and feature sections
- No Firebase dependency
- Audio/video calling, accounts, database and admin panel are **not connected yet**

## Preview locally
Open `public/index.html` in a web browser.

## Next development stage
Add a Node.js backend, PostgreSQL database, secure authentication, WebSocket signaling and WebRTC calling. Hosting and database providers may have free-tier limits; production calls may require TURN infrastructure and can incur costs.

## Authentication prototype
- Email/password sign-up and sign-in using Neon Managed Auth (no SMS gateway).
- Neon shared email delivery is used for development; no custom SMTP is configured.
- GitHub Pages builds the Vite app from the repository root.
- Audio/video calls are not implemented yet. Real-time calling may need relay infrastructure and can create costs.
