from http.server import BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs, urljoin
import http.client
import json
import re
import urllib.request


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        qs = parse_qs(urlparse(self.path).query)
        ts = (qs.get("ts") or [""])[0].strip()
        orig = (qs.get("url") or [""])[0].strip()
        if not ts or not orig:
            return self._send(400, {"ok": False, "error": "스냅샷 정보가 없습니다."})

        raw_archive = f"https://web.archive.org/web/{ts}id_/{orig}"
        try:
            req = urllib.request.Request(
                raw_archive,
                headers={
                    "User-Agent": "Mozilla/4.0 (compatible; MSIE 5.0; Windows 98)",
                    "Accept-Encoding": "identity",
                },
            )
            try:
                with urllib.request.urlopen(req, timeout=15) as resp:
                    content = resp.read()
                    ct = (resp.headers.get("Content-Type") or "").lower()
            except http.client.IncompleteRead as ir:
                content = ir.partial or b""
                ct = ""
                if not content:
                    raise

            html = None
            if "euc-kr" in ct or "ks_c_5601" in ct or "cp949" in ct:
                html = content.decode("cp949", errors="replace")
            if html is None:
                head = content[:2048].decode("ascii", errors="ignore").lower()
                if "euc-kr" in head or "ks_c_5601" in head or "cp949" in head:
                    html = content.decode("cp949", errors="replace")
            if html is None:
                try:
                    html = content.decode("utf-8")
                except UnicodeDecodeError:
                    html = content.decode("cp949", errors="replace")

            html = re.sub(r"<script\b[^>]*>[\s\S]*?</script>", "", html, flags=re.IGNORECASE)
            html = re.sub(r"<meta[^>]+http-equiv=[\"']?refresh[\"']?[^>]*>", "", html, flags=re.IGNORECASE)

            # Rewrite image/stylesheet src to Wayback im_/ so browser loads all real images directly
            base_orig = orig if orig.startswith("http") else f"http://{orig}"

            def rewrite_attr(m):
                attr = m.group(1)
                q = m.group(2) or '"'
                val = m.group(3) if m.group(2) else m.group(4)
                low = (val or "").lower()
                if not val or low.startswith("data:") or low.startswith("javascript:") or "/web/" in low:
                    return m.group(0)
                abs_u = urljoin(base_orig, val)
                return f'{attr}={q}https://web.archive.org/web/{ts}im_/{abs_u}{q}'

            html = re.sub(r'\b(src|background)\s*=\s*(?:(["\'])(.*?)\2|([^\s>"\']+))', rewrite_attr, html, flags=re.IGNORECASE)

            base_tag = f'<base href="https://web.archive.org/web/{ts}/" target="_blank">'
            if re.search(r"<head\b[^>]*>", html, flags=re.IGNORECASE):
                html = re.sub(r"(<head\b[^>]*>)", r"\1" + base_tag, html, count=1, flags=re.IGNORECASE)
            else:
                html = base_tag + html

            self._send(200, {"ok": True, "html": html, "archive_url": f"https://web.archive.org/web/{ts}/{orig}"})
        except Exception as e:
            self._send(502, {"ok": False, "error": f"불러오기 실패: {str(e)[:80]}"})

    def _send(self, code, payload):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        if code == 200:
            self.send_header("Cache-Control", "public, s-maxage=86400, stale-while-revalidate=604800")
        self.end_headers()
        self.wfile.write(body)
