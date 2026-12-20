from http.server import BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs
import json


class handler(BaseHTTPRequestHandler):
    """싸이마을 만남 게시판 데이터 계층 스텁.

    현재 정적 배포에서는 프런트엔드의 LocalAdapter(localStorage)가 동작한다.
    나중에 무료 DB(예: Vercel KV / Upstash / Supabase)를 붙일 때 이 엔드포인트만
    교체하면 프런트 어댑터의 인터페이스는 그대로 유지된다.
    """

    def do_GET(self):
        self._send(200, {
            "ok": True,
            "storage": "local-dev",
            "notice": "정적 데모에서는 브라우저 localStorage 어댑터를 사용합니다. 서버 DB 연결 시 이 엔드포인트가 프로필 목록을 반환합니다.",
            "profiles": []
        })

    def do_POST(self):
        length = int(self.headers.get("Content-Length") or 0)
        try:
            if length:
                self.rfile.read(min(length, 100000))
        except Exception:
            pass
        self._send(501, {
            "ok": False,
            "error": "데모 모드입니다. 프로필은 이 브라우저의 localStorage에만 저장됩니다.",
            "storage": "local"
        })

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def _send(self, code, payload):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(body)
