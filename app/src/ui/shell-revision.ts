/**
 * The rules of the shell of the profile (REL-07).
 *
 * Every build writes its revision into the page, so the page itself names
 * the release that is really in use. The rules answer three questions:
 *
 * - Which revision does a document carry?
 * - Is a document a complete shell that can start the profile?
 * - How is a revision written down for a person?
 *
 * The service worker (public/sw.js) holds the same rules, because the
 * browser reads that file as it is. The unit tests cover this module, the
 * browser checks cover the worker.
 *
 * Plain data only: no runtime dependency, no network, no DOM.
 */

/** The name of the meta tag that carries the revision of the build. */
export const REVISION_META_NAME = "phaircom-revision";

/** The markers a document has to hold to be a complete shell. */
export const SHELL_MARKERS: readonly string[] = ['id="board-grid"', 'id="status-line"'];

/**
 * The revision of a build, or null when the document names none.
 *
 * The meta tag of the build is the first choice. The marker of the published
 * demo is the second one, because the demo writes it into the page.
 */
export function revisionOfHtml(html: string): string | null {
  const meta = /<meta[^>]*name="phaircom-revision"[^>]*content="([^"]*)"/i.exec(html);
  const named = (meta?.[1] ?? "").trim();
  if (named.length > 0) {
    return named;
  }
  const marked = /phaircom-commit:\s*([0-9a-fA-F]{7,40})/.exec(html)?.[1] ?? "";
  return marked.length > 0 ? marked : null;
}

/** True when the document holds the markers of the application. */
export function isCompleteShell(html: string): boolean {
  return SHELL_MARKERS.every((marker) => html.includes(marker));
}

/**
 * True when the shell can start the profile.
 *
 * A shell without the revision cannot be told apart from another build, so
 * it may not replace the last usable shell.
 */
export function isUsableShell(html: string): boolean {
  return isCompleteShell(html) && revisionOfHtml(html) !== null;
}

/** The short form of a revision, as the demo writes it down. */
export function shortRevision(revision: string | null): string | null {
  const value = (revision ?? "").trim();
  return value.length > 0 ? value.slice(0, 7) : null;
}
