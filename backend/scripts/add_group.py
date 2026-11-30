#!/usr/bin/env python3
"""Add a function group (one Lambda for a group of related APIs) to a project.

Usage:
  add_group.py --project DIR --name orders \
      --route "GET /orders/public :: public" \
      --route "GET /orders/mine :: orders:read" \
      --route "POST /orders :: orders:write,orders:admin" \
      [--table crud|read|write|none]

Each --route is "METHOD /path :: scopes". Use `public` for an unauthenticated route, or a comma list of
scopes (the token needs any one of them). The script:
  * appends the AWS::Serverless::Function (events, policy template, esbuild metadata) to template.yaml,
    above the "<<< FUNCTION GROUPS END <<<" marker
  * creates src/functions/<name>/index.ts with one handler stub per route
  * reports scopes that are not yet defined in src/shared/scopes.ts
"""
from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

MARKER = "# <<< FUNCTION GROUPS END <<<"
POLICIES = {
    "crud": ["DynamoDBCrudPolicy"],
    "read": ["DynamoDBReadPolicy"],
    "write": ["DynamoDBWritePolicy"],
    "none": [],
}
METHODS = {"GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"}


def pascal(text: str) -> str:
    return "".join(p[:1].upper() + p[1:] for p in re.split(r"[^A-Za-z0-9]+", text) if p)


def parse_route(raw: str) -> dict:
    m = re.fullmatch(r"\s*([A-Za-z]+)\s+(/\S*)\s*::\s*(\S+)\s*", raw)
    if not m:
        sys.exit(f'Bad --route {raw!r}. Expected "METHOD /path :: public" or "METHOD /path :: scope1,scope2"')
    method, path, access = m.group(1).upper(), m.group(2), m.group(3)
    if method not in METHODS:
        sys.exit(f"Unsupported method {method} in {raw!r}")
    scopes = [] if access == "public" else [s for s in access.split(",") if s]
    for s in scopes:
        if not re.fullmatch(r"[a-z0-9-]+:[a-z0-9-]+", s):
            sys.exit(f"Scope {s!r} must look like resource:action (lower case)")
    segments = [("By" + pascal(seg.strip("{}"))) if seg.startswith("{") else pascal(seg) for seg in path.split("/") if seg]
    return {"method": method, "path": path, "public": access == "public", "scopes": scopes,
            "event_id": method.capitalize() + ("".join(segments) or "Root")}


def event_yaml(route: dict) -> str:
    lines = [
        f"        {route['event_id']}:",
        "          Type: HttpApi",
        "          Properties:",
        "            ApiId: !Ref HttpApi",
        f"            Path: {route['path']}",
        f"            Method: {route['method']}",
        '            PayloadFormatVersion: "2.0"',
        "            Auth:",
    ]
    if route["public"]:
        lines.append("              Authorizer: NONE")
    else:
        lines.append("              AuthorizationScopes:")
        lines += [f"                - {s}" for s in route["scopes"]]
    return "\n".join(lines)


def function_yaml(logical_id: str, name: str, routes: list[dict], table: str) -> str:
    out = [
        f"  {logical_id}:",
        "    Type: AWS::Serverless::Function",
        "    Properties:",
        f"      CodeUri: src/functions/{name}/",
        "      Handler: index.handler",
        f"      Description: {pascal(name)} API group",
    ]
    if POLICIES[table]:
        out.append("      Policies:")
        for policy in POLICIES[table]:
            out += [f"        - {policy}:", "            TableName: !Ref AppTable"]
    out.append("      Events:")
    out += [event_yaml(r) for r in routes]
    out += [
        "    Metadata:",
        "      BuildMethod: esbuild",
        "      BuildProperties:",
        "        Minify: true",
        "        Target: es2022",
        "        Sourcemap: true",
        "        EntryPoints:",
        "          - index.ts",
        "",
    ]
    return "\n".join(out)


def handler_ts(name: str, routes: list[dict]) -> str:
    stubs, table = [], []
    for r in routes:
        fn = r["event_id"][0].lower() + r["event_id"][1:]
        access = "public" if r["public"] else "scope " + " or ".join(r["scopes"])
        stubs.append(
            f"/** {r['method']} {r['path']} ({access}) */\n"
            f"const {fn}: RouteHandler = async (ctx) => {{\n"
            f"  {'const { sub } = ctx.requireAuth();' if not r['public'] else '// public route: ctx.auth is undefined'}\n"
            f"  // TODO: implement. Use ctx.param(), ctx.query(), ctx.body() and the helpers in src/shared.\n"
            f"  return ok({{ route: ctx.event.routeKey{', owner: sub' if not r['public'] else ''} }});\n"
            f"}};\n"
        )
        table.append(f'  "{r["method"]} {r["path"]}": {fn},')
    return (
        'import { ok } from "../../shared/http";\n'
        'import { createRouter, type RouteHandler } from "../../shared/router";\n\n'
        f"// {pascal(name)} API group. Route keys mirror the Events in template.yaml.\n\n"
        + "\n".join(stubs)
        + "\nexport const handler = createRouter({\n"
        + "\n".join(table)
        + "\n});\n"
    )


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--project", default=".")
    ap.add_argument("--name", required=True, help="kebab-case group name, e.g. orders")
    ap.add_argument("--route", action="append", required=True)
    ap.add_argument("--table", choices=sorted(POLICIES), default="crud")
    args = ap.parse_args()

    if not re.fullmatch(r"[a-z][a-z0-9-]*", args.name):
        sys.exit("--name must be kebab-case, e.g. orders or course-reviews")
    project = Path(args.project).resolve()
    tpl_path = project / "template.yaml"
    if not tpl_path.exists():
        sys.exit(f"{tpl_path} not found")
    text = tpl_path.read_text(encoding="utf-8")
    if MARKER not in text:
        sys.exit(f"Marker {MARKER!r} not found in template.yaml, add it above Outputs where new groups should go")

    logical_id = pascal(args.name) + "Function"
    if re.search(rf"^  {logical_id}:", text, re.M):
        sys.exit(f"{logical_id} already exists in template.yaml")
    routes = [parse_route(r) for r in args.route]
    ids = [r["event_id"] for r in routes]
    if len(set(ids)) != len(ids):
        sys.exit("Two routes produce the same event id; make the paths distinct")
    handler_path = project / "src" / "functions" / args.name / "index.ts"
    if handler_path.exists():
        sys.exit(f"{handler_path} already exists")

    block = function_yaml(logical_id, args.name, routes, args.table)
    idx = text.index(MARKER)
    line_start = text.rfind("\n", 0, idx) + 1
    tpl_path.write_text(text[:line_start] + block + "\n" + text[line_start:], encoding="utf-8")
    handler_path.parent.mkdir(parents=True, exist_ok=True)
    handler_path.write_text(handler_ts(args.name, routes), encoding="utf-8")

    print(f"Added {logical_id} with {len(routes)} route(s) -> template.yaml, {handler_path.relative_to(project)}")
    scopes_file = project / "src" / "shared" / "scopes.ts"
    needed = {s for r in routes for s in r["scopes"]}
    if scopes_file.exists():
        defined = set(re.findall(r'"([a-z0-9-]+:[a-z0-9-]+)"', scopes_file.read_text(encoding="utf-8")))
        needed -= defined
    if needed:
        print("Next: define these scopes in src/shared/scopes.ts (SCOPES) and grant them to a group (GROUP_SCOPES):")
        for s in sorted(needed):
            print(f"  - {s}")
    print("Then run: python3 scripts/check_conventions.py .  &&  npm run typecheck")


if __name__ == "__main__":
    main()
