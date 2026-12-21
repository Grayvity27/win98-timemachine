from http.server import BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs
import concurrent.futures
import json
import re
import time
import urllib.request


UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/120.0 Safari/537.36"
)

# Dynamic stations resolve a fresh (expiring) HLS URL from the broadcaster's
# public live API every time the cache expires.
DYNAMIC = [
    {"id": "kbs1", "name": "KBS 1라디오", "freq": "97.3 MHz", "group": "KBS",
     "desc": "뉴스·시사·음악 — KBS 1라디오 (전국 97.3㎒)", "kind": "kbs", "arg": "21"},
    {"id": "kbs2", "name": "KBS 2라디오 해피FM", "freq": "106.1 MHz", "group": "KBS",
     "desc": "음악·오락 — KBS 해피FM (수도권 106.1㎒)", "kind": "kbs", "arg": "22"},
    {"id": "kbs1fm", "name": "KBS 클래식FM", "freq": "93.1 MHz", "group": "KBS",
     "desc": "클래식·문화 — KBS 클래식FM (수도권 93.1㎒)", "kind": "kbs", "arg": "24"},
    {"id": "kbs2fm", "name": "KBS 쿨FM", "freq": "89.1 MHz", "group": "KBS",
     "desc": "대중음악 — KBS 쿨FM (수도권 89.1㎒)", "kind": "kbs", "arg": "25"},
    {"id": "mbcsfm", "name": "MBC 표준FM", "freq": "95.9 MHz", "group": "MBC",
     "desc": "뉴스·시사·교양 — MBC 표준FM (서울 95.9㎒)", "kind": "mbc", "arg": "sfm"},
    {"id": "mbcmfm", "name": "MBC FM4U", "freq": "91.9 MHz", "group": "MBC",
     "desc": "음악 — MBC FM4U (서울 91.9㎒)", "kind": "mbc", "arg": "mfm"},
    {"id": "sbslove", "name": "SBS 러브FM", "freq": "103.5 MHz", "group": "SBS",
     "desc": "뉴스·시사·음악 — SBS 러브FM (수도권 103.5㎒)", "kind": "sbs", "arg": "lovepc/lovefm"},
    {"id": "sbspower", "name": "SBS 파워FM", "freq": "107.7 MHz", "group": "SBS",
     "desc": "대중음악 — SBS 파워FM (수도권 107.7㎒)", "kind": "sbs", "arg": "powerpc/powerfm"},
]

# Reliable public HLS radio streams (no expiring token).
STATIC = [
    {"id": "ebs", "name": "EBS FM", "freq": "104.5 MHz", "group": "EBS",
     "desc": "교육·문화 — EBS FM (수도권 104.5㎒)",
     "url": "https://ebsonair.ebs.co.kr/fmradiofamilypc/familypc1m/playlist.m3u8"},
    {"id": "ytn", "name": "YTN 라디오", "freq": "94.5 MHz", "group": "YTN",
     "desc": "24시간 뉴스·시사 — YTN 라디오 (수도권 94.5㎒)",
     "url": "https://radiolive.ytn.co.kr/radio/_definst_/20211118_fmlive/playlist.m3u8"},
    {"id": "gugak", "name": "국악방송", "freq": "99.1 MHz", "group": "국악방송",
     "desc": "우리 소리·국악 — 국악FM (서울 99.1㎒)",
     "url": "https://mgugaklive.nowcdn.co.kr/gugakradio/gugakradio.stream/playlist.m3u8"},
    {"id": "tbs", "name": "TBS FM", "freq": "95.1 MHz", "group": "TBS",
     "desc": "교통·뉴스·음악 — TBS 교통방송 FM (서울 95.1㎒)",
     "url": "https://cdnfm.tbs.seoul.kr/tbs/_definst_/tbs_fm_web_360.smil/playlist.m3u8"},
    {"id": "tbsefm", "name": "TBS eFM", "freq": "101.3 MHz", "group": "TBS",
     "desc": "영어 방송 — TBS eFM (서울 101.3㎒)",
     "url": "https://cdnefm.tbs.seoul.kr/tbs/_definst_/tbs_efm_web_360.smil/playlist.m3u8"},
]

# Warm-lambda cache: station_id -> {"url": str, "at": epoch_seconds}
_CACHE = {}
_TTL = 25.0  # seconds; keeps expiring broadcaster tokens fresh


def _http_get(url, timeout=5.5):
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": UA,
            "Accept": "*/*",
            "Referer": "https://win98-timemachine.vercel.app/",
        },
    )
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read().decode("utf-8", "ignore").strip()


def _first_url(text):
    if not text:
        return ""
    t = text.strip().strip('"').strip("'")
    m = re.search(r"https?://[^\s\"'<>]+", t)
    if m:
        return m.group(0).rstrip(",;")
    return t if t.startswith("http") else ""


def _resolve(st):
    kind = st["kind"]
    arg = st["arg"]
    if kind == "kbs":
        txt = _http_get("https://cfpwwwapi.kbs.co.kr/api/v1/landing/live/channel_code/" + arg)
        data = json.loads(txt)
        items = data.get("channel_item") or []
        if items:
            u = (items[0].get("service_url") or "").strip()
            if u.startswith("http"):
                return u
        return ""
    if kind == "mbc":
        txt = _http_get("https://sminiplay.imbc.com/aacplay.ashx?agent=webapp&channel=" + arg)
        return _first_url(txt)
    if kind == "sbs":
        txt = _http_get(
            "https://apis.sbs.co.kr/play-api/1.0/livestream/" + arg + "?protocol=hls&ssl=Y"
        )
        return _first_url(txt)
    return ""


def _station_payload(st, url, fresh):
    return {
        "id": st["id"],
        "name": st["name"],
        "freq": st["freq"],
        "group": st["group"],
        "desc": st["desc"],
        "url": url,
        "fresh": bool(fresh),
        "type": "hls",
    }


def build_stations(only_id=None, force=False):
    """Resolve station list. Dynamic URLs are refreshed when older than _TTL."""
    now = time.time()
    wanted_dyn = [s for s in DYNAMIC if not only_id or s["id"] == only_id]
    wanted_static = [s for s in STATIC if not only_id or s["id"] == only_id]

    to_fetch = []
    results = {}
    for st in wanted_dyn:
        cached = _CACHE.get(st["id"])
        if cached and not force and (now - cached.get("at", 0)) < _TTL and cached.get("url"):
            results[st["id"]] = (cached["url"], True)
        else:
            to_fetch.append(st)

    if to_fetch:
        with concurrent.futures.ThreadPoolExecutor(max_workers=min(8, len(to_fetch))) as ex:
            futs = {ex.submit(_resolve, st): st for st in to_fetch}
            for fut in concurrent.futures.as_completed(futs):
                st = futs[fut]
                url = ""
                try:
                    url = fut.result() or ""
                except Exception:
                    url = ""
                if url:
                    _CACHE[st["id"]] = {"url": url, "at": now}
                    results[st["id"]] = (url, True)
                else:
                    cached = _CACHE.get(st["id"])
                    if cached and cached.get("url"):
                        results[st["id"]] = (cached["url"], False)
                    else:
                        results[st["id"]] = ("", False)

    stations = []
    for st in DYNAMIC:
        if only_id and st["id"] != only_id:
            continue
        url, fresh = results.get(st["id"], ("", False))
        item = _station_payload(st, url, fresh)
        item["ok"] = bool(url)
        stations.append(item)
    for st in wanted_static:
        item = _station_payload(st, st["url"], True)
        item["ok"] = True
        stations.append(item)
    return stations


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        qs = parse_qs(urlparse(self.path).query)
        only_id = (qs.get("id") or [""])[0].strip() or None
        try:
            stations = build_stations(only_id=only_id, force=bool(only_id))
            if only_id:
                if not stations:
                    return self._send(404, {"ok": False, "error": "없는 방송국입니다."}, no_store=True)
                st = stations[0]
                return self._send(200, {"ok": st.get("ok", bool(st.get("url"))), "station": st}, no_store=True)
            ok_count = sum(1 for s in stations if s.get("url"))
            return self._send(
                200,
                {
                    "ok": ok_count > 0,
                    "updated": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
                    "count": len(stations),
                    "stations": stations,
                },
            )
        except Exception as e:
            return self._send(502, {"ok": False, "error": str(e)[:120]}, no_store=True)

    def _send(self, code, payload, no_store=False):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        if no_store or code != 200:
            self.send_header("Cache-Control", "no-store")
        else:
            self.send_header("Cache-Control", "public, s-maxage=20, stale-while-revalidate=120")
        self.end_headers()
        self.wfile.write(body)
