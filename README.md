# Ehtisham Khan 3D Portfolio

Next.js 15 + React Three Fiber + GSAP ScrollTrigger + Lenis + Resend.

## Run it (Windows PowerShell)

```powershell
cd path\to\ehtisham-khan-3d-portfolio
npm install
copy .env.example .env.local
notepad .env.local      # fill in RESEND_API_KEY and CONTACT_EMAIL
npm run dev
```

Open http://localhost:3000. Stop with Ctrl+C. Use Node 18.18+ (`node -v`).

## Email setup (Resend)
1. Create a free account at resend.com and make an API key.
2. Put it in `.env.local` as `RESEND_API_KEY`, and the inbox that should receive messages as `CONTACT_EMAIL`.
3. Without a verified domain, Resend only delivers to the email you signed up with, so set `CONTACT_EMAIL` to that address while testing.
4. To send to any address, verify a domain in Resend and set `CONTACT_FROM="Portfolio <hello@yourdomain.com>"`.
5. Restart `npm run dev` after editing `.env.local`.

## Things you edit
| What | File |
|---|---|
| Projects (title, text, tech, screenshot, live/GitHub links) | `src/data/projects.ts` |
| Journey steps | `src/data/journey.ts` |
| About text | `src/data/site.ts` |
| Skills | `src/data/skills.ts` |
| Photos | `public/images/ehtisham-hero.png`, `-about.png`, `-editorial.png` |

Project screenshots: put files in `public/images/projects/` and set `image: '/images/projects/name.png'`.

## How the camera scroll works
`src/lib/scrollState.ts` turns scroll position into a camera stage (0 to 5). `src/components/canvas/CameraRig.tsx` damps toward it every frame and samples two spline curves (position and look-at) defined in `src/lib/path.ts`. Lenis + one ScrollTrigger in `SmoothScroll.tsx` are the only scroll system.
