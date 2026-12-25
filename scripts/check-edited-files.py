"""Run AutoHub's related Vitest tests after Claude or Codex edits."""

import json
import re
import subprocess
import sys
from pathlib import Path


def main():
    root = Path(__file__).resolve().parents[1]
    event = json.load(sys.stdin)
    tool_input = event["tool_input"]
    if event["tool_name"] == "apply_patch":
        paths = re.findall(
            r"^\*\*\* (?:Add File|Update File|Delete File|Move to): (.+)$",
            tool_input["command"], re.MULTILINE,
        )
        if not paths:
            raise ValueError("Keine Dateipfade im apply_patch-Ereignis")
    else:
        paths = [tool_input["file_path"]]

    cwd = Path(event.get("cwd") or root)
    files = set()
    for name in paths:
        path = (cwd / name).resolve()
        if path.is_relative_to(root) and path.suffix in {".ts", ".tsx", ".astro"}:
            files.add(str(path))
    if not files:
        return 0

    result = subprocess.run(
        [root / "node_modules/.bin/vitest", "related", "--run", *sorted(files)],
        cwd=root, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
    )
    if result.returncode:
        print("\n".join(result.stdout.decode(errors="replace").splitlines()[-25:]), file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (KeyError, OSError, TypeError, ValueError) as error:
        print(f"AutoHub-Testhook: {error}", file=sys.stderr)
        sys.exit(2)
