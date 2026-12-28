#!/usr/bin/env python3
"""Assemble abandoned-motel-caretaker.html from src/ (manifest order).
Deterministic, no timestamps. Usage: python3 tools/build.py [--check]
--check: exit 1 if built html differs from committed html (CI/PR gate)."""
import hashlib, json, os, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
parts = json.load(open(os.path.join(root, "src/manifest.json")))
data = b"".join(open(os.path.join(root, p), "rb").read() for p in parts)
out = os.path.join(root, "abandoned-motel-caretaker.html")
print("built", len(data), "bytes sha256", hashlib.sha256(data).hexdigest())
if "--check" in sys.argv:
    cur = open(out, "rb").read() if os.path.exists(out) else b""
    if cur != data:
        print("STALE: run python3 tools/build.py and commit the html"); sys.exit(1)
    print("check OK: html matches src/")
else:
    open(out, "wb").write(data)
