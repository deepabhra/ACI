"""Run with python server.py and open http://localhost:8000."""

import re
import sqlite3
from contextlib import closing
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit


ROOT = Path(__file__).resolve().parent
ASSETS = {
    "/favicon.ico": ("favicon.ico", "image/x-icon"),
    "/": ("index.html", "text/html; charset=utf-8"),
    "/index.html": ("index.html", "text/html; charset=utf-8"),
    "/style.css": ("style.css", "text/css"),
    "/script.js": ("script.js", "text/javascript"),
}

for photo in ("studio", "pottery", "gallery", "mural"):
    path = f"images/{photo}.jpg"
    ASSETS[f"/{path}"] = (path, "image/jpeg")


class Website(BaseHTTPRequestHandler):
    def do_GET(self):
        asset = ASSETS.get(urlsplit(self.path).path)
        if asset is None:
            self.send_error(404)
            return

        filename, content_type = asset
        content = (ROOT / filename).read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(content)))
        self.end_headers()
        self.wfile.write(content)

    def do_POST(self):
        if self.path != "/contact":
            self.send_error(404)
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 70000:
                raise ValueError

            fields = parse_qs(self.rfile.read(length).decode(), max_num_fields=3)
            name = fields["name"][0].strip()
            email = fields["email"][0].strip()
            message = fields["message"][0].strip()
            if not (0 < len(name) <= 120 and 0 < len(message) <= 5000):
                raise ValueError
            if len(email) > 254 or not re.fullmatch(r"[^@\s]+@[^@\s]+", email):
                raise ValueError
        except (ValueError, KeyError):
            self.send_error(400, "Please check your name, email, and message.")
            return

        try:
            with closing(sqlite3.connect(ROOT / "messages.sqlite3")) as database:
                database.execute(
                    "CREATE TABLE IF NOT EXISTS inquiries "
                    "(received TEXT DEFAULT CURRENT_TIMESTAMP, name TEXT, email TEXT, message TEXT)"
                )
                database.execute(
                    "INSERT INTO inquiries (name, email, message) VALUES (?, ?, ?)",
                    (name, email, message),
                )
                database.commit()
        except sqlite3.Error:
            self.send_error(503, "Please try again.")
            return

        self.send_response(200)
        self.send_header("Content-Type", "text/plain")
        self.end_headers()
        self.wfile.write(b"Your message has been received.")


if __name__ == "__main__":
    print("Open http://localhost:8000 to visit ACI.")
    ThreadingHTTPServer(("localhost", 8000), Website).serve_forever()
