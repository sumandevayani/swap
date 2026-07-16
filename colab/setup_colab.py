"""
=========================================================================
GOOGLE COLAB SETUP SCRIPT
=========================================================================
Copy each numbered block below into SEPARATE cells of a new Colab notebook
(Runtime > Change runtime type > GPU, select T4).

Run the cells in order, top to bottom, every time you start a new session.
=========================================================================
"""

# ------------------------- CELL 1: Clone your backend code -------------
"""
!git clone https://github.com/<your-username>/<your-repo>.git /content/ai_studio
%cd /content/ai_studio/backend
"""

# ------------------------- CELL 2: Install FaceFusion -------------------
"""
!git clone https://github.com/facefusion/facefusion /content/facefusion
%cd /content/facefusion
!python install.py cuda --skip-conda
"""

# ------------------------- CELL 3: Install backend dependencies --------
"""
%cd /content/ai_studio/backend
!pip install -r requirements.txt
!pip install pyngrok
"""

# ------------------------- CELL 4: Set environment variables ------------
"""
import os
os.environ["FACEFUSION_DIR"] = "/content/facefusion"
os.environ["WORK_DIR"] = "/content/ai_studio_files"
os.environ["APP_SECRET_KEY"] = "REPLACE-WITH-A-LONG-RANDOM-STRING"
os.environ["ADMIN_USERNAME"] = "admin"
# Generate this hash once locally with:
#   from passlib.context import CryptContext
#   CryptContext(schemes=["bcrypt"]).hash("your-real-password")
os.environ["ADMIN_PASSWORD_HASH"] = "PASTE-YOUR-BCRYPT-HASH-HERE"
"""

# ------------------------- CELL 5: Set your ngrok auth token -------------
"""
# Sign up free at https://ngrok.com , copy your authtoken from the dashboard
from pyngrok import ngrok
ngrok.set_auth_token("YOUR_NGROK_AUTHTOKEN_HERE")
"""

# ------------------------- CELL 6: Start the server + tunnel -------------
"""
import subprocess, time
from pyngrok import ngrok

# Start FastAPI in the background
server_process = subprocess.Popen(
    ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"],
    cwd="/content/ai_studio/backend",
)
time.sleep(5)  # give it a moment to boot

public_url = ngrok.connect(8000, "http")
print("Your backend is live at:", public_url)
print("Copy this URL into your frontend's API base URL / environment variable.")
"""

# ------------------------- CELL 7: Keep the session alive -----------------
"""
# Run this cell and leave the tab open. It just waits so Colab
# doesn't think the notebook is idle. Stop the cell manually when you're done
# for the day (Runtime > Interrupt execution).
import time
while True:
    time.sleep(60)
"""
