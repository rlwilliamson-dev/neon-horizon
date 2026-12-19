"""Dev server for testing on a phone: python3 serve.py [port]

The same as `python3 -m http.server`, but every response says Cache-Control: no-store. Plain
http.server sends no cache headers, so Firefox on Android kept running an old copy of index.html
after it changed, while a new address (?debug) loaded the new one.
"""
import http.server
import socket
import sys
import threading
import time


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


def watch(port, addr):
    # the router can hand the Mac a new address while this runs (it did, 2026-12-19), and the
    # phone then gets nothing from the old one, so say so when it changes
    while True:
        time.sleep(10)
        now = lan_address()
        if now != addr:
            addr = now
            print(f"The Mac's address changed: open http://{addr}:{port} on the phone now", flush=True)


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    addr = lan_address()
    print(f"Neon Horizon on http://localhost:{port} and http://{addr}:{port} (add ?debug for the audio readout)", flush=True)
    threading.Thread(target=watch, args=(port, addr), daemon=True).start()
    http.server.ThreadingHTTPServer(("", port), NoCache).serve_forever()
