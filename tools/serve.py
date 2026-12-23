# Serves the game on this computer.  Run:  python3 tools/serve.py   then open http://localhost:8477
import http.server, functools, os, json, hashlib, urllib.parse
class Fresh(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        if not self.path.startswith("/audio/"):
            self.send_header("Cache-Control", "no-store")
        super().end_headers()
    def log_message(self, *a): pass
    def do_POST(self):
        # A recording from the booth: saved into audio/<lang>/ and entered in the list of spoken files.
        if self.path != "/voice": return self.send_error(404)
        lang, line = self.headers.get("X-Lang"), urllib.parse.unquote(self.headers.get("X-Line", ""))
        if lang not in ("en", "fr") or not line: return self.send_error(400)
        name = "rec-" + hashlib.sha1(line.encode()).hexdigest()[:12] + ".webm"
        data = self.rfile.read(int(self.headers.get("Content-Length", 0)))
        with open(os.path.join(root, "audio", lang, name), "wb") as f: f.write(data)
        path = os.path.join(root, "audio", "manifest.json")
        with open(path) as f: m = json.load(f)
        m[lang][line] = name
        with open(path, "w") as f: json.dump(m, f, ensure_ascii=False)
        self.send_response(200); self.end_headers(); self.wfile.write(name.encode())
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
http.server.ThreadingHTTPServer(("127.0.0.1", 8477), functools.partial(Fresh, directory=root)).serve_forever()
