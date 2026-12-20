from http.server import BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs
import http.client
import time
import urllib.request


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        qs = parse_qs(urlparse(self.path).query)
        u = (qs.get("u") or [""])[0].strip()
        if not u.startswith("https://web.archive.org/web/"):
            self.send_response(400)
            self.end_headers()
            return

        req = urllib.request.Request(
            u,
            headers={
                "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
                "Accept-Encoding": "identity",
            },
        )
        for attempt in range(2):
            try:
                try:
                    with urllib.request.urlopen(req, timeout=9) as resp:
                        data = resp.read()
                        ct = (resp.headers.get("Content-Type") or "image/gif").split(";")[0].strip()
                except http.client.IncompleteRead as ir:
                    data = ir.partial or b""
                    ct = "image/gif"
                if not data or b"<html" in data[:120].lower():
                    self.send_response(404)
                    self.end_headers()
                    return
                if not ct.startswith("image/"):
                    low = u.lower()
                    if ".png" in low:
                        ct = "image/png"
                    elif ".jpg" in low or ".jpeg" in low:
                        ct = "image/jpeg"
                    else:
                        ct = "image/gif"
                self.send_response(200)
                self.send_header("Content-Type", ct)
                self.send_header("Cache-Control", "public, s-maxage=604800, stale-while-revalidate=2592000")
                self.send_header("Access-Control-Allow-Origin", "*")
                self.end_headers()
                self.wfile.write(data)
                return
            except Exception as e:
                if attempt == 0 and ("429" in str(e) or "503" in str(e) or "timed out" in str(e).lower()):
                    time.sleep(0.45)
                    continue
                break
        self.send_response(502)
        self.end_headers()
