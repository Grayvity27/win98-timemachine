from http.server import BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs
import http.client
import json
import re
import urllib.request


def clean_url(raw: str) -> str:
    s = (raw or "").strip()
    s = re.sub(r"^https?://", "", s, flags=re.IGNORECASE)
    return s.strip("/")


def format_ts(ts: str) -> str:
    if len(ts) >= 12:
        return f"{ts[0:4]}-{ts[4:6]}-{ts[6:8]} {ts[8:10]}:{ts[10:12]}"
    if len(ts) >= 8:
        return f"{ts[0:4]}-{ts[4:6]}-{ts[6:8]}"
    return ts


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        qs = parse_qs(urlparse(self.path).query)
        raw_url = (qs.get("url") or [""])[0]
        date_str = (qs.get("date") or [""])[0].strip()
        year_str = (qs.get("year") or ["1999"])[0]
        url = clean_url(raw_url)
        if date_str and re.match(r"^\d{4}-\d{2}-\d{2}$", date_str):
            year = int(date_str[:4])
            target_ymd = int(date_str.replace("-", ""))
        else:
            try:
                year = int(year_str)
            except ValueError:
                year = 1999
            target_ymd = int(f"{year}0615")

        if not url:
            return self._send(400, {"ok": False, "error": "인터넷 주소를 입력해 주세요."})

        def query(with_year: bool):
            q = (
                f"https://web.archive.org/cdx/search/cdx?url={urllib.parse.quote(url)}"
                "&output=json&filter=statuscode:200&filter=mimetype:text/html"
                "&collapse=timestamp:6&limit=8"
            )
            if with_year:
                q += f"&from={year}0101&to={year}1231"
            req = urllib.request.Request(
                q,
                headers={
                    "User-Agent": "Win98TimeMachine/1.0",
                    "Accept-Encoding": "identity",
                },
            )
            try:
                with urllib.request.urlopen(req, timeout=12) as resp:
                    raw = resp.read()
            except http.client.IncompleteRead as ir:
                raw = ir.partial or b""
                if not raw:
                    raise
            data = json.loads(raw.decode("utf-8"))
            if not data or len(data) <= 1:
                return []
            return [
                {
                    "ts": r[1],
                    "date": format_ts(r[1]),
                    "original": r[2],
                    "archive_url": f"https://web.archive.org/web/{r[1]}/{r[2]}",
                }
                for r in data[1:]
            ]

        try:
            snaps = query(True)
            fallback = False
            if not snaps:
                fallback = True
                snaps = query(False)
            if snaps and not fallback:
                snaps.sort(key=lambda s: abs(int(s["ts"][:8]) - target_ymd))
            self._send(200, {"ok": True, "url": url, "year": year, "fallback_used": fallback, "snapshots": snaps})
        except Exception as e:
            self._send(502, {"ok": False, "error": f"아카이브 조회 실패: {str(e)[:80]}"})

    def _send(self, code, payload):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        if code == 200:
            self.send_header("Cache-Control", "public, s-maxage=86400, stale-while-revalidate=604800")
        self.end_headers()
        self.wfile.write(body)
