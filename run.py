import subprocess
import sys
import os

def main():
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    host = os.getenv("HOST", "127.0.0.1")
    port = os.getenv("PORT", "8000")
    reload = os.getenv("ENV", "development") == "development"

    cmd = [
        sys.executable, "-m", "uvicorn",
        "backend.main:app",
        "--host", host,
        "--port", port,
        "--log-level", "info"
    ]

    if reload:
        cmd.append("--reload")

    subprocess.run(cmd)

if __name__ == "__main__":
    main()
