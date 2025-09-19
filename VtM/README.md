V:tM 5e — Навигатор правил (ready-to-deploy)

To run locally:
1. npm install
2. npm run dev
3. Open http://localhost:5173

To deploy on Vercel:
- Upload the UNZIPPED project to GitHub.
- Ensure package.json contains vite in dependencies (it does).
- On Vercel import the GitHub repo, set Build Command: `vite build`, Output Directory: `dist`.
