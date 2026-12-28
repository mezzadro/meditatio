"""Bundle src/*.js into one self-contained page. `--dev` also exposes internals for automated play."""
import glob, os, re, sys, zipfile
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
js = "\n".join(open(f, encoding="utf-8").read() for f in sorted(glob.glob(os.path.join(root, "src", "*.js"))))
shell = open(os.path.join(root, "src", "shell.html"), encoding="utf-8").read()
version = open(os.path.join(root, "VERSION"), encoding="utf-8-sig").read().strip().lstrip("v")  # the only place it is written
if not re.fullmatch(r"\d+\.\d+\.\d+(-[a-z])?", version): sys.exit("VERSION must look like 0.0.3 or 0.0.3-a, found: " + version)
def write(path, extra=""):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    body = "(()=>{'use strict';const VERSION='" + version + "';\n" + js + extra + "\n})();"
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(shell.replace("/*__GAME__*/", body))
write(os.path.join(root, "dist", "web", "index.html"))
write(os.path.join(root, "docs", "index.html"))  # served by GitHub Pages
if "--dev" in sys.argv:
    write(os.path.join(root, "dev", "index.html"), "\nwindow.__ev=s=>eval(s);")
print("ok", os.path.getsize(os.path.join(root, "dist", "web", "index.html")))
