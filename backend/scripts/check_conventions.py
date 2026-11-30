#!/usr/bin/env python3
"""Lint a SAM project against the aws-sam-httpapi-ts conventions.

Usage: check_conventions.py [PROJECT_DIR] [--json]

Checks template.yaml and samconfig.toml (and src/shared/scopes.ts when present).
Prints one line per check plus the route/scope table, and exits 1 if any check FAILs.
Needs Python 3.11+ and the packages in requirements-dev.txt.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

try:
    import yaml
except ImportError:  # pragma: no cover
    sys.exit("PyYAML is required: pip install pyyaml")

try:
    import tomllib
except ImportError:  # pragma: no cover
    sys.exit("Python 3.11+ is required (tomllib)")

RESULTS: list[tuple[str, str, str]] = []  # (status, check, detail)


def record(ok: bool, check: str, detail: str = "", warn: bool = False) -> None:
    status = "PASS" if ok else ("WARN" if warn else "FAIL")
    RESULTS.append((status, check, detail if not ok else ""))


# --------------------------------------------------------------------------- CFN YAML
class CfnLoader(yaml.SafeLoader):
    pass


def _intrinsic(loader: yaml.SafeLoader, suffix: str, node: yaml.Node):
    name = "Ref" if suffix == "Ref" else ("Fn::" + suffix)
    if isinstance(node, yaml.ScalarNode):
        value = loader.construct_scalar(node)
        if suffix == "GetAtt" and isinstance(value, str):
            value = value.split(".", 1)
    elif isinstance(node, yaml.SequenceNode):
        value = loader.construct_sequence(node, deep=True)
    else:
        value = loader.construct_mapping(node, deep=True)
    return {name: value}


CfnLoader.add_multi_constructor("!", _intrinsic)


def load_template(path: Path) -> dict:
    return yaml.load(path.read_text(encoding="utf-8"), Loader=CfnLoader)


def refs_in(node, found: set[str] | None = None) -> set[str]:
    """Logical IDs referenced through Ref / GetAtt / Sub anywhere inside node."""
    found = set() if found is None else found
    if isinstance(node, dict):
        for key, value in node.items():
            if key == "Ref" and isinstance(value, str):
                found.add(value)
            elif key == "Fn::GetAtt":
                found.add(value[0] if isinstance(value, list) else str(value).split(".")[0])
            elif key == "Fn::Sub":
                text = value[0] if isinstance(value, list) else value
                found.update(re.findall(r"\$\{([A-Za-z0-9]+)(?:\.[A-Za-z0-9.]+)?\}", str(text)))
                refs_in(value, found)
            else:
                refs_in(value, found)
    elif isinstance(node, list):
        for item in node:
            refs_in(item, found)
    return found


# --------------------------------------------------------------------------- checks
def check_template(project: Path) -> list[dict]:
    path = project / "template.yaml"
    if not path.exists():
        record(False, "template.yaml exists", f"{path} not found")
        return []
    tpl = load_template(path)
    resources: dict = tpl.get("Resources", {})
    globals_ = tpl.get("Globals", {}) or {}
    g_fn = globals_.get("Function", {}) or {}
    g_api = globals_.get("HttpApi", {}) or {}

    record(tpl.get("Transform") == "AWS::Serverless-2016-10-31", "Transform is AWS::Serverless-2016-10-31")
    record(g_fn.get("Runtime") == "nodejs24.x", "Globals.Function.Runtime is nodejs24.x", f"got {g_fn.get('Runtime')!r}")
    record(g_fn.get("Architectures") == ["arm64"], "Globals.Function.Architectures is [arm64]", f"got {g_fn.get('Architectures')!r}")
    record(
        not (set(g_api) - {"AccessLogSettings", "Auth", "PropagateTags", "StageVariables", "Tags"}),
        "Globals.HttpApi uses only supported global properties",
        f"unsupported: {sorted(set(g_api) - {'AccessLogSettings', 'Auth', 'PropagateTags', 'StageVariables', 'Tags'})}",
    )

    functions = {k: v for k, v in resources.items() if v.get("Type") == "AWS::Serverless::Function"}
    apis = {k: v for k, v in resources.items() if v.get("Type") == "AWS::Serverless::HttpApi"}

    record(bool(apis), "An AWS::Serverless::HttpApi resource exists")
    authorizer_names: set[str] = set()
    for name, api in apis.items():
        api_props = api.get("Properties") or {}
        route_settings = api_props.get("DefaultRouteSettings") or {}
        record(
            "ThrottlingBurstLimit" in route_settings and "ThrottlingRateLimit" in route_settings,
            f"{name}: DefaultRouteSettings sets throttling burst and rate limits",
            f"got {sorted(route_settings)}",
        )
        record(bool(api_props.get("CorsConfiguration")), f"{name}: CORS is configured on the API resource")
        auth = api_props.get("Auth") or {}
        default = auth.get("DefaultAuthorizer")
        authorizers = auth.get("Authorizers") or {}
        authorizer_names |= set(authorizers)
        record(bool(default) and default in authorizers, f"{name}: DefaultAuthorizer is set and defined", f"DefaultAuthorizer={default!r}, defined={sorted(authorizers)}")
        for aname, adef in authorizers.items():
            jwt = (adef or {}).get("JwtConfiguration") or {}
            record(
                bool(jwt.get("issuer")) and bool(jwt.get("audience")),
                f"{name}: authorizer {aname} is a JWT authorizer with issuer and audience",
                "JwtConfiguration needs lower-case issuer and audience",
            )

    routes: list[dict] = []
    seen: dict[tuple[str, str], str] = {}
    for fname, fn in functions.items():
        props = fn.get("Properties") or {}
        for key in ("Runtime", "Architectures"):
            if key in props:
                expected = g_fn.get(key)
                record(props[key] == expected, f"{fname}: {key} override matches Globals", f"{props[key]!r} vs {expected!r}", warn=True)
        meta = fn.get("Metadata") or {}
        record(meta.get("BuildMethod") == "esbuild", f"{fname}: Metadata.BuildMethod is esbuild", f"got {meta.get('BuildMethod')!r}")
        record(bool(props.get("CodeUri")) and bool(props.get("Handler")), f"{fname}: has CodeUri and Handler")

        policies = props.get("Policies") or []
        inline = [p for p in policies if isinstance(p, dict) and ("Statement" in p or "Version" in p)]
        record(not inline, f"{fname}: Policies use SAM policy templates where suitable", "review the inline policy for least privilege and explain why no template is narrow enough (see references/template-yaml.md)", warn=True)
        arns = [p for p in policies if isinstance(p, str)]
        record(not arns, f"{fname}: Policies avoid raw managed-policy ARNs", f"{arns}", warn=True)
        if any(isinstance(p, dict) and ("Statement" in p) for p in policies):
            pass

        for eid, ev in (props.get("Events") or {}).items():
            if ev.get("Type") != "HttpApi":
                continue
            ep = ev.get("Properties") or {}
            label = f"{fname}.{eid}"
            method, path = str(ep.get("Method", "")).upper(), ep.get("Path", "")
            record("ApiId" in ep, f"{label}: references ApiId", "add ApiId: !Ref HttpApi")
            record(ep.get("PayloadFormatVersion") == "2.0", f"{label}: PayloadFormatVersion is the string \"2.0\"", f"got {ep.get('PayloadFormatVersion')!r}")
            auth = ep.get("Auth") or {}
            authorizer = auth.get("Authorizer")
            scopes = auth.get("AuthorizationScopes") or []
            if authorizer == "NONE":
                record(not scopes, f"{label}: public route has no scopes", "Authorizer NONE and AuthorizationScopes are contradictory")
                access = "public"
            else:
                record(bool(scopes), f"{label}: protected route declares AuthorizationScopes", "add Auth.AuthorizationScopes, or Authorizer: NONE if the route is meant to be public")
                if authorizer:
                    record(authorizer in authorizer_names, f"{label}: authorizer {authorizer} exists", f"defined: {sorted(authorizer_names)}")
                access = " | ".join(scopes) if scopes else "(none!)"
            key = (method, path)
            record(key not in seen, f"{label}: route {method} {path} is unique", f"also defined by {seen.get(key)}")
            seen[key] = label
            routes.append({"method": method, "path": path, "function": fname, "access": access, "scopes": list(scopes)})

    # Cognito pre-token trigger
    pools = {k: v for k, v in resources.items() if v.get("Type") == "AWS::Cognito::UserPool"}
    for pname, pool in pools.items():
        pp = pool.get("Properties") or {}
        cfg = (pp.get("LambdaConfig") or {}).get("PreTokenGenerationConfig") or {}
        record(cfg.get("LambdaVersion") == "V2_0", f"{pname}: PreTokenGenerationConfig uses LambdaVersion V2_0", "V2_0 is required to add scopes to the access token")
        record(pp.get("UserPoolTier") in ("ESSENTIALS", "PLUS"), f"{pname}: UserPoolTier is ESSENTIALS or PLUS", "trigger V2_0 is not available on the Lite tier")
        arn = cfg.get("LambdaArn")
        target = None
        if isinstance(arn, dict) and "Fn::GetAtt" in arn:
            target = arn["Fn::GetAtt"][0]
        record(target in functions, f"{pname}: pre-token trigger points at a function in this template", f"LambdaArn={arn!r}")
        if target in functions:
            # Globals.Function is merged into every function, so a pool reference there creates the cycle too.
            pool_ids = set(pools) | {k for k, v in resources.items() if v.get("Type") == "AWS::Cognito::UserPoolClient"}
            cycle = (refs_in(functions[target].get("Properties") or {}) | refs_in(g_fn)) & pool_ids
            record(not cycle, f"{target}: does not reference the user pool (CloudFormation cycle)", f"references {sorted(cycle)}")
        perms = [v for v in resources.values() if v.get("Type") == "AWS::Lambda::Permission" and (v.get("Properties") or {}).get("Principal") == "cognito-idp.amazonaws.com"]
        record(bool(perms), f"{pname}: Lambda permission lets cognito-idp.amazonaws.com invoke the trigger")

    return routes


def check_scopes_file(project: Path, routes: list[dict]) -> None:
    scopes_file = project / "src" / "shared" / "scopes.ts"
    if not scopes_file.exists():
        record(False, "src/shared/scopes.ts exists", "the group -> scope mapping lives there", warn=True)
        return
    defined = set(re.findall(r'"([a-z0-9-]+:[a-z0-9-]+)"', scopes_file.read_text(encoding="utf-8")))
    used = {s for r in routes for s in r["scopes"]}
    missing = sorted(used - defined)
    record(not missing, "Every scope used in template.yaml is defined in src/shared/scopes.ts", f"missing: {missing}")


def check_samconfig(project: Path) -> None:
    path = project / "samconfig.toml"
    if not path.exists():
        record(False, "samconfig.toml exists")
        return
    cfg = tomllib.loads(path.read_text(encoding="utf-8"))
    record(cfg.get("version") is not None, "samconfig.toml declares version")
    envs = [k for k, v in cfg.items() if isinstance(v, dict)]
    record("default" in envs, "samconfig.toml has a [default] environment", f"environments: {envs}")
    stacks: dict[str, str] = {}
    for env in envs:
        sections = cfg[env]
        glob = (sections.get("global") or {}).get("parameters") or {}
        dep = (sections.get("deploy") or {}).get("parameters") or {}
        record(bool(glob.get("stack_name")) and bool(glob.get("region")), f"[{env}] sets stack_name and region under global.parameters")
        if glob.get("stack_name"):
            record(glob["stack_name"] not in stacks, f"[{env}] stack_name is unique", f"same as [{stacks.get(glob['stack_name'])}]")
            stacks[glob["stack_name"]] = env
        record("CAPABILITY_IAM" in str(dep.get("capabilities", "")), f"[{env}] deploy.capabilities includes CAPABILITY_IAM")
        record(bool(dep.get("resolve_s3")) or bool(dep.get("s3_bucket")), f"[{env}] deploy uses resolve_s3 (or s3_bucket)")
        overrides = str(dep.get("parameter_overrides", ""))
        expected_stage = "dev" if env == "default" else env
        record(f"Stage={expected_stage}" in overrides.split(), f"[{env}] parameter_overrides sets Stage={expected_stage}", f"got {overrides!r}", warn=True)
        for needed in ("ThrottlingRateLimit", "ThrottlingBurstLimit"):
            record(needed + "=" in overrides, f"[{env}] parameter_overrides sets {needed}", "per-environment throttling should be explicit", warn=True)


def main() -> int:
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    as_json = "--json" in sys.argv
    project = Path(args[0] if args else ".").resolve()
    routes = check_template(project)
    check_scopes_file(project, routes)
    check_samconfig(project)

    fails = [r for r in RESULTS if r[0] == "FAIL"]
    warns = [r for r in RESULTS if r[0] == "WARN"]
    if as_json:
        print(json.dumps({"results": [dict(status=s, check=c, detail=d) for s, c, d in RESULTS], "routes": routes}, indent=2))
    else:
        for status, check, detail in RESULTS:
            print(f"{status:4}  {check}" + (f"\n      -> {detail}" if detail else ""))
        if routes:
            print("\nRoutes")
            for r in sorted(routes, key=lambda r: (r["path"], r["method"])):
                print(f"  {r['method']:6} {r['path']:32} {r['function']:22} {r['access']}")
        print(f"\n{len(RESULTS) - len(fails) - len(warns)} passed, {len(warns)} warnings, {len(fails)} failed")
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main())
