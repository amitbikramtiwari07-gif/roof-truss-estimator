# Roof Truss Fabrication Cost Estimator

A fast, zero-backend web application for estimating terrace roof truss steel weights, roofing materials, painting supplies, labour, and total fabrication costs (INR).

## Project Structure

- `index.html` — 5-step multi-page interface (Dimensions, Structure, Rates, BOQ, Materials Schedule)
- `styles.css` — Responsive UI and print/PDF quotation stylesheet
- `calculator.js` — Standalone math engine (zero DOM code; reusable in PWA, React, or Capacitor apps)
- `app.js` — UI bindings, live SVG roof blueprint, search/filters, and CSV exports

## Run Locally

Double-click `index.html` in File Explorer, or open the folder in VS Code and launch with the **Live Server** extension.

## Deploy Free Online

### GitHub Pages
1. Create a new repository on GitHub (e.g., `roof-truss-estimator`).
2. Upload all files inside `roof-truss-app/` to the repository root.
3. Go to **Settings -> Pages -> Build and deployment**, select branch `main` and folder `/ (root)`, then click **Save**.

### Cloudflare Pages (Unlimited Free Bandwidth)
1. Push this folder to GitHub or zip it for Direct Upload.
2. Go to [dash.cloudflare.com](https://dash.cloudflare.com) -> **Workers & Pages -> Create -> Pages**.
3. Connect the repo (leave Build Command empty, Output Directory `/`) and deploy.
