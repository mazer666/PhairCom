/**
 * The text of a notice: the reason and the next step (LOC-03).
 *
 * A notice without a next step leaves the person without a way to continue,
 * so the two are shown together.
 */
export function noticeText(reason: string, nextStep?: string): string {
  return nextStep === undefined || nextStep === "" ? reason : reason + " " + nextStep;
}
