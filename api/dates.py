from http.server import BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs
import json
import os
import urllib.request
import urllib.parse


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        qs = parse_qs(urlparse(self.path).query)
        site = (qs.get("site") or [""])[0].strip()
        url = (qs.get("url") or [""])[0].strip()
        path = os.path.join(os.path.dirname(__file__), "..", "public", "dates.json")
        try:
            try:
                with open(path, "r", encoding="utf-8") as f:
                    data = json.load(f)
            except Exception:
                req0 = urllib.request.Request("https://win98-timemachine.vercel.app/dates.json", headers={"User-Agent": "Win98TimeMachine/1.0"})
                data = json.loads(urllib.request.urlopen(req0, timeout=15).read().decode("utf-8"))
            if site and site in data:
                return self._send(200, {"ok": True, "site": site, **data[site]})
            if url:
                key = url.replace("www.", "").lower()
                for sid, entry in data.items():
                    if entry.get("url", "").replace("www.", "").lower() == key:
                        return self._send(200, {"ok": True, "site": sid, **entry})
            return self._send(200, {"ok": True, "sites": list(data.keys())})
        except Exception:
            pass
        if url:
            try:
                q = ("https://web.archive.org/cdx/search/cdx?url=" + urllib.parse.quote(url) +
                     "&output=json&filter=statuscode:200&collapse=timestamp:8&fl=timestamp&from=1997&to=2005&limit=4000")
                req = urllib.request.Request(q, headers={"User-Agent": "Win98TimeMachine/1.0", "Accept-Encoding": "identity"})
                raw = urllib.request.urlopen(req, timeout=20).read().decode("utf-8")
                rows = json.loads(raw)[1:]
                years = {}
                for r in rows:
                    ts = r[0]
                    if len(ts) < 8:
                        continue
                    years.setdefault(ts[:4], {}).setdefault(ts[4:6], {})[ts[6:8]] = ts
                return self._send(200, {"ok": True, "url": url, "years": years})
            except Exception as e:
                return self._send(502, {"ok": False, "error": str(e)[:80]})
        return self._send(400, {"ok": False, "error": "site 또는 url 파라미터가 필요합니다."})

    def _send(self, code, payload):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        if code == 200:
            self.send_header("Cache-Control", "public, s-maxage=604800, stale-while-revalidate=2592000")
        self.end_headers()
        self.wfile.write(body)
