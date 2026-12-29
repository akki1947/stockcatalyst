import os
import sys
import subprocess
import py_compile

ROOT_DIR = "."


def check_python_files():
    py_files = []
    for root, _, files in os.walk(ROOT_DIR):
        if ".git" in root or "node_modules" in root or "__pycache__" in root:
            continue
        for f in files:
            if f.endswith(".py"):
                py_files.append(os.path.join(root, f))

    for path in py_files:
        py_compile.compile(path, doraise=True)
    print(f"[OK] python -m py_compile passed on {len(py_files)} files.")


def check_js_and_ascii_bytes():
    web_files = []
    for root, _, files in os.walk(ROOT_DIR):
        if ".git" in root or "node_modules" in root:
            continue
        for f in files:
            if f.endswith(".html") or f.endswith(".js"):
                web_files.append(os.path.join(root, f))

    for path in web_files:
        with open(path, "rb") as f:
            raw = f.read()

        if raw.startswith(b"\xef\xbb\xbf"):
            raise ValueError(f"[FAIL] UTF-8 BOM detected in {path}")

        non_ascii = [b for b in raw if b > 127]
        if non_ascii:
            raise ValueError(f"[FAIL] {len(non_ascii)} non-ASCII bytes (>127) found in {path}")

        if path.endswith(".html"):
            line_count = len(raw.splitlines())
            if line_count >= 20:
                raise ValueError(f"[FAIL] {path} has {line_count} lines (must be < 20 lines).")

        if path.endswith(".js"):
            subprocess.run(["node", "--check", path], check=True)

    print(f"[OK] node --check, line-count (<20), BOM, and 0 non-ASCII byte checks passed on {len(web_files)} files.")


if __name__ == "__main__":
    try:
        check_python_files()
        check_js_and_ascii_bytes()
        print("[HYGIENE GATE PASSED] Ready for git commit & push.")
    except Exception as e:
        print(str(e))
        sys.exit(1)