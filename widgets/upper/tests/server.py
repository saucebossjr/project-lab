# Tiny local server for the tests: serves the app folder and receives the result from the test page.
import http.server, sys, os
RESULT = sys.argv[2]
class H(http.server.SimpleHTTPRequestHandler):
    def do_POST(self):
        n = int(self.headers.get("Content-Length", 0))
        open(RESULT, "wb").write(self.rfile.read(n)); self.send_response(204); self.end_headers()
    def log_message(self, *a): pass
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
http.server.ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1])), H).serve_forever()
