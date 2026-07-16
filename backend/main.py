"""
Main FastAPI backend.

Run this INSIDE Google Colab (see colab/setup_colab.py for the full setup
script) and expose it publicly with ngrok. On your own PC you can also run
it directly with: uvicorn main:app --host 0.0.0.0 --port 8000
"""
import os
import shutil
import tempfile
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

# Allow your frontend (Vercel/Netlify) domain to call this API.
# Replace "*" with your actual frontend URL once deployed, for better security.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

WORK_DIR = os.environ.get("WORK_DIR", "/content/ai_studio_files")
os.makedirs(WORK_DIR, exist_ok=True)
app.mount("/files", StaticFiles(directory=WORK_DIR), name="files")


def save_upload(upload: UploadFile) -> str:
    ext = os.path.splitext(upload.filename)[1]
    path = os.path.join(WORK_DIR, f"{uuid.uuid4().hex}{ext}")
    with open(path, "wb") as f:
        shutil.copyfileobj(upload.file, f)
    return path


def new_output_path(ext: str) -> str:
    return os.path.join(WORK_DIR, f"{uuid.uuid4().hex}.{ext}")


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
    source_path = save_upload(source)
    target_path = save_upload(target)
    ext = os.path.splitext(target.filename)[1].lstrip(".") or "mp4"
    output_path = new_output_path(ext)

    result = face_pipeline.face_swap(source_path, target_path, output_path)
    return result


# ---------------------------------------------------------------------
# FACE ENHANCER
# ---------------------------------------------------------------------
@app.post("/api/face-enhance")
def api_face_enhance(
    target: UploadFile = File(...),
    current_admin: str = Depends(get_current_admin),
):
    target_path = save_upload(target)
    ext = os.path.splitext(target.filename)[1].lstrip(".") or "mp4"
    output_path = new_output_path(ext)
    return face_pipeline.face_enhance(target_path, output_path)


# ---------------------------------------------------------------------
# AGE MODIFIER
# ---------------------------------------------------------------------
@app.post("/api/age-modify")
def api_age_modify(
    target: UploadFile = File(...),
    direction: int = Form(0),
    current_admin: str = Depends(get_current_admin),
):
    target_path = save_upload(target)
    ext = os.path.splitext(target.filename)[1].lstrip(".") or "jpg"
    output_path = new_output_path(ext)
    return face_pipeline.age_modify(target_path, output_path, direction=direction)


# ---------------------------------------------------------------------
# BACKGROUND REMOVER
# ---------------------------------------------------------------------
@app.post("/api/background-remove")
def api_background_remove(
    target: UploadFile = File(...),
    current_admin: str = Depends(get_current_admin),
):
    target_path = save_upload(target)
    ext = os.path.splitext(target.filename)[1].lstrip(".") or "png"
    output_path = new_output_path(ext)
    return face_pipeline.remove_background(target_path, output_path)


# ---------------------------------------------------------------------
# VOICE CLONE + TRANSLATE (e.g. English speech -> Tamil cloned voice)
# ---------------------------------------------------------------------
@app.post("/api/voice-translate-clone")
def api_voice_translate_clone(
    audio: UploadFile = File(...),
    target_lang: str = Form("ta"),
    current_admin: str = Depends(get_current_admin),
):
    audio_path = save_upload(audio)
    result = voice_pipeline.full_translate_and_clone(audio_path, target_lang=target_lang)
    return result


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
    sample_path = save_upload(speaker_sample)
    output_path = voice_pipeline.clone_voice_speak(text, sample_path, language=language)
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
    video_path = save_upload(video)
    audio_path = save_upload(audio)
    output_path = new_output_path("mp4")
    return face_pipeline.lip_sync(video_path, audio_path, output_path)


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
    video_path = save_upload(video)
    music_path = save_upload(music)
    output_path = new_output_path("mp4")
    result_path = video_utils.add_background_music(video_path, music_path, output_path, music_volume=music_volume)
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
    video_path = save_upload(video)
    output_path = new_output_path("gif")
    result_path = video_utils.export_as_gif(video_path, output_path, start=start, end=end)
    return {"output_path": result_path}


@app.get("/")
def health_check():
    return {"status": "AI Studio backend is running"}
