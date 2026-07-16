# Studio Frontend

React + Vite + Tailwind console UI for your face-swap / voice-clone backend.

## Local preview

```
npm install
npm run dev
```

Open the printed localhost URL. On first load it shows a login screen —
paste your Colab session's ngrok URL into "Backend URL", then your admin
username/password.

## Deploy to Vercel (free)

1. Push this folder to a GitHub repo.
2. Go to vercel.com → New Project → import the repo.
3. Framework preset: **Vite**. Build command `npm run build`, output dir `dist`.
4. Deploy. You'll get a permanent URL like `your-app.vercel.app`.

## Deploy to Netlify (free)

1. Push this folder to a GitHub repo.
2. Netlify → Add new site → Import from Git.
3. Build command: `npm run build`, publish directory: `dist`.
4. Deploy.

## Daily use

Each day, after starting your Colab backend (see the backend README),
open your deployed site, click **Settings** in the top bar, and paste
that day's ngrok URL. Then log in with your admin username/password.
The link is stored in your browser only — no rebuild needed.
