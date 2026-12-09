/**
 * The export of a board as an OBF file or as an OBZ package (INT-02).
 *
 * The module owns the two buttons of the interface and the notice after the
 * file is written. The file itself is built by the exchange module, which
 * knows the profile of this project; the interface only decides where the
 * bytes go and what the person is told (INT-03).
 *
 * The report of the fields that the format cannot carry is shown with the
 * notice, so that nothing is dropped silently (INT-02, INT-03).
 */

import type { Board } from "../core/types.js";
import { writeObzFile, writeObfFile } from "../exchange/obf/index.js";
import type { UnsupportedFieldReport } from "../exchange/obf/index.js";
import { exportNotice } from "./export-notice.js";
import { downloadFile } from "./package-transfer.js";
import { text } from "./texts.js";

/** What the export of a board needs from the application. */
export interface ObfExportDeps {
  /** The boards of the installation. */
  boards(): readonly Board[];
  /** The board that is shown. */
  currentBoard(): Board | undefined;
  /** The language of the interface. */
  locale(): string;
  /** Reports a message to the person. */
  notify(message: string): void;
}

/** The lines of the report of the fields that the format cannot carry. */
function reportLines(report: UnsupportedFieldReport, locale: string): string[] {
  const english = locale.toLowerCase().startsWith("en");
  return report.entries.map((entry) => (english ? entry.messageEn : entry.message));
}

/**
 * The notice after a file was written.
 *
 * The notice names the file and every field that the format cannot carry,
 * so that the person knows what the file does not hold (INT-02, INT-03).
 */
function noticeText(
  report: UnsupportedFieldReport,
  fileName: string,
  locale: string,
  notice: string,
): string {
  const lines = [notice, text("obf.export.done", locale) + " " + fileName];
  const lost = reportLines(report, locale);
  if (lost.length > 0) {
    lines.push(text("obf.export.lost", locale), ...lost);
  }
  return lines.join("\n");
}

/** The notice of the export from the inventory of the data (PRV-02). */
function boardNotice(board: Board): string {
  const notice = exportNotice("board", {
    destination: "in die Datei, die du im Speichern-dialog auswählst",
    board,
  });
  return notice.text;
}

/**
 * Writes the board as an OBF file: one board and the pictures of its
 * symbols.
 *
 * A target to another board stays in the file as a reference; the report
 * names it (INT-02).
 */
export function exportObfFile(deps: ObfExportDeps): string {
  const board = deps.currentBoard();
  if (board === undefined) {
    return "";
  }
  const file = writeObfFile(board);
  if (file.overLimit) {
    deps.notify(text("intake.exportTooLarge", deps.locale()));
    return "";
  }
  downloadFile(file.fileName, file.bytes, "application/zip");
  deps.notify(noticeText(file.report, file.fileName, deps.locale(), boardNotice(board)));
  return file.fileName;
}

/**
 * Writes the board as an OBZ package: the board, the boards it opens and the
 * pictures of their symbols.
 *
 * A target that is not part of the package stays a reference; the report
 * names it (INT-02).
 */
export function exportObzFile(deps: ObfExportDeps): string {
  const board = deps.currentBoard();
  if (board === undefined) {
    return "";
  }
  const file = writeObzFile(board, deps.boards());
  if (file.overLimit) {
    deps.notify(text("intake.exportTooLarge", deps.locale()));
    return "";
  }
  downloadFile(file.fileName, file.bytes, "application/zip");
  deps.notify(noticeText(file.report, file.fileName, deps.locale(), boardNotice(board)));
  return file.fileName;
}
