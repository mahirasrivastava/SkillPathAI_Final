// Central place for the backend API base URL.
//
// - Locally: falls back to your Express server on port 3000
//   (run via `npm run dev` in the Backend folder).
// - In production on Netlify: the backend runs as a Netlify Function on
//   the SAME site/domain as the frontend, so API calls can just be
//   relative ("/api/...") — no separate URL or CORS setup needed.
//
// If you ever host the backend somewhere else instead, set
// REACT_APP_API_URL in Netlify's environment variables to that URL.
const isProd = process.env.NODE_ENV === "production";

export const API_BASE_URL =
  process.env.REACT_APP_API_URL ?? (isProd ? "" : "http://localhost:3000");
