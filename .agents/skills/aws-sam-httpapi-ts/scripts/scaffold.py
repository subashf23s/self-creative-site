#!/usr/bin/env python3
"""Create a new SAM backend project from assets/project-template.

Usage: scaffold.py --name my-api --region ap-south-1 [--out ./my-api] [--force]

Copies the template, substitutes {{PROJECT_NAME}} and {{REGION}}, and also drops
check_conventions.py and add_group.py into the project's scripts/ folder so the
project can lint itself and grow without this skill being installed.
"""
from __future__ import annotations

import argparse
import re
import shutil
import sys
from pathlib import Path

SKILL_DIR = Path(__file__).resolve().parent.parent
TEMPLATE = SKILL_DIR / "assets" / "project-template"
TEXT_SUFFIXES = {".yaml", ".yml", ".toml", ".json", ".ts", ".md", ".gitignore", ".nvmrc", ""}


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--name", required=True, help="lower-case project slug, e.g. learnhub-api")
    ap.add_argument("--region", required=True, help="AWS region for the new project")
    ap.add_argument("--out", help="target directory (default: ./<name>)")
    ap.add_argument("--force", action="store_true", help="allow a non-empty target directory")
    args = ap.parse_args()

    if not re.fullmatch(r"[a-z][a-z0-9-]{1,30}", args.name):
        sys.exit("--name must be lower case letters, digits and hyphens, 2-31 chars, starting with a letter")
    if any(bad in args.name for bad in ("aws", "amazon", "cognito")):
        sys.exit('--name must not contain "aws", "amazon" or "cognito" (Cognito rejects such domain prefixes)')
    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*-\d+", args.region):
        sys.exit(f"--region {args.region!r} is not a valid AWS region identifier")

    out = Path(args.out or args.name).resolve()
    if out.exists() and any(out.iterdir()) and not args.force:
        sys.exit(f"{out} is not empty (use --force to write into it)")

    subs = {"{{PROJECT_NAME}}": args.name, "{{REGION}}": args.region}
    for src in sorted(TEMPLATE.rglob("*")):
        if src.is_dir():
            continue
        dest = out / src.relative_to(TEMPLATE)
        dest.parent.mkdir(parents=True, exist_ok=True)
        if src.suffix in TEXT_SUFFIXES or src.name.startswith("."):
            text = src.read_text(encoding="utf-8")
            for key, value in subs.items():
                text = text.replace(key, value)
            dest.write_text(text, encoding="utf-8")
        else:
            shutil.copy2(src, dest)

    scripts_dir = out / "scripts"
    scripts_dir.mkdir(exist_ok=True)
    for name in ("check_conventions.py", "add_group.py"):
        shutil.copy2(SKILL_DIR / "scripts" / name, scripts_dir / name)

    leftovers = [
        p for p in out.rglob("*")
        if p.is_file() and any(key in p.read_text(encoding="utf-8", errors="ignore") for key in subs)
    ]
    if leftovers:
        sys.exit("Unreplaced placeholders in: " + ", ".join(str(p.relative_to(out)) for p in leftovers))

    print(f"Created {out}")
    print("Next: cd into it, npm install, python3 scripts/check_conventions.py ., npm run typecheck, sam validate --lint")


if __name__ == "__main__":
    main()
