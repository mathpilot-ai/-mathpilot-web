# MathPilot AI — Geometry Mistake Coach

A responsive Grade 4–5 geometry practice prototype.

## Run locally

1. Install Node.js (LTS).
2. In this folder, run `npm install`.
3. Run `npm run dev`.
4. Open the local URL printed by Vite.

Without Supabase environment variables, the app runs in clearly labelled demo mode. The built-in rectangle example demonstrates the result layout; other inputs show a placeholder, not a fabricated diagnosis.

## Enable real AI analysis

1. Create a Supabase project.
2. Install the Supabase CLI and log in.
3. Link this project: `supabase link --project-ref YOUR_PROJECT_REF`.
4. Set the server-side secret: `supabase secrets set OPENAI_API_KEY=YOUR_OPENAI_API_KEY`.
5. Deploy the function: `supabase functions deploy analyze-geometry`.
6. Copy `.env.example` to `.env.local` and fill in the project URL and anon/public key:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
7. Restart the Vite dev server.

The OpenAI key must ONLY be stored as the Supabase Edge Function secret. Never put it in a `VITE_` variable or browser code.

## Important limitations

- The demo does not perform real AI analysis.
- AI-generated mathematics must be reviewed; language models can make calculation errors. Before using with students, test a broad set of questions and independently verify answers.
- No submitted questions are intentionally persisted by this frontend. Supabase/OpenAI service processing is still subject to their own service terms and data handling.
- This is a prototype, not yet a production-ready child-facing service. Add appropriate privacy notices, security review, rate limiting, abuse protection, and adult-facing consent/usage guidance before public launch.
