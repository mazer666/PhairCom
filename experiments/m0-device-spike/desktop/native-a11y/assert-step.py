"""Check actual AX snapshots, without picking status by expected output."""

import json
from pathlib import Path
import sys


def report(path: Path):
    result = json.loads(path.read_text(encoding="utf-8"))
    return result["board"]


def assert_step(board, expected_focus, expected_utterance, old_path):
    focus = [obj["name"] for obj in board["focused_board_button_candidates"]]
    if focus != [expected_focus]:
        raise ValueError(f"expected only {expected_focus!r} focused, observed {focus!r}")

    statuses = [obj for obj in board["status_candidates"] if obj["html_id"] == "utterance"]
    if len(statuses) != 1:
        raise ValueError(f"expected one AX status identified by HTML id, got {len(statuses)}")
    status = statuses[0]
    path = status["path"]
    if old_path is not None and path != old_path:
        raise ValueError("the AX status node changed position after keyboard input")
    # WebKit can put the live text in a static text descendant instead of the
    # status bar itself. Scope both paths to the same status, and fail on conflict.
    content = {
        value for obj in [status, *status["static_text"]]
        for value in (obj["name"], obj["text"]) if value
    }
    if content != ({expected_utterance} if expected_utterance else set()):
        raise ValueError(f"expected AX utterance {expected_utterance!r}, observed {sorted(content)!r}")
    return path


if __name__ == "__main__":
    path, focus, utterance, baseline_path = sys.argv[1:]
    result = assert_step(report(Path(path)), focus, utterance,
                         None if baseline_path == "-" else json.loads(baseline_path))
    print(json.dumps(result, separators=(",", ":")))
