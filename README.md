# CCTV Poa (Invata Engineering)

A five-page MERN website: Home, Solutions, How it works, Get a quote, About and contact.
The quote page is an interactive house plan. Customers tap places, see the price update, enter name and phone,
download a PDF quotation and request a technician. Every quotation and its PDF is saved in MongoDB.

## Run it
1. Install MongoDB locally, or create a free MongoDB Atlas database.
2. `cd server && cp .env.example .env`, then set `MONGODB_URI` and a long `ADMIN_KEY`.
3. `cd server && npm install && npm run dev`
4. In another terminal: `cd client && npm install && npm run dev`, then open http://localhost:5173
5. Admin: http://localhost:5173/admin (enter your ADMIN_KEY). Shows quotations, PDFs, downloads, technician requests and messages.

## Go live (one server)
`cd client && npm run build`, then `cd ../server && npm start`. Express serves the website and the API together.

## Things to edit
- `server/catalog.js`: all equipment prices (KES). The website and the PDF both read from it.
- `client/src/site.js`: your phone, WhatsApp number, email and location. Anything left empty is hidden; the WhatsApp button appears once you add a number.
- `client/src/zones.js`: the places on the house plan and the three ready-made setups on the home page.

## Saved per quotation
Reference, name, phone, areas, items, total, the PDF file itself, download count and dates, technician request (location, date, notes, status).

## Later
Add Installer and Provider models and assign `technicianRequest` to them. Status already supports new, assigned, done, cancelled.
