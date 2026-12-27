# Serves the stamped site to the tests: python3 tests/server.py 4173  (0 picks a free port, and another folder can come after it)
# Python's own server lets only 5 connections wait, so a page with more files than that can stall for seconds.
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

folder = sys.argv[2] if len(sys.argv) > 2 else "site"
ThreadingHTTPServer.request_queue_size = 128
server = ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1])), partial(SimpleHTTPRequestHandler, directory=folder))
print("port", server.server_port, flush=True)
server.serve_forever()
