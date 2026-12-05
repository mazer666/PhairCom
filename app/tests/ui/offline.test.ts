import assert from "node:assert/strict";
import { test } from "node:test";
import {
  OFFLINE_NOTICES,
  OFFLINE_READY_CONFIRMATION,
  offlineState,
  isShellCached,
  registerOfflineSupport,
  registerServiceWorker,
} from "../../src/ui/offline.js";
import type {
  OfflineStatus,
  RegistrationLike,
  ServiceWorkerNavigatorLike,
  ShellEntry,
} from "../../src/ui/offline.js";

function registration(overrides: Partial<RegistrationLike> = {}): RegistrationLike {
  return {
    active: { state: "activated" },
    installing: null,
    waiting: null,
    ...overrides,
  };
}

function shellEntries(): ShellEntry[] {
  return [
    { url: "/", cached: true },
    { url: "/manifest.webmanifest", cached: true },
  ];
}

/** Collects the reported states, so a test can inspect the whole sequence. */
function collector(): { states: OfflineStatus[]; onStatus: (status: OfflineStatus) => void } {
  const states: OfflineStatus[] = [];
  return { states, onStatus: (status) => states.push(status) };
}

test("every state has one German notice, the ready state warns about nothing", () => {
  for (const state of ["preparing", "failed", "unsupported"] as const) {
    const notice = OFFLINE_NOTICES[state];
    assert.equal(typeof notice, "string", state);
    assert.ok((notice ?? "").length > 0, state);
    assert.match(notice ?? "", /[.!?]$/, state);
  }
  assert.equal(OFFLINE_NOTICES.ready, null);
  assert.ok(OFFLINE_READY_CONFIRMATION.length > 0);
});

test("offlineState returns the state with its notice", () => {
  assert.deepEqual(offlineState("preparing"), {
    state: "preparing",
    notice: OFFLINE_NOTICES.preparing,
  });
  assert.deepEqual(offlineState("ready"), { state: "ready", notice: null });
  assert.deepEqual(offlineState("unsupported"), {
    state: "unsupported",
    notice: OFFLINE_NOTICES.unsupported,
  });
});

test("an unknown outcome is never reported as a prepared profile", () => {
  for (const input of ["unknown", null, undefined] as const) {
    const status = offlineState(input);
    assert.equal(status.state, "failed");
    assert.equal(status.notice, OFFLINE_NOTICES.failed);
  }
});

test("the shell counts as cached only when it is stored in the cache", () => {
  assert.equal(isShellCached(shellEntries()), true);
  assert.equal(isShellCached([{ url: "/", cached: false }]), false);
  assert.equal(isShellCached([]), false);
});

test("a cache entry of another origin is not the shell of the profile", () => {
  const entries: ShellEntry[] = [
    { url: "https://cdn.example/index.html", cached: true },
    { url: "//cdn.example/index.html", cached: true },
  ];
  assert.equal(isShellCached(entries), false);
});

test("a browser without service workers ends in the unsupported state", () => {
  const { states, onStatus } = collector();
  registerOfflineSupport(null, { onStatus });
  assert.equal(states.length, 1);
  assert.equal(states[0]?.state, "unsupported");
  assert.equal(states[0]?.notice, OFFLINE_NOTICES.unsupported);
});

test("an installing worker reports the preparation as running", () => {
  const { states, onStatus } = collector();
  registerOfflineSupport(
    registration({ active: null, installing: { state: "installing" } }),
    { onStatus, entries: shellEntries() },
  );
  assert.equal(states[0]?.state, "preparing");
});

test("an activated worker with a cached shell reports the prepared profile", () => {
  const { states, onStatus } = collector();
  registerOfflineSupport(registration(), { onStatus, entries: shellEntries() });
  assert.equal(states[0]?.state, "ready");
  assert.equal(states[0]?.notice, null);
});

test("an activated worker without a cached shell reports a failed preparation", () => {
  const { states, onStatus } = collector();
  registerOfflineSupport(registration(), { onStatus, entries: [{ url: "/", cached: false }] });
  assert.equal(states[0]?.state, "failed");
  assert.equal(states[0]?.notice, OFFLINE_NOTICES.failed);
});

test("a registration without an active worker reports a failed preparation", () => {
  const { states, onStatus } = collector();
  registerOfflineSupport(registration({ active: null }), { onStatus, entries: shellEntries() });
  assert.equal(states[0]?.state, "failed");
});

test("the registration reports preparing first and then the state of the worker", async () => {
  const { states, onStatus } = collector();
  const navigator: ServiceWorkerNavigatorLike = {
    register: () => Promise.resolve(registration()),
  };
  registerServiceWorker(navigator, { onStatus, entries: shellEntries() });
  assert.equal(states[0]?.state, "preparing");
  await Promise.resolve();
  assert.equal(states[1]?.state, "ready");
});

test("a refused registration reports a failed preparation", async () => {
  const { states, onStatus } = collector();
  const navigator: ServiceWorkerNavigatorLike = {
    register: () => Promise.reject(new Error("denied")),
  };
  registerServiceWorker(navigator, { onStatus, entries: shellEntries() });
  assert.equal(states[0]?.state, "preparing");
  await Promise.resolve();
  assert.equal(states[1]?.state, "failed");
});

test("a browser without the service worker API reports the unsupported state", () => {
  const { states, onStatus } = collector();
  registerServiceWorker(null, { onStatus, entries: shellEntries() });
  assert.equal(states.length, 1);
  assert.equal(states[0]?.state, "unsupported");
});
