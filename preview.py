#!/usr/bin/env python3
"""Preview both websites with this local copy of the template. Nothing is published.

Usage: python3 preview.py [site-folder ...]
With no folders, it looks for the two website repositories next to this one."""
import functools, http.server, os, sys, threading

LIVE = b"https://uai-lab.github.io/site-template/"
HERE = os.path.dirname(os.path.abspath(__file__))
FIRST_PORT = 8100


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *args):
        pass

    def do_GET(self):
        path = self.translate_path(self.path)
        if os.path.isdir(path):
            path = os.path.join(path, "index.html")
        if not path.endswith(".html"):
            return super().do_GET()
        try:
            with open(path, "rb") as f:
                page = f.read().replace(LIVE, b"http://localhost:%d/" % FIRST_PORT)
        except OSError:
            return self.send_error(404)
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(page)))
        self.end_headers()
        self.wfile.write(page)


class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 128


def serve(folder, port):
    server = Server(("127.0.0.1", port), functools.partial(Handler, directory=folder))
    threading.Thread(target=server.serve_forever, daemon=True).start()


def is_site(folder):
    page = os.path.join(folder, "index.html")
    return os.path.isfile(page) and LIVE in open(page, "rb").read()


parent = os.path.dirname(HERE)
sites = [os.path.abspath(s) for s in sys.argv[1:]] or [
    os.path.join(parent, d) for d in sorted(os.listdir(parent)) if is_site(os.path.join(parent, d))]
if not sites:
    sys.exit("No websites found next to this folder. Give their folders: python3 preview.py ../site-a ../site-b")
serve(HERE, FIRST_PORT)
for i, site in enumerate(sites, 1):
    serve(site, FIRST_PORT + i)
    print(f"{os.path.basename(site)}: http://localhost:{FIRST_PORT + i}/")
print("Press Control+C to stop.", flush=True)
try:
    threading.Event().wait()
except KeyboardInterrupt:
    pass
