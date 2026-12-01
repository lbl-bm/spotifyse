# Spotifyse

Listen to the music library, search tracks, and sign in to like or upload songs.

## Local development

Use the pnpm version declared in `package.json`. Run `pnpm install --frozen-lockfile`, copy `.env.example` to `.env.local`, and fill in your project's Supabase URL and public key. Start the app with `pnpm dev`.

## Accounts

Enable Email in Supabase Auth. Set the project's Site URL to the deployed app. Add the following redirect URLs for each deployed or local origin:

- `https://spotifyse.vercel.app/auth/callback`
- `https://spotifyse.vercel.app/auth/callback?flow=reset`

Sign up with a password or request a sign-up email and choose a password after opening the link. Open email links in the browser that requested them. The app uses a PKCE verifier stored in that browser. A verified session opens the library even when the user has no public profile or subscription. GitHub and Apple appear only when enabled by the linked Supabase project.

The server enforces personal-library access through Supabase Auth and the project's row-level security policies. Configure both public environment variables in Vercel for every deployment environment. Keep service-role keys out of this app.
