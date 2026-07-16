"""
Utility functions for the final touches:
  - merge background music into the final video
  - export a short clip as GIF (for the gif-sticker feature)
"""
import tempfile
from moviepy.editor import (
    VideoFileClip,
    AudioFileClip,
    CompositeAudioClip,
    concatenate_audioclips,
)


def add_background_music(
    video_path: str,
    music_path: str,
    output_path: str,
    music_volume: float = 0.3,
    voice_volume: float = 1.0,
) -> str:
    """
    Mixes existing video audio (voice) with a background music track.
    music_volume / voice_volume are 0.0 - 1.0 multipliers.
    """
    video = VideoFileClip(video_path)
    music = AudioFileClip(music_path).volumex(music_volume)

    # Loop music if it's shorter than the video
    if music.duration < video.duration:
        loops_needed = int(video.duration // music.duration) + 1
        music = concatenate_audioclips([music] * loops_needed)
    music = music.subclip(0, video.duration)

    if video.audio is not None:
        voice = video.audio.volumex(voice_volume)
        final_audio = CompositeAudioClip([voice, music])
    else:
        final_audio = music

    final_video = video.set_audio(final_audio)
    final_video.write_videofile(output_path, codec="libx264", audio_codec="aac")
    return output_path


def export_as_gif(video_path: str, output_path: str, start: float = 0, end: float = 3, fps: int = 12) -> str:
    """Exports a short segment of a video as a looping GIF (for stickers/memes)."""
    clip = VideoFileClip(video_path).subclip(start, end)
    clip.write_gif(output_path, fps=fps)
    return output_path
