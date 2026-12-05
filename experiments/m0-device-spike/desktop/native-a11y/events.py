"""Bounded event probe for the disposable X11/DBus synthetic desktop fixture."""

from pathlib import Path
import sys
import time

from snapshot import Atspi, select_application, traverse
from gi.repository import GLib, GObject

EVENT_TYPES = (
    "object:state-changed:focused",
    "object:announcement",
    "object:text-changed:insert",
    "object:children-changed:add",
    "object:property-change:accessible-name",
)


def owns_ancestor(source, target):
    """Match the pinned live object, not its name, process or event text."""
    for _ in range(12):
        if source is None:
            return False
        if source == target:
            return True
        source = source.get_parent()
    return False


def added_child_result(payload, status):
    if isinstance(payload, GObject.Value):
        payload = payload.get_value()
    if not isinstance(payload, Atspi.Accessible):
        return "OBJECT_UNAVAILABLE"
    try:
        # The exact event child must stay in the pinned live region. A matching
        # string, same-named sibling, and the activated board button are not evidence.
        if payload == status or not owns_ancestor(payload, status):
            return "OUT_OF_SCOPE_OR_DEFUNCT"
        role = payload.get_role()
        if role not in (Atspi.Role.STATIC, Atspi.Role.TEXT, Atspi.Role.LABEL):
            return "NON_TEXT_ROLE"
        values = {payload.get_name() or ""}
        iface = payload.get_text_iface()
        if iface is not None:
            count = iface.get_character_count()
            if count > 32:
                return "UNEXPECTED_TEXT"
            if count > 0:
                values.add(iface.get_text(0, count) or "")
        values.discard("")
        if not values:
            return "EMPTY_TEXT"
        return "EXACT_TEXT" if values == {"Nein"} else "UNEXPECTED_TEXT"
    except Exception:
        return "DEFUNCT_OR_UNREADABLE"


def main():
    pid = int(sys.argv[1])
    ready, enter, stop = map(Path, sys.argv[2:])
    if pid <= 0 or Atspi.init() not in (0, 1):
        raise RuntimeError("AT-SPI event probe could not initialize")
    Atspi.set_timeout(750, 1500)
    deadline = time.monotonic() + 5
    app = select_application(pid, deadline)
    nodes = traverse(app, deadline)
    targets = [
        n["obj"] for n in nodes
        if n["role"] == Atspi.Role.STATUS_BAR
        and (n["obj"].get_attributes() or {}).get("id") == "utterance"
    ]
    boards = [
        n for n in nodes if n["role"] == Atspi.Role.PANEL and n["name"] == "Kommunikationstafel"
    ]
    if len(targets) != 1 or len(boards) != 1:
        raise RuntimeError("ambiguous app status or board")
    path = boards[0]["path"]
    focus_targets = [
        n["obj"] for n in nodes
        if n["role"] == Atspi.Role.PUSH_BUTTON and n["name"] == "Nein"
        and n["path"][:len(path)] == path and len(n["path"]) > len(path)
    ]
    if len(focus_targets) != 1:
        raise RuntimeError("ambiguous focus control")

    control = False
    announced = False
    kinds = set()
    child_results = set()
    callback_failed = False

    def on_event(event, *_):
        nonlocal control, announced, callback_failed
        try:
            kind = event.type
            if (kind == EVENT_TYPES[0] and event.detail1 == 1
                    and event.source == focus_targets[0] and not enter.exists()):
                control = True
                return
            if kind not in EVENT_TYPES[1:] or not enter.exists():
                return
            if not owns_ancestor(event.source, targets[0]):
                return
            kinds.add(kind)
            # Inspect only the bounded synthetic value, never log event data.
            announced |= kind == "object:announcement" and event.any_data == "Nein"
            if kind == "object:children-changed:add" and len(child_results) < 8:
                child_results.add(added_child_result(event.any_data, targets[0]))
        except Exception:
            callback_failed = True

    loop = GLib.MainLoop()

    def check_stop():
        if stop.exists():
            loop.quit()
            return False
        return True

    listener = Atspi.EventListener.new(on_event)
    registered = []
    try:
        for kind in EVENT_TYPES:
            if listener.register(kind):
                registered.append(kind)
            else:
                raise RuntimeError("AT-SPI event registration failed")
        ready.touch(exist_ok=False)
        GLib.timeout_add(70, check_stop)
        GLib.timeout_add_seconds(14, lambda: (loop.quit(), False)[1])
        loop.run()
    finally:
        for kind in registered:
            listener.deregister(kind)

    print("PHAIRCOM_M0_AX_EVENT_CONTROL:" + ("PASS" if control else "NOT_RUN"))
    print("PHAIRCOM_M0_AX_EVENT_RESULT:" + (
        "UNVERIFIED" if callback_failed or not control else
        "ANNOUNCEMENT_PAYLOAD_MATCH" if announced else
        "SCOPED_CHANGE_ONLY" if kinds else "NONE_OBSERVED"
    ))
    print("PHAIRCOM_M0_AX_EVENT_KINDS:" + ",".join(sorted(kinds)))
    print("PHAIRCOM_M0_AX_EVENT_CHILD:" + (
        ",".join(sorted(child_results)) if control and not callback_failed and child_results
        else "UNVERIFIED" if not control or callback_failed else "NO_CHILD_EVENT"
    ))


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print("PHAIRCOM_M0_AX_EVENT_CONTROL:NOT_RUN")
        print("PHAIRCOM_M0_AX_EVENT_SETUP_ERROR:" + type(error).__name__)
        raise SystemExit(2)
