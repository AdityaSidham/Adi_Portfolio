#!/usr/bin/env python3
"""Serve the site the way Netlify does: /fitform opens fitform.html, _redirects redirects, _headers adds its headers.
Run: python3 .build/serve.py [port]"""
import fnmatch, gzip, http.server, pathlib, sys, urllib.parse
ROOT = pathlib.Path(__file__).resolve().parent.parent


def rules():
    redirects, headers, path = {}, [], None
    for line in (ROOT / "_redirects").read_text().splitlines():
        if line.strip() and not line.startswith("#"):
            a, b, code = line.split()
            redirects[urllib.parse.unquote(a)] = (b, int(code.rstrip("!")))
    for line in (ROOT / "_headers").read_text().splitlines():
        if not line.strip() or line.startswith("#"):
            continue
        if line[0] == "/":
            path = line.strip()
        else:
            headers.append((path, *line.strip().split(": ", 1)))
    return redirects, headers


class Site(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a):
        super().__init__(*a, directory=str(ROOT))

    def path_only(self):
        return urllib.parse.unquote(self.path.split("?")[0])

    def translate_path(self, path):
        f = super().translate_path(path)
        return f + ".html" if not pathlib.Path(f).exists() and pathlib.Path(f + ".html").exists() else f

    def do_GET(self):
        to = rules()[0].get(self.path_only())
        if to and not pathlib.Path(self.translate_path(self.path)).exists():
            self.send_response(to[1]); self.send_header("Location", to[0]); self.send_header("Content-Length", "0"); self.end_headers()
            return
        f = pathlib.Path(self.translate_path(self.path))
        f = f / "index.html" if f.is_dir() else f
        if f.suffix in (".html", ".css", ".js", ".json", ".svg", ".wasm") and f.exists() and "gzip" in self.headers.get("Accept-Encoding", ""):
            body = gzip.compress(f.read_bytes(), 6)  # Netlify compresses text too, so sizes and load times here are comparable
            self.send_response(200); self.send_header("Content-Type", self.guess_type(str(f))); self.send_header("Content-Encoding", "gzip"); self.send_header("Content-Length", str(len(body))); self.end_headers(); self.wfile.write(body)
        else:
            super().do_GET()

    def do_HEAD(self):
        self.do_GET()

    def send_error(self, code, *a, **k):
        if code != 404:
            return super().send_error(code, *a, **k)
        body = (ROOT / "404.html").read_bytes()
        self.send_response(404); self.send_header("Content-Type", "text/html; charset=utf-8"); self.send_header("Content-Length", str(len(body))); self.end_headers(); self.wfile.write(body)

    def end_headers(self):
        for path, name, value in rules()[1]:
            if fnmatch.fnmatchcase(self.path_only(), path):
                self.send_header(name, value)
        super().end_headers()

    def log_message(self, *a):
        pass


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    print("http://localhost:%d" % port, flush=True)
    http.server.ThreadingHTTPServer(("127.0.0.1", port), Site).serve_forever()
