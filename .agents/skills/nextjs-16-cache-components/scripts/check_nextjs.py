#!/usr/bin/env python3
"""Static convention checker for Next.js 16 + Cache Components projects.

Usage: python3 check_nextjs.py <project-dir> [--json]
Exit code 0 if no errors (warnings allowed), 1 otherwise.

It is a regex-level linter, not a compiler: it catches the mistakes that are cheap to detect and
expensive to debug. `next build` remains the authority on caching boundaries.
"""
import json
import re
import sys
from pathlib import Path

SKIP_DIRS = {"node_modules", ".next", ".git", "dist", "out", "coverage"}
SRC_EXT = {".ts", ".tsx", ".js", ".jsx", ".mjs"}

results = []  # (level, rule, file, line, message)


def add(level, rule, file, line, msg):
    results.append((level, rule, str(file), line, msg))


def files(root):
    for p in root.rglob("*"):
        if p.is_file() and not (set(p.relative_to(root).parts) & SKIP_DIRS):
            yield p


def lineno(text, idx):
    return text.count("\n", 0, idx) + 1


def strip_comments(t):
    t = re.sub(r"/\*.*?\*/", lambda m: re.sub(r"[^\n]", " ", m.group(0)), t, flags=re.S)
    return re.sub(r"(?m)(^|\s)//.*$", lambda m: m.group(1), t)


def check_config(root):
    cfgs = [root / n for n in ("next.config.ts", "next.config.mjs", "next.config.js") if (root / n).exists()]
    if not cfgs:
        add("error", "config-missing", root, 0, "no next.config.* found")
        return
    cfg = cfgs[0]
    t = strip_comments(cfg.read_text())
    if not re.search(r"cacheComponents\s*:\s*true", t):
        add("error", "cache-components-off", cfg.name, 0, "`cacheComponents: true` is not set")
    for old in ("ppr", "dynamicIO", "useCache"):
        if re.search(rf"\b{old}\s*:", t):
            add("error", "removed-config", cfg.name, 0, f"`{old}` was replaced by `cacheComponents`")
    if "poweredByHeader" not in t:
        add("warn", "powered-by", cfg.name, 0, "set `poweredByHeader: false`")
    if "Content-Security-Policy" not in t and not (root / "proxy.ts").exists():
        add("warn", "csp", cfg.name, 0, "no Content-Security-Policy configured (see references/security.md)")


def check_structure(root):
    app = root / "app"
    if not app.exists() and (root / "src" / "app").exists():
        app = root / "src" / "app"
    if not app.exists():
        add("error", "no-app-dir", root, 0, "no app/ directory (App Router required)")
        return None
    for name in ("middleware.ts", "middleware.js", "src/middleware.ts"):
        if (root / name).exists():
            add("error", "middleware", name, 0, "`middleware` is renamed `proxy` in Next 16")
    if not any((app / f"global-error.{e}").exists() for e in ("tsx", "jsx", "js")):
        add("error", "global-error", "app/", 0, "missing app/global-error.tsx")
    if not any((app / f"not-found.{e}").exists() for e in ("tsx", "jsx", "js")):
        add("warn", "not-found", "app/", 0, "missing app/not-found.tsx")
    if not any((app / f"error.{e}").exists() for e in ("tsx", "jsx", "js")):
        add("error", "error-boundary", "app/", 0, "missing app/error.tsx")
    if not any((app / f"robots.{e}").exists() for e in ("ts", "js", "txt")):
        add("warn", "robots", "app/", 0, "no robots.ts")
    if not any((app / f"sitemap.{e}").exists() for e in ("ts", "js", "xml")):
        add("warn", "sitemap", "app/", 0, "no sitemap.ts")
    layout = next((app / f"layout.{e}" for e in ("tsx", "jsx", "js") if (app / f"layout.{e}").exists()), None)
    if layout:
        t = layout.read_text()
        if not re.search(r"<html[^>]*\blang=", t):
            add("error", "html-lang", "app/layout", lineno(t, t.find("<html")) if "<html" in t else 0, "<html> needs a lang attribute")
        if "metadataBase" not in t:
            add("warn", "metadata-base", "app/layout", 0, "set `metadataBase` for absolute canonical/OG URLs")
        if "next/font" not in t:
            add("warn", "font", "app/layout", 0, "use next/font for fonts")
        if not re.search(r"skip", t, re.I):
            add("warn", "skip-link", "app/layout", 0, "no skip-to-content link detected")
        if "alternates" in t and re.search(r"canonical\s*:", t):
            add("error", "root-canonical", "app/layout", 0, "root canonical is inherited by every page")
    return app


def check_source(root, file):
    rel = file.relative_to(root)
    raw = file.read_text(errors="ignore")
    t = strip_comments(raw)
    is_client = bool(re.match(r"""\s*['"]use client['"]""", raw))
    ext = file.suffix

    # segment config
    for m in re.finditer(r"export\s+const\s+(dynamic|revalidate|fetchCache|runtime|dynamicParams)\b", t):
        add("error", "segment-config", rel, lineno(t, m.start()), f"`export const {m.group(1)}` is not allowed with Cache Components; use `use cache` + cacheLife")

    # sync request APIs
    for m in re.finditer(r"(?<![\w.])(cookies|headers|draftMode)\(\)\s*\.(get|set|has|delete|getAll)\b", t):
        add("error", "sync-request-api", rel, lineno(t, m.start()), f"`{m.group(1)}()` is async; `await` it")
    if re.search(r"params\.\w+", t) and re.search(r"(?s)export default (async )?function \w*Page\w*\(\s*\{\s*params\b", t) and "await" not in t.split("params")[0][-0:] and not re.search(r"await\s+params|Promise<", t):
        add("warn", "sync-params", rel, 0, "`params` is a Promise in Next 15+; type it as Promise and await it")
    page = re.search(r"export default (?:async )?function \w+\s*\([^)]*\)\s*\{", t)
    if page:
        page_body = t[page.end():]
        url_read = re.search(r"\bawait\s+(?:(?:props|pageProps)\.)?(?:params|searchParams)\b", page_body)
        suspense = re.search(r"<Suspense\b", page_body)
        if url_read and suspense and url_read.start() < suspense.start():
            add("warn", "url-data-before-suspense", rel, lineno(t, page.end() + url_read.start()), "URL-specific `params`/`searchParams` are awaited before this page's Suspense boundary; pass the Promise to a child rendered inside Suspense")

    # use cache scopes reading request data
    for m in re.finditer(r"""(?s)(async\s+function\s+\w+[^{]*\{|=>\s*\{)\s*['"]use cache(?!: private)(?::\s*\w+)?['"];?(.*?)(?=\n\}\s*\n|\Z)""", t):
        body = m.group(2)
        mm = re.search(r"\b(cookies|headers|draftMode)\(\)|\bsearchParams\b", body)
        if mm:
            add("error", "cache-reads-request", rel, lineno(t, m.start()), f"`use cache` scope reads request data (`{mm.group(0)}`); read it outside and pass it in, or use `use cache: private`")
        if "cacheLife" not in body:
            add("warn", "cache-no-life", rel, lineno(t, m.start()), "`use cache` without `cacheLife(...)`: relying on the default profile")
    # file-level directive
    if re.match(r"""\s*['"]use cache(?:: \w+)?['"]""", raw) and "cacheLife" not in t:
        add("warn", "cache-no-life", rel, 1, "file-level `use cache` without `cacheLife(...)`")

    # prerender-unsafe values in server components
    if not is_client and ext in {".tsx", ".jsx"} and "/app/" in f"/{rel.as_posix()}":
        for m in re.finditer(r"\bnew Date\(\)|\bDate\.now\(\)|\bMath\.random\(\)|crypto\.randomUUID\(\)", t):
            add("warn", "prerender-unsafe", rel, lineno(t, m.start()), f"`{m.group(0)}` in a Server Component may fail prerendering; for per-request values use `await connection()` inside a Suspense child, for shared stable values use an async `use cache` function, or read it in a client effect (Suspense alone does not defer synchronous reads)")

    # revalidateTag single arg
    for m in re.finditer(r"revalidateTag\(\s*([^,()]+|`[^`]*`)\s*\)", t):
        add("warn", "revalidate-tag-arg", rel, lineno(t, m.start()), "`revalidateTag(tag)` is deprecated; pass a profile `revalidateTag(tag, \"max\")` or use `updateTag` in Actions")

    if ext in {".tsx", ".jsx"}:
        for m in re.finditer(r"<img\b", t):
            add("error", "raw-img", rel, lineno(t, m.start()), "use `next/image` instead of <img>")
        for m in re.finditer(r"<Image\b[^>]*?\bpriority\b", t, re.S):
            add("error", "image-priority", rel, lineno(t, m.start()), "`priority` is removed; use `preload`")
        for m in re.finditer(r"<Image\b(?![^>]*\balt=)[^>]*>", t, re.S):
            add("error", "image-alt", rel, lineno(t, m.start()), "<Image> without `alt`")
        for m in re.finditer(r"""<a\s[^>]*href=["']/(?!/)""", t):
            add("warn", "internal-anchor", rel, lineno(t, m.start()), "internal link should use `next/link`")
        for m in re.finditer(r"<div\b[^>]*\bonClick=", t):
            add("error", "div-onclick", rel, lineno(t, m.start()), "`<div onClick>` is not keyboard accessible; use <button>")
        for m in re.finditer(r"outline-none\b", t):
            add("warn", "outline-none", rel, lineno(t, m.start()), "`outline-none` removes focus styles; use `outline-hidden` with a replacement focus style")
        for m in re.finditer(r'strategy=["\']worker["\']', t):
            add("warn", "script-worker", rel, lineno(t, m.start()), "`strategy=\"worker\"` is experimental; prefer @next/third-parties or lazyOnload")
        for m in re.finditer(r"<script\b[^>]*application/ld\+json[^>]*dangerouslySetInnerHTML[^>]*>", t, re.S):
            seg = t[m.start(): m.start() + 400]
            if "u003c" not in seg and "replace(" not in seg:
                add("error", "jsonld-escape", rel, lineno(t, m.start()), "JSON-LD must escape `<` (replace(/</g, \"\\\\u003c\"))")
        for m in re.finditer(r"<(button|input|select|textarea)\b", t):
            pass
        for m in re.finditer(r"<input\b(?![^>]*(type=[\"']hidden|aria-label|id=))[^>]*>", t, re.S):
            add("warn", "input-label", rel, lineno(t, m.start()), "<input> without id/aria-label: needs an accessible name")
        for m in re.finditer(r"<Script\b(?![^>]*\b(id|src)=)", t):
            add("error", "script-id", rel, lineno(t, m.start()), "<Script> needs `id` (inline) or `src`")

    # sessions / cookies
    for m in re.finditer(r"\.set\(\s*[\w.]+\s*,[^)]*\{(?P<opts>[^}]*)\}", t, re.S):
        opts = m.group("opts")
        if re.search(r"maxAge|expires|httpOnly", opts) or "session" in t[max(0, m.start() - 120): m.start()].lower():
            for flag, pat in (("httpOnly", r"httpOnly\s*:\s*true"), ("sameSite", r"sameSite\s*:"), ("secure", r"secure\s*:")):
                if not re.search(pat, opts):
                    add("error", "cookie-flag", rel, lineno(t, m.start()), f"session cookie missing `{flag}`")
    for m in re.finditer(r"localStorage\.setItem\(\s*['\"][^'\"]*(token|jwt|session|auth)[^'\"]*['\"]", t, re.I):
        add("error", "token-localstorage", rel, lineno(t, m.start()), "do not store auth tokens in localStorage; use an httpOnly cookie")
    for m in re.finditer(r"NEXT_PUBLIC_\w*(SECRET|PASSWORD|PRIVATE|API_KEY|TOKEN)\w*", t):
        add("error", "public-secret", rel, lineno(t, m.start()), f"`{m.group(0)}` is exposed to the browser")
    if "SESSION_SECRET" in t and is_client:
        add("error", "secret-in-client", rel, 1, "SESSION_SECRET referenced from a client module")

    # server modules should be server-only
    if re.search(r"/lib/(session|dal|data|api|users)\.ts$", "/" + rel.as_posix()) and 'server-only' not in raw:
        add("warn", "server-only", rel, 0, "add `import \"server-only\"` so it cannot be bundled into the client")

    # error.tsx conventions
    if file.name.startswith("error.") and "app" in rel.parts:
        if not is_client:
            add("error", "error-client", rel, 1, "error.tsx must be a Client Component (`\"use client\"`)")
        if not re.search(r"\b(retry|reset|unstable_retry)\b", t):
            add("warn", "error-retry", rel, 0, "error boundary has no retry/reset button")
    if file.name.startswith("global-error."):
        if "<html" not in t or "<body" not in t:
            add("error", "global-error-html", rel, 0, "global-error must render <html> and <body>")

    # tailwind v3 leftovers in source
    if re.search(r"\bbg-opacity-\d+|\btext-opacity-\d+|\bflex-shrink-\d|\bflex-grow\b", t):
        add("warn", "tailwind-v3", rel, 0, "Tailwind v3 utility names found (bg-opacity-*, flex-shrink-*, flex-grow)")

    # viewport zoom lock
    if re.search(r"maximumScale|userScalable\s*:\s*false|user-scalable\s*=\s*no", t):
        add("error", "zoom-lock", rel, 0, "do not disable zoom (WCAG 1.4.4)")

    # client fetch in effects for first paint
    if is_client and re.search(r"useEffect\([^)]*\)?[\s\S]{0,200}?\bfetch\(", t):
        add("warn", "client-fetch", rel, 0, "fetch inside useEffect: prefer fetching in a Server Component for first-paint data")

    # error-prone: dynamic route static params
    if re.search(r"generateStaticParams", t) and re.search(r"return\s*\[\s*\]", t):
        add("warn", "empty-static-params", rel, 0, "empty generateStaticParams fails the build with Cache Components")


def check_css_pkg(root):
    pkg = root / "package.json"
    if pkg.exists():
        try:
            data = json.loads(pkg.read_text())
        except json.JSONDecodeError:
            add("error", "package-json", "package.json", 0, "invalid JSON")
            data = {}
        deps = {**data.get("dependencies", {}), **data.get("devDependencies", {})}
        nxt = deps.get("next", "")
        m = re.search(r"(\d+)", nxt)
        if not nxt:
            add("error", "next-missing", "package.json", 0, "`next` is not a dependency")
        elif m and int(m.group(1)) < 16:
            add("error", "next-version", "package.json", 0, f"next {nxt}: Cache Components needs Next 16+")
        tw = deps.get("tailwindcss", "")
        if tw and (m2 := re.search(r"(\d+)", tw)) and int(m2.group(1)) < 4:
            add("warn", "tailwind-version", "package.json", 0, f"tailwindcss {tw}: this skill targets v4")
        if "server-only" not in deps:
            add("warn", "server-only-dep", "package.json", 0, "add `server-only` dependency")
    for css in list(root.rglob("*.css")):
        if set(css.relative_to(root).parts) & SKIP_DIRS:
            continue
        t = css.read_text(errors="ignore")
        if re.search(r"@tailwind\s+(base|components|utilities)", t):
            add("error", "tailwind-v3-directives", css.relative_to(root), 0, "use `@import \"tailwindcss\";` (v4)")
        if "prefers-reduced-motion" not in t and "@import \"tailwindcss\"" in t:
            add("warn", "reduced-motion", css.relative_to(root), 0, "no prefers-reduced-motion rule")
        if "focus-visible" not in t and "@import \"tailwindcss\"" in t:
            add("warn", "focus-visible", css.relative_to(root), 0, "no global :focus-visible style")
    for n in ("tailwind.config.js", "tailwind.config.ts"):
        if (root / n).exists():
            add("warn", "tailwind-config", n, 0, "v4 is CSS-first; a JS config is only needed for legacy plugins")
    env = root / ".gitignore"
    if env.exists() and ".env" not in env.read_text():
        add("error", "gitignore-env", ".gitignore", 0, ".env files are not ignored")


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    as_json = "--json" in sys.argv
    if not args:
        print(__doc__)
        return 2
    root = Path(args[0]).resolve()
    if not root.is_dir():
        print(f"not a directory: {root}")
        return 2
    check_config(root)
    check_structure(root)
    check_css_pkg(root)
    for f in files(root):
        if f.suffix in SRC_EXT:
            check_source(root, f)

    errors = [r for r in results if r[0] == "error"]
    warns = [r for r in results if r[0] == "warn"]
    if as_json:
        print(json.dumps([dict(zip(("level", "rule", "file", "line", "message"), r)) for r in results], indent=2))
    else:
        for lvl, rule, f, ln, msg in sorted(results, key=lambda r: (r[0] != "error", r[2], r[3])):
            loc = f"{f}:{ln}" if ln else f
            print(f"{lvl.upper():5} [{rule}] {loc} {msg}")
        print(f"\n{len(errors)} error(s), {len(warns)} warning(s)")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
