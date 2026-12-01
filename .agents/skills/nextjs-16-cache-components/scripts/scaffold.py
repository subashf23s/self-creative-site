#!/usr/bin/env python3
"""Copy the starter project into a new directory.

Usage: python3 scaffold.py <target-dir> --name "My App" [--force]

Replaces {{APP_NAME}} placeholders, generates a random SESSION_SECRET into .env.local, and copies
the convention checker into <target>/scripts/ so `npm run check` works.
"""
import argparse
import re
import secrets
import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
STARTER = HERE.parent / "assets" / "starter"
TEXT_EXT = {".ts", ".tsx", ".js", ".mjs", ".json", ".css", ".md", ".example", ".gitignore"}


def slug(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-") or "app"


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("target")
    ap.add_argument("--name", required=True, help="Human app name, used in titles and package.json")
    ap.add_argument("--force", action="store_true", help="allow a non-empty target directory")
    a = ap.parse_args()

    target = Path(a.target).resolve()
    if target.exists() and any(target.iterdir()) and not a.force:
        print(f"{target} is not empty (use --force to overwrite)", file=sys.stderr)
        return 1
    shutil.copytree(STARTER, target, dirs_exist_ok=True)
    # Brackets are not allowed in packaged skill paths, so the starter stores `_slug_` and we rename it.
    src = target / "app" / "blog" / "_slug_"
    if src.exists():
        dst = target / "app" / "blog" / "[slug]"
        if dst.exists():
            shutil.rmtree(dst)
        src.rename(dst)

    subs = {"{{APP_NAME}}": a.name, "{{APP_SLUG}}": slug(a.name)}
    for p in target.rglob("*"):
        if p.is_file() and (p.suffix in TEXT_EXT or p.name in {".gitignore", ".env.example"}):
            t = p.read_text()
            for k, v in subs.items():
                t = t.replace(k, v)
            p.write_text(t)

    left = [str(p.relative_to(target)) for p in target.rglob("*")
            if p.is_file() and p.suffix in TEXT_EXT and any(k in p.read_text() for k in subs)]
    if left:
        print("Unreplaced placeholders in: " + ", ".join(left), file=sys.stderr)
        return 1

    (target / "scripts").mkdir(exist_ok=True)
    shutil.copy(HERE / "check_nextjs.py", target / "scripts" / "check_nextjs.py")

    env = target / ".env.local"
    if not env.exists():
        base = (target / ".env.example").read_text()
        base = re.sub(r"(?m)^SESSION_SECRET=.*$", f"SESSION_SECRET={secrets.token_urlsafe(48)}", base)
        env.write_text(base)

    print(f"Created {target}\nNext: cd {target} && npm install && npm run typecheck && npm run build")
    print("Then implement authenticate()/findUserById() in lib/users.ts and point API_BASE_URL at your backend.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
