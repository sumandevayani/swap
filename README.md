# AI Studio — Face Swap + Voice Clone + Translation Platform

Personal-use AI studio: face swap, voice cloning, cross-language voice
translation, face/video enhancement, background removal, lip sync, GIF
export, and BGM mixing — running on a free Google Colab GPU, with an
admin-only login, callable from a frontend hosted on Vercel/Netlify.

## Architecture

```
Frontend (React, hosted on Vercel/Netlify — always online)
        │  HTTPS calls (with admin JWT token)
        ▼
Backend (FastAPI, running INSIDE Google Colab)
        │  exposed via ngrok tunnel (URL changes each session)
        ▼
Models: FaceFusion (face swap/enhance/age/bg-remove/lip-sync)
        Whisper (speech-to-text)
        Coqui XTTS v2 (voice cloning + multilingual TTS)
```

**Important limitation:** Colab is not a permanent server. You start a
notebook each day, it gives you a temporary public URL (via ngrok), and
that URL stops working when the session ends (~12 hours max, or when you
close it). This fits a "6 hours/day personal use" pattern well, but it
is not a 24/7 production service.

## One-time setup

1. **Push this whole folder to a GitHub repo** (frontend + backend code).
   Colab will `git clone` it each session.
2. **Generate your admin password hash** (run locally once):
   ```python
   from passlib.context import CryptContext
   print(CryptContext(schemes=["bcrypt"]).hash("your-real-password"))
   ```
   Paste the result into `colab/setup_colab.py` (Cell 4).
3. **Create a free ngrok account** at https://ngrok.com and copy your
   authtoken into Cell 5 of `colab/setup_colab.py`.
4. **Deploy the frontend** to Vercel or Netlify (connect your GitHub repo,
   framework preset: Vite/React).

## Daily usage (each time you want to use it for your ~6 hours)

1. Open Google Colab → open your notebook → set Runtime to GPU (T4).
2. Run the cells in `colab/setup_colab.py`, top to bottom, in order.
3. Cell 6 will print a public URL like `https://xxxx.ngrok-free.app`.
4. Paste that URL into your frontend's environment variable
   (e.g. `VITE_API_BASE_URL`) — either redeploy the frontend with it, or
   if your frontend has a "settings" screen, paste it there at runtime.
5. Use the site normally from any device for as long as the Colab session
   is open.
6. When done, stop Cell 7 (Runtime > Interrupt execution) to end the
   session cleanly.

## Backend API endpoints

All endpoints (except `/api/auth/login`) require a Bearer token, obtained
by logging in first.

| Endpoint | Purpose |
|---|---|
| `POST /api/auth/login` | Admin login → returns JWT token |
| `POST /api/face-swap` | Swap a face from `source` onto `target` (image/video) |
| `POST /api/face-enhance` | Sharpen/improve a face |
| `POST /api/age-modify` | Make a face look younger/older |
| `POST /api/background-remove` | Remove background from an image |
| `POST /api/voice-translate-clone` | Take spoken audio in any language → transcribes, translates, and re-speaks it in the target language using the same voice |
| `POST /api/voice-clone` | Speak custom text in a cloned voice + chosen language |
| `POST /api/lip-sync` | Sync a video's lips to a given audio track |
| `POST /api/add-bgm` | Mix background music into a final video |
| `POST /api/export-gif` | Export a short clip as a GIF (for stickers/memes) |

## Folder structure

```
backend/
  main.py            FastAPI app — all endpoints
  auth.py             Admin login (JWT)
  face_pipeline.py    Wraps FaceFusion (swap, enhance, age, bg-remove, lip-sync)
  voice_pipeline.py   Whisper + translation + XTTS voice cloning
  video_utils.py       BGM mixing, GIF export
  requirements.txt     Python dependencies

colab/
  setup_colab.py       Copy/paste cells into a Colab notebook
```

## Features NOT yet wired up (left for a later pass)

- **AI Image Generator** (text-to-image) and **Meme Generator UI** — these
  need a separate image-generation model (e.g. Stable Diffusion) and a
  simple template-overlay tool; can be added as another endpoint once the
  core pipeline above is confirmed working end-to-end.
- **Voice-to-Voice (real-time)** — the current `voice-clone` endpoint is
  file-based (upload → wait → download), not real-time streaming, which
  needs a different, more complex setup (websockets + streaming models).
- **Frontend React app** — not included here yet; happy to build the
  upload/login screens next once you confirm this backend runs.

## Responsible use

Only use your own voice/photos, or content from people who have given
you clear consent. Do not use these tools to impersonate real people
without permission — in many places this is illegal, and it's harmful
regardless of legality.
