import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


SKILL_DIR = Path(__file__).resolve().parents[1]
SCAFFOLD = SKILL_DIR / "scripts" / "scaffold.py"
CHECKER = SKILL_DIR / "scripts" / "check_conventions.py"


class SkillScriptTests(unittest.TestCase):
    def test_scaffold_requires_region_and_accepts_region_identifier(self) -> None:
        with tempfile.TemporaryDirectory(prefix="sam-skill-test-") as tmp:
            root = Path(tmp)
            missing = subprocess.run(
                [sys.executable, str(SCAFFOLD), "--name", "test-api", "--out", str(root / "missing")],
                capture_output=True,
                text=True,
            )
            self.assertNotEqual(missing.returncode, 0)
            self.assertIn("--region", missing.stderr)

            project = root / "scaffolded"
            created = subprocess.run(
                [
                    sys.executable,
                    str(SCAFFOLD),
                    "--name",
                    "test-api",
                    "--region",
                    "eusc-de-east-1",
                    "--out",
                    str(project),
                ],
                capture_output=True,
                text=True,
            )
            self.assertEqual(created.returncode, 0, created.stderr)
            self.assertIn('region = "eusc-de-east-1"', (project / "samconfig.toml").read_text())
            self.assertTrue((project / "requirements-dev.txt").is_file())

    def test_checker_rejects_unsupported_http_api_globals(self) -> None:
        with tempfile.TemporaryDirectory(prefix="sam-skill-test-") as tmp:
            project = Path(tmp) / "test-api"
            created = subprocess.run(
                [
                    sys.executable,
                    str(SCAFFOLD),
                    "--name",
                    "test-api",
                    "--region",
                    "ap-south-1",
                    "--out",
                    str(project),
                ],
                capture_output=True,
                text=True,
            )
            self.assertEqual(created.returncode, 0, created.stderr)

            template = project / "template.yaml"
            text = template.read_text()
            marker = "  HttpApi:\n    AccessLogSettings:"
            self.assertIn(marker, text)
            unsupported_global = "  HttpApi:\n    CorsConfiguration: {}\n    AccessLogSettings:"
            template.write_text(text.replace(marker, unsupported_global, 1))

            checked = subprocess.run(
                [sys.executable, str(CHECKER), str(project)],
                capture_output=True,
                text=True,
            )
            self.assertNotEqual(checked.returncode, 0)
            self.assertIn("FAIL  Globals.HttpApi uses only supported global properties", checked.stdout)


if __name__ == "__main__":
    unittest.main()
