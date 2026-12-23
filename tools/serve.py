# Serves the game on this computer and to devices on the same Wi-Fi.  Run:  python3 tools/serve.py
import http.server, functools, os, json, hashlib, urllib.parse, socket
class Fresh(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        if not self.path.startswith("/audio/"):
            self.send_header("Cache-Control", "no-store")
        super().end_headers()
    def log_message(self, *a): pass
    def do_POST(self):
        # A recording from the booth: saved into audio/<lang>/ and entered in the list of spoken files.
        if self.path != "/voice": return self.send_error(404)
        if self.client_address[0] != "127.0.0.1": return self.send_error(403)  # recordings only from this computer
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
# Open to the home network so the headset or a tablet on the same Wi-Fi can play.
try:
    probe = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); probe.connect(("192.168.255.255", 1)); home = probe.getsockname()[0]; probe.close()
except OSError:
    home = "this-computer"
print(f"On this computer:        http://localhost:8477")
print(f"On the headset (Wi-Fi):  http://{home}:8477")
http.server.ThreadingHTTPServer(("0.0.0.0", 8477), functools.partial(Fresh, directory=root)).serve_forever()
