"""
Main FastAPI backend.

Run this INSIDE Google Colab (see colab/setup_colab.py for the full setup
script) and expose it publicly with ngrok. On your own PC you can also run
it directly with: uvicorn main:app --host 0.0.0.0 --port 8000
"""
import os
import shutil
import time
import uuid
from datetime import timedelta

from fastapi import FastAPI, UploadFile, File, Form, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.staticfiles import StaticFiles

from auth import authenticate_admin, create_access_token, get_current_admin, ACCESS_TOKEN_EXPIRE_MINUTES
import face_pipeline
import voice_pipeline
import video_utils

app = FastAPI(title="AI Studio Backend")

# ---------------------------------------------------------------------
# CORS - only added ONCE now. Replace allow_origins with your actual
# frontend domain (Vercel/Netlify URL) before going to production.
# ---------------------------------------------------------------------
FRONTEND_ORIGINS = os.environ.get("FRONTEND_ORIGINS", "*").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

WORK_DIR = os.environ.get("WORK_DIR", "/content/ai_studio_files")
os.makedirs(WORK_DIR, exist_ok=True)
app.mount("/files", StaticFiles(directory=WORK_DIR), name="files")

# ---------------------------------------------------------------------
# Upload limits / validation
# ---------------------------------------------------------------------
MAX_UPLOAD_MB = int(os.environ.get("MAX_UPLOAD_MB", 200))
MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024

ALLOWED_IMAGE_EXT = {".jpg", ".jpeg", ".png", ".webp"}
ALLOWED_VIDEO_EXT = {".mp4", ".mov", ".mkv", ".webm"}
ALLOWED_AUDIO_EXT = {".mp3", ".wav", ".m4a", ".ogg"}


def _validate_ext(filename: str, allowed: set, kind: str):
    ext = os.path.splitext(filename or "")[1].lower()
    if ext not in allowed:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid {kind} file type '{ext}'. Allowed: {', '.join(sorted(allowed))}",
        )
    return ext


def save_upload(upload: UploadFile, allowed_ext: set | None = None, kind: str = "file") -> str:
    if allowed_ext is not None:
        ext = _validate_ext(upload.filename, allowed_ext, kind)
    else:
        ext = os.path.splitext(upload.filename or "")[1]

    path = os.path.join(WORK_DIR, f"{uuid.uuid4().hex}{ext}")

    size = 0
    with open(path, "wb") as f:
        while chunk := upload.file.read(1024 * 1024):
            size += len(chunk)
            if size > MAX_UPLOAD_BYTES:
                f.close()
                os.remove(path)
                raise HTTPException(
                    status_code=413,
                    detail=f"File too large. Max allowed is {MAX_UPLOAD_MB}MB.",
                )
            f.write(chunk)

    return path


def new_output_path(ext: str) -> str:
    return os.path.join(WORK_DIR, f"{uuid.uuid4().hex}.{ext}")


def _safe_run(fn, *args, **kwargs):
    """Wrap pipeline calls so internal errors return a clean 500 instead of
    an unhandled traceback leaking to the client."""
    try:
        return fn(*args, **kwargs)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Processing failed: {e}")


# ---------------------------------------------------------------------
# AUTH
# ---------------------------------------------------------------------
@app.post("/api/auth/login")
def login(form_data: OAuth2PasswordRequestForm = Depends()):
    if not authenticate_admin(form_data.username, form_data.password):
        raise HTTPException(status_code=401, detail="Incorrect username or password")
    token = create_access_token(
        data={"sub": form_data.username},
        expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES),
    )
    return {"access_token": token, "token_type": "bearer"}


@app.get("/api/auth/me")
def read_me(current_admin: str = Depends(get_current_admin)):
    return {"username": current_admin}


# ---------------------------------------------------------------------
# FACE SWAP
# ---------------------------------------------------------------------
@app.post("/api/face-swap")
def api_face_swap(
    source: UploadFile = File(...),
    target: UploadFile = File(...),
    current_admin: str = Depends(get_current_admin),
):
    allowed = ALLOWED_IMAGE_EXT | ALLOWED_VIDEO_EXT
    source_path = save_upload(source, allowed, "source")
    target_path = save_upload(target, allowed, "target")
    ext = os.path.splitext(target.filename)[1].lstrip(".") or "mp4"
    output_path = new_output_path(ext)

    return _safe_run(face_pipeline.face_swap, source_path, target_path, output_path)


# ---------------------------------------------------------------------
# FACE ENHANCER
# ---------------------------------------------------------------------
@app.post("/api/face-enhance")
def api_face_enhance(
    target: UploadFile = File(...),
    current_admin: str = Depends(get_current_admin),
):
    allowed = ALLOWED_IMAGE_EXT | ALLOWED_VIDEO_EXT
    target_path = save_upload(target, allowed, "target")
    ext = os.path.splitext(target.filename)[1].lstrip(".") or "mp4"
    output_path = new_output_path(ext)
    return _safe_run(face_pipeline.face_enhance, target_path, output_path)


# ---------------------------------------------------------------------
# AGE MODIFIER
# ---------------------------------------------------------------------
@app.post("/api/age-modify")
def api_age_modify(
    target: UploadFile = File(...),
    direction: int = Form(0),
    current_admin: str = Depends(get_current_admin),
):
    target_path = save_upload(target, ALLOWED_IMAGE_EXT, "target")
    ext = os.path.splitext(target.filename)[1].lstrip(".") or "jpg"
    output_path = new_output_path(ext)
    return _safe_run(face_pipeline.age_modify, target_path, output_path, direction=direction)


# ---------------------------------------------------------------------
# BACKGROUND REMOVER
# ---------------------------------------------------------------------
@app.post("/api/background-remove")
def api_background_remove(
    target: UploadFile = File(...),
    current_admin: str = Depends(get_current_admin),
):
    target_path = save_upload(target, ALLOWED_IMAGE_EXT, "target")
    ext = os.path.splitext(target.filename)[1].lstrip(".") or "png"
    output_path = new_output_path(ext)
    return _safe_run(face_pipeline.remove_background, target_path, output_path)


# ---------------------------------------------------------------------
# VOICE CLONE + TRANSLATE (e.g. English speech -> Tamil cloned voice)
# ---------------------------------------------------------------------
@app.post("/api/voice-translate-clone")
def api_voice_translate_clone(
    audio: UploadFile = File(...),
    target_lang: str = Form("ta"),
    current_admin: str = Depends(get_current_admin),
):
    audio_path = save_upload(audio, ALLOWED_AUDIO_EXT, "audio")
    return _safe_run(voice_pipeline.full_translate_and_clone, audio_path, target_lang=target_lang)


# ---------------------------------------------------------------------
# VOICE CLONE ONLY (custom text, in any supported language)
# ---------------------------------------------------------------------
@app.post("/api/voice-clone")
def api_voice_clone(
    speaker_sample: UploadFile = File(...),
    text: str = Form(...),
    language: str = Form("ta"),
    current_admin: str = Depends(get_current_admin),
):
    if not text.strip():
        raise HTTPException(status_code=400, detail="text cannot be empty")

    sample_path = save_upload(speaker_sample, ALLOWED_AUDIO_EXT, "speaker_sample")
    output_path = _safe_run(
        voice_pipeline.clone_voice_speak, text, sample_path, language=language
    )
    return {"output_audio_path": output_path}


# ---------------------------------------------------------------------
# LIP SYNC (combine cloned voice/audio with a target video)
# ---------------------------------------------------------------------
@app.post("/api/lip-sync")
def api_lip_sync(
    video: UploadFile = File(...),
    audio: UploadFile = File(...),
    current_admin: str = Depends(get_current_admin),
):
    video_path = save_upload(video, ALLOWED_VIDEO_EXT, "video")
    audio_path = save_upload(audio, ALLOWED_AUDIO_EXT, "audio")
    output_path = new_output_path("mp4")
    return _safe_run(face_pipeline.lip_sync, video_path, audio_path, output_path)


# ---------------------------------------------------------------------
# ADD BACKGROUND MUSIC TO FINAL VIDEO
# ---------------------------------------------------------------------
@app.post("/api/add-bgm")
def api_add_bgm(
    video: UploadFile = File(...),
    music: UploadFile = File(...),
    music_volume: float = Form(0.3),
    current_admin: str = Depends(get_current_admin),
):
    if not (0.0 <= music_volume <= 1.0):
        raise HTTPException(status_code=400, detail="music_volume must be between 0 and 1")

    video_path = save_upload(video, ALLOWED_VIDEO_EXT, "video")
    music_path = save_upload(music, ALLOWED_AUDIO_EXT, "music")
    output_path = new_output_path("mp4")
    result_path = _safe_run(
        video_utils.add_background_music,
        video_path, music_path, output_path, music_volume=music_volume,
    )
    return {"output_path": result_path}


# ---------------------------------------------------------------------
# EXPORT AS GIF (for the gif/sticker maker feature)
# ---------------------------------------------------------------------
@app.post("/api/export-gif")
def api_export_gif(
    video: UploadFile = File(...),
    start: float = Form(0),
    end: float = Form(3),
    current_admin: str = Depends(get_current_admin),
):
    if end <= start:
        raise HTTPException(status_code=400, detail="end must be greater than start")

    video_path = save_upload(video, ALLOWED_VIDEO_EXT, "video")
    output_path = new_output_path("gif")
    result_path = _safe_run(video_utils.export_as_gif, video_path, output_path, start=start, end=end)
    return {"output_path": result_path}


# ---------------------------------------------------------------------
# CLEANUP - simple endpoint to purge old files from WORK_DIR
# (call this periodically e.g. via cron, or hit it manually)
# ---------------------------------------------------------------------
@app.post("/api/admin/cleanup")
def api_cleanup(
    older_than_hours: int = Form(24),
    current_admin: str = Depends(get_current_admin),
):
    cutoff = time.time() - (older_than_hours * 3600)
    removed = []
    for fname in os.listdir(WORK_DIR):
        fpath = os.path.join(WORK_DIR, fname)
        try:
            if os.path.isfile(fpath) and os.path.getmtime(fpath) < cutoff:
                os.remove(fpath)
                removed.append(fname)
        except OSError:
            continue
    return {"removed_count": len(removed), "removed": removed}


@app.get("/")
def health_check():
    return {"status": "AI Studio backend is running"}
