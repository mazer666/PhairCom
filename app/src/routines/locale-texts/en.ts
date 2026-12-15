/**
 * The English texts of the starter content of the templates (EDU-02).
 *
 * The texts follow the German base step by step, so the order of every
 * routine stays the same in every language.
 */

import type { LocaleTexts } from "./types.js";

/** The English texts of the eleven blueprints of the four templates. */
export const EN_TEXTS: LocaleTexts = {
  "template.communication.ich-moechte": {
    title: "I want",
    steps: [
      { text: "I want that" },
      { text: "I want more" },
      { text: "I want less" },
      { text: "I want it different" },
    ],
  },
  "template.communication.bitte": {
    title: "Please",
    steps: [
      { text: "Please help me" },
      { text: "Please wait" },
      { text: "Please speak slower" },
      { text: "Please repeat" },
    ],
  },
  "template.communication.aussage": {
    title: "My message",
    steps: [
      { text: "No" },
      { text: "Thank you" },
      { text: "I like it" },
      { text: "I mean it differently" },
    ],
  },
  "template.now-next.jetzt-danach": {
    title: "Now\u2013Next",
    steps: [
      { text: "I eat", prefix: "Now" },
      { text: "I tidy up", prefix: "Then" },
      { text: "I go out", prefix: "Now" },
      { text: "I come back", prefix: "Then" },
    ],
  },
  "template.now-next.jetzt-danach-kurz": {
    title: "Now\u2013Next, short",
    steps: [
      { text: "I wash myself", prefix: "Now" },
      { text: "I get dressed", prefix: "Then" },
    ],
  },
  "template.now-next.aussage": {
    title: "Now\u2013Next, my message",
    steps: [
      { text: "No", prefix: "Now" },
      { text: "Please help me", prefix: "Then" },
      { text: "I like it", prefix: "Now" },
      { text: "I want more", prefix: "Then" },
      { text: "I mean it differently", prefix: "Now" },
    ],
  },
  "template.visual-daily-schedule.morgen": {
    title: "Morning",
    steps: [
      { text: "Get up" },
      { text: "Brush my teeth" },
      { text: "Get dressed" },
      { text: "Eat breakfast" },
    ],
  },
  "template.visual-daily-schedule.abend": {
    title: "Evening",
    steps: [
      { text: "Tidy up" },
      { text: "Brush my teeth" },
      { text: "Put on my pyjamas" },
    ],
    appended: { text: "Go to bed" },
  },
  "template.visual-daily-schedule.haende-waschen": {
    title: "Washing hands",
    steps: [
      { text: "Wet my hands" },
      { text: "Take soap" },
      { text: "Soap my hands" },
      { text: "Rinse" },
      { text: "Dry my hands" },
    ],
  },
  "template.visual-daily-schedule.aussage": {
    title: "My message during the day",
    steps: [
      { text: "No" },
      { text: "Please help me" },
      { text: "I like it" },
      { text: "I want more" },
      { text: "I mean it differently" },
    ],
  },
  "template.choice-board.auswahltafel": {
    title: "Choice board",
    steps: [
      { text: "Yes" },
      { text: "Thank you" },
      { text: "I want" },
      { text: "Please" },
      { text: "Finished" },
      { text: "I mean it differently" },
    ],
  },
};
