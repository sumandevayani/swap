"""
Wraps FaceFusion (installed separately, see colab/setup_colab.py) as
subprocess calls so the FastAPI backend can trigger:
  - face swap
  - face enhancer
  - age modifier
  - background remover
  - lip sync

FaceFusion must be cloned into FACEFUSION_DIR (see setup script) and its
python environment must have all dependencies installed (torch, onnxruntime, etc).
"""
import os
import subprocess
import tempfile

FACEFUSION_DIR = os.environ.get("FACEFUSION_DIR", "/content/facefusion")
PYTHON_BIN = os.environ.get("PYTHON_BIN", "python3")


def _run_facefusion(args: list[str]) -> subprocess.CompletedProcess:
    cmd = [PYTHON_BIN, "facefusion.py", "headless-run"] + args
    return subprocess.run(
        cmd,
        cwd=FACEFUSION_DIR,
        capture_output=True,
        text=True,
        timeout=1800,
    )


def face_swap(source_image_path: str, target_path: str, output_path: str) -> dict:
    args = [
        "-s", source_image_path,
        "-t", target_path,
        "-o", output_path,
        "--processors", "face_swapper",
        "--face-swapper-model", "hyperswap_1a_256",
        "--execution-providers", "cuda",
    ]
    result = _run_facefusion(args)
    return {"success": result.returncode == 0, "log": result.stdout + result.stderr, "output_path": output_path}


def face_enhance(target_path: str, output_path: str) -> dict:
    args = [
        "-t", target_path,
        "-o", output_path,
        "--processors", "face_enhancer",
        "--face-enhancer-model", "gfpgan_1.4",
        "--execution-providers", "cuda",
    ]
    result = _run_facefusion(args)
    return {"success": result.returncode == 0, "log": result.stdout + result.stderr, "output_path": output_path}


def age_modify(target_path: str, output_path: str, direction: int = 0) -> dict:
    """direction: -100 (younger) to 100 (older)"""
    args = [
        "-t", target_path,
        "-o", output_path,
        "--processors", "age_modifier",
        "--age-modifier-direction", str(direction),
        "--execution-providers", "cuda",
    ]
    result = _run_facefusion(args)
    return {"success": result.returncode == 0, "log": result.stdout + result.stderr, "output_path": output_path}


def remove_background(target_path: str, output_path: str) -> dict:
    args = [
        "-t", target_path,
        "-o", output_path,
        "--processors", "background_remover",
        "--background-remover-model", "isnet_general",
        "--execution-providers", "cuda",
    ]
    result = _run_facefusion(args)
    return {"success": result.returncode == 0, "log": result.stdout + result.stderr, "output_path": output_path}


def lip_sync(target_video_path: str, audio_path: str, output_path: str) -> dict:
    args = [
        "-s", audio_path,
        "-t", target_video_path,
        "-o", output_path,
        "--processors", "lip_syncer",
        "--lip-syncer-model", "wav2lip_gan_96",
        "--execution-providers", "cuda",
    ]
    result = _run_facefusion(args)
    return {"success": result.returncode == 0, "log": result.stdout + result.stderr, "output_path": output_path}
