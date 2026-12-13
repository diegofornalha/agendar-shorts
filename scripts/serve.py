"""Servidor temporário para o upload no YouTube Studio.

Uso: python3 serve.py <pasta-dos-videos> <posts.json>
  GET /vN.mp4     -> o único .mp4 de <pasta>/vN (cabeçalho X-Filename com o nome real)
  GET /posts.json -> o arquivo de posts
CORS liberado só para https://studio.youtube.com. Escuta em 127.0.0.1:8766.
Desligar ao final: pkill -f "agendar-shorts/scripts/serve.py"
"""
import glob, os, re, sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ROOT, POSTS = sys.argv[1], sys.argv[2]


class H(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def _cors(self):
        self.send_header("Access-Control-Allow-Origin", "https://studio.youtube.com")
        self.send_header("Access-Control-Allow-Private-Network", "true")
        self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
        self.send_header("Access-Control-Expose-Headers", "X-Filename")

    def do_OPTIONS(self):
        self.send_response(204); self._cors(); self.end_headers()

    def do_GET(self):
        if self.path == "/posts.json":
            data = open(POSTS, "rb").read()
            self.send_response(200); self._cors()
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(data))); self.end_headers()
            self.wfile.write(data); return
        m = re.fullmatch(r"/(v\d{1,3})\.mp4", self.path)
        files = glob.glob(os.path.join(ROOT, m.group(1), "*.mp4")) if m else []
        if len(files) != 1:
            self.send_response(404); self._cors(); self.end_headers(); return
        f = files[0]
        self.send_response(200); self._cors()
        self.send_header("Content-Type", "video/mp4")
        self.send_header("Content-Length", str(os.path.getsize(f)))
        self.send_header("X-Filename", os.path.basename(f))
        self.end_headers()
        with open(f, "rb") as fh:
            while chunk := fh.read(1 << 20):
                self.wfile.write(chunk)


ThreadingHTTPServer(("127.0.0.1", 8766), H).serve_forever()
