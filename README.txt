EMPIRE ESPORT MANAGEMENT SYSTEM v2
==================================

WHAT IS INCLUDED
- Your supplied red dragon / white EE logo (header, hero, footer, favicon)
- Responsive black-and-red esports website
- Tournament management: add, edit and delete
- Team management: add, edit and delete
- Player profiles: add, edit and delete
- Leaderboard management: add, edit and delete
- Match results: add, edit and delete
- News & updates: add, edit and delete
- Public team registration form
- Private admin login and first-time admin account setup
- SQLite database stored locally in empire-data.sqlite
- Prize pool / website message settings

REQUIREMENTS
- Node.js 20 or newer
- Internet connection for the first install (to download npm packages)

START THE WEBSITE ON WINDOWS
1. Extract this ZIP to a normal folder (not inside the ZIP preview).
2. Install Node.js 20+ from https://nodejs.org/ if it is not already installed.
3. Open the extracted empire_esport_website folder.
4. Click the folder address bar, type cmd and press Enter.
5. Run: npm install
6. Run: npm start
7. Open http://localhost:3000 in your browser.
8. Click ADMIN LOGIN. On first use, create your admin username and a unique password of at least 12 characters.

IMPORTANT SECURITY / HOSTING NOTES
- Never share your admin password or the empire-data.sqlite database.
- The database is stored in this project folder and survives server restarts.
- This package runs on your own computer by default. Other people cannot access your site from the public internet until you deploy it to a suitable Node.js host and configure HTTPS, a persistent disk for the SQLite database, and a long random SESSION_SECRET environment variable.
- For production set NODE_ENV=production and SESSION_SECRET to a long random secret before starting the server. Use HTTPS.
- Do not use a public shared hosting service that cannot run Node.js or preserve the SQLite file.
- Registration data is personal information. Only collect the contact details needed for the tournament and protect the database.

This is a self-hosted full-stack starter. Live public access requires deployment and hosting setup; it is not automatically online after extracting the ZIP.
