"""Dev server for testing on a phone: python3 serve.py [port]

The same as `python3 -m http.server`, but every response says Cache-Control: no-store. Plain
http.server sends no cache headers, so Firefox on Android kept running an old copy of index.html
after it changed, while a new address (?debug) loaded the new one.
"""
import http.server
import socket
import sys


class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


def lan_address():
    # the address the phone should open; connecting a UDP socket sends nothing
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("10.255.255.255", 1))
        return s.getsockname()[0]
    except OSError:
        return "localhost"
    finally:
        s.close()


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    print(f"Neon Horizon on http://localhost:{port} and http://{lan_address()}:{port} (add ?debug for the audio readout)", flush=True)
    http.server.ThreadingHTTPServer(("", port), NoCache).serve_forever()
