#!/usr/bin/env python3
import argparse
import json
import sys
import time

try:
    import gi
    gi.require_version("Atspi", "2.0")
    from gi.repository import Atspi
except (ImportError, ValueError):
    print(json.dumps({"error": "gi_unavailable"}))
    sys.exit(10)

MAX_DEPTH = 32
MAX_NODES = 2048
CORE = ("Nein", "Stopp", "Hilfe", "Pause")
EXPECTED = {*CORE, "Ja", "Mehr", "Fertig", "Warten", "Trinken", "Essen",
            "Lesen", "Musik", "Leise", "Laut", "Raus", "Rein"}


class Failure(Exception):
    def __init__(self, code, detail, **extra):
        super().__init__(detail)
        self.code = code
        self.detail = detail
        self.extra = extra


def emit(value, code=0):
    print(json.dumps(value, ensure_ascii=False, sort_keys=True))
    raise SystemExit(code)


def is_role(role, name):
    return role == getattr(Atspi.Role, name)


def application_pid(obj):
    try:
        role = obj.get_role()
        if not is_role(role, "APPLICATION"):
            return None
        pid = obj.get_process_id()
        return int(pid) if pid is not None and int(pid) > 0 else None
    except Exception as exc:
        raise Failure("malformed_tree", "invalid registered application", exception_type=type(exc).__name__)


def select_application(pid, deadline):
    saw_desktop = False
    while True:
        try:
            desktop = Atspi.get_desktop(0)
        except Exception as exc:
            raise Failure("bridge_unavailable", "AT-SPI desktop unavailable", exception_type=type(exc).__name__)
        if desktop is not None:
            saw_desktop = True
            matches = []
            try:
                count = desktop.get_child_count()
                if not 0 <= count <= 64:
                    raise ValueError("desktop app count out of bounds")
                for index in range(count):
                    if time.monotonic() >= deadline:
                        raise Failure("timeout", "app registry exceeded timeout")
                    child = desktop.get_child_at_index(index)
                    if child is None:
                        raise ValueError("null desktop child")
                    if application_pid(child) == pid:
                        matches.append(child)
            except Failure:
                raise
            except Exception as exc:
                raise Failure("malformed_tree", "invalid application registry", exception_type=type(exc).__name__)
            if len(matches) > 1:
                raise Failure("ambiguous_tree", "multiple application accessibles match PID")
            if len(matches) == 1:
                return matches[0]
        if time.monotonic() >= deadline:
            if not saw_desktop:
                raise Failure("bridge_unavailable", "no AT-SPI desktop")
            raise Failure("app_missing", "no unique registered application matched PID", pid=pid)
        time.sleep(min(0.05, max(0.0, deadline - time.monotonic())))


def traverse(root, deadline):
    stack = [(root, (), 0)]
    seen = set()
    nodes = []
    while stack:
        if time.monotonic() >= deadline:
            raise Failure("timeout", "tree traversal exceeded timeout")
        obj, path, depth = stack.pop()
        if depth > MAX_DEPTH:
            raise Failure("malformed_tree", "maximum tree depth exceeded", depth=depth)
        identity = id(obj)
        if identity in seen:
            raise Failure("malformed_tree", "repeated accessible in application tree", path=list(path))
        seen.add(identity)
        if len(nodes) >= MAX_NODES:
            raise Failure("malformed_tree", "maximum node count exceeded", limit=MAX_NODES)
        try:
            role = obj.get_role()
            name = obj.get_name()
            count = obj.get_child_count()
            if not 0 <= count <= MAX_NODES - len(nodes) - len(stack) - 1:
                raise ValueError("child count exceeds traversal budget")
        except Exception as exc:
            raise Failure("malformed_tree", "invalid accessible properties", path=list(path), exception_type=type(exc).__name__)
        nodes.append({"obj": obj, "path": path, "depth": depth,
                      "role": role, "role_name": obj.get_role_name(), "name": name})
        for index in range(count):
            if time.monotonic() >= deadline:
                raise Failure("timeout", "tree traversal exceeded timeout")
            try:
                child = obj.get_child_at_index(index)
                if child is None:
                    raise ValueError("null child")
            except Exception as exc:
                raise Failure("malformed_tree", "invalid child reference",
                              path=list(path) + [index], exception_type=type(exc).__name__)
            stack.append((child, path + (index,), depth + 1))
    return nodes


def state_contains(obj, state):
    try:
        return bool(obj.get_state_set().contains(state))
    except Exception as exc:
        raise Failure("malformed_tree", "invalid state set", exception_type=type(exc).__name__)


def status_text(obj):
    try:
        iface = obj.get_text_iface()
        if iface is None:
            return None
        count = iface.get_character_count()
        return iface.get_text(0, min(count, 120)) if count > 0 else ""
    except Exception as exc:
        raise Failure("malformed_tree", "invalid status text interface", exception_type=type(exc).__name__)


def build_snapshot(app, nodes, pid):
    groups = [node for node in nodes if node["name"] == "Kommunikationstafel" and node["role"] == Atspi.Role.PANEL]
    if not groups:
        raise Failure("contract_violation", "communication group not found")
    if len(groups) != 1:
        raise Failure("ambiguous_tree", "multiple communication groups found", count=len(groups))
    group = groups[0]
    prefix = group["path"]
    scoped = [node for node in nodes
              if len(node["path"]) > len(prefix) and node["path"][:len(prefix)] == prefix]
    button_nodes = [node for node in scoped if node["role"] == Atspi.Role.PUSH_BUTTON]
    # The two HTML live statuses are siblings of the board, not board descendants.
    status_nodes = [node for node in nodes if node["role"] == Atspi.Role.STATUS_BAR]
    buttons = []
    for node in button_nodes:
        obj = node["obj"]
        buttons.append({
            "path": list(node["path"]),
            "name": node["name"],
            "role": node["role_name"],
            "focusable": state_contains(obj, Atspi.StateType.FOCUSABLE),
            "focused": state_contains(obj, Atspi.StateType.FOCUSED),
            "enabled": state_contains(obj, Atspi.StateType.ENABLED),
        })
    statuses = []
    for node in status_nodes:
        status_path = node["path"]
        static_text = []
        for child in nodes:
            path = child["path"]
            if (len(path) > len(status_path) and path[:len(status_path)] == status_path
                    and child["role"] == Atspi.Role.STATIC):
                static_text.append({"name": child["name"], "text": status_text(child["obj"])})
        statuses.append({
            "path": list(node["path"]),
            "role": node["role_name"],
            "name": node["name"],
            "text": status_text(node["obj"]),
            "html_id": (node["obj"].get_attributes() or {}).get("id"),
            "static_text": static_text,
        })
    focused = [button for button in buttons if button["focused"]]
    focusable_names = [button["name"] for button in buttons if button["focusable"]]
    core_names = [button["name"] for button in buttons if button["name"] in CORE]
    infrastructure = {}
    for node in scoped:
        if node not in button_nodes and node not in status_nodes:
            infrastructure[node["role_name"]] = infrastructure.get(node["role_name"], 0) + 1
    snapshot = {
        "pid": pid,
        "app": {"role": "application", "pid": application_pid(app)},
        "board": {
            "name": group["name"],
            "role": group["role_name"],
            "path": list(group["path"]),
            "button_count": len(buttons),
            "buttons": buttons,
            "core_buttons": core_names,
            "focusable_buttons": focusable_names,
            "focused_board_button_candidates": focused,
            "status_candidates": statuses,
            "infrastructure_by_role": infrastructure,
        },
    }
    if len(buttons) != len(EXPECTED) or {b["name"] for b in buttons} != EXPECTED:
        raise Failure("contract_violation", "communication group does not expose the exact unique button set",
                      button_count=len(buttons), snapshot=snapshot)
    if sorted(core_names) != sorted(CORE):
        raise Failure("contract_violation", "core button set is incomplete or duplicated",
                      core_buttons=core_names, snapshot=snapshot)
    if not set(CORE).issubset(focusable_names):
        raise Failure("contract_violation", "all four core buttons must be focusable",
                      focusable_buttons=focusable_names, snapshot=snapshot)
    return snapshot


def main():
    parser = argparse.ArgumentParser(description="Bounded native AT-SPI PhairCom input adapter")
    parser.add_argument("pid", type=int)
    parser.add_argument("timeout", nargs="?", type=float, default=10.0)
    args = parser.parse_args()
    if args.pid <= 0:
        parser.error("PID must be positive")
    if not 0 < args.timeout <= 10:
        parser.error("timeout must be greater than 0 and at most 10 seconds")
    try:
        try:
            Atspi.set_timeout(750, 1500)
            if Atspi.init() not in (0, 1):
                raise RuntimeError("AT-SPI initialization failed")
        except Exception as exc:
            raise Failure("gi_unavailable", "AT-SPI initialization failed", exception_type=type(exc).__name__)
        deadline = time.monotonic() + args.timeout
        app = select_application(args.pid, deadline)
        nodes = traverse(app, deadline)
        emit(build_snapshot(app, nodes, args.pid))
    except Failure as exc:
        payload = {"error": exc.code, "detail": exc.detail, **exc.extra}
        emit(payload, 2)


if __name__ == "__main__":
    main()
