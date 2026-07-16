"""
Voice pipeline:
  1. Transcribe source audio (any language) with Whisper
  2. Translate transcript text to target language
  3. Clone the speaker's voice and generate speech in the target language with XTTS v2

This module loads models lazily (only once) since they are heavy.
"""
import os
import tempfile
import whisper
from deep_translator import GoogleTranslator
from TTS.api import TTS

_whisper_model = None
_tts_model = None


def get_whisper_model():
    global _whisper_model
    if _whisper_model is None:
        # "small" is a good balance of speed/accuracy on a free Colab GPU.
        # Use "base" if you need it faster, "medium"/"large" for more accuracy.
        _whisper_model = whisper.load_model("small")
    return _whisper_model


def get_tts_model():
    global _tts_model
    if _tts_model is None:
        _tts_model = TTS("tts_models/multilingual/multi-dataset/xtts_v2")
    return _tts_model


def transcribe_audio(audio_path: str) -> dict:
    """Returns {'text': ..., 'language': detected_lang_code}"""
    model = get_whisper_model()
    result = model.transcribe(audio_path)
    return {"text": result["text"], "language": result.get("language", "en")}


def translate_text(text: str, target_lang: str = "ta") -> str:
    """target_lang uses ISO codes, e.g. 'ta' for Tamil, 'en' for English, 'hi' for Hindi."""
    translated = GoogleTranslator(source="auto", target=target_lang).translate(text)
    return translated


def clone_voice_speak(text: str, speaker_wav_path: str, language: str = "ta") -> str:
    """
    Generates speech in `language`, using the voice from `speaker_wav_path`.
    Returns the path to the generated wav file.
    """
    tts = get_tts_model()
    out_path = tempfile.mktemp(suffix=".wav")
    tts.tts_to_file(
        text=text,
        speaker_wav=speaker_wav_path,
        language=language,
        file_path=out_path,
    )
    return out_path


def full_translate_and_clone(
    source_audio_path: str,
    target_lang: str = "ta",
) -> dict:
    """
    Full pipeline: takes an audio file (any language), returns translated
    cloned-voice audio in the target language.

    The same source_audio_path is used both as the transcription source
    AND as the voice sample for cloning (since it already contains the
    speaker's voice). If you want a cleaner voice sample, pass a separate
    short, clean recording instead.
    """
    transcript = transcribe_audio(source_audio_path)
    translated_text = translate_text(transcript["text"], target_lang=target_lang)
    output_wav = clone_voice_speak(
        text=translated_text,
        speaker_wav_path=source_audio_path,
        language=target_lang,
    )
    return {
        "original_text": transcript["text"],
        "detected_language": transcript["language"],
        "translated_text": translated_text,
        "output_audio_path": output_wav,
    }
