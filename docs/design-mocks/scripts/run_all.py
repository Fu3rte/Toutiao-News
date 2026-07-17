#!/usr/bin/env python3
"""Run all page renders."""
import subprocess, os

BASE = os.path.dirname(os.path.abspath(__file__))
PROJECT = os.path.dirname(BASE)

for name in ["login", "saved", "detail", "search"]:
    out = os.path.join(PROJECT, f"{name}.png")
    script = os.path.join(BASE, f"{name}.py")
    r = subprocess.run(
        ["python3", script, out],
        cwd=PROJECT,
        capture_output=True,
        text=True,
    )
    status = "OK" if r.returncode == 0 else f"FAIL({r.returncode})"
    print(f"{name:12} {status} -> {out}")
    if r.returncode != 0:
        print("  STDERR:", r.stderr[:300])
