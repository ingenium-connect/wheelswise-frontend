import type { CSSProperties } from "react";

type Props = {
  text: string;
  // A part of the text to set apart (its last occurrence), such as one word of
  // a heading, and the classes that do it, such as a text colour.
  highlight?: string;
  highlightClassName?: string;
  // Wait before the first letter is drawn.
  startDelayMs?: number;
  // Time between letters.
  stepMs?: number;
  // How long each letter takes to draw; longer than the step so they flow.
  strokeMs?: number;
  // Extra pause after a full stop, question or exclamation mark.
  pauseMs?: number;
};

// Writes the text out letter by letter, as if with a pen: each letter is drawn
// in from left to right just after the one before it. It runs in CSS (see
// .handwriting-char in globals.css), so it starts on first paint without
// waiting for JavaScript. Every letter is laid out from the start, so nothing
// below it shifts, and people who ask for reduced motion just see the text.
export function HandwrittenText({
  text,
  highlight,
  highlightClassName,
  startDelayMs = 250,
  stepMs = 85,
  strokeMs = 140,
  pauseMs = 350,
}: Props) {
  const chars = Array.from(text);

  // Where the highlighted part starts, counted in letters as `chars` is.
  const mark = highlight ? Array.from(highlight) : [];
  let markStart = -1;
  for (let i = chars.length - mark.length; mark.length && i >= 0; i--) {
    if (mark.every((char, j) => chars[i + j] === char)) {
      markStart = i;
      break;
    }
  }
  const isMarked = (i: number) =>
    markStart >= 0 && i >= markStart && i < markStart + mark.length;

  let at = startDelayMs;
  const delays = chars.map((char) => {
    const delay = at;
    at += stepMs + (/[.!?]/.test(char) ? pauseMs : 0);
    return delay;
  });

  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {chars.map((char, i) => (
          <span
            key={i}
            className={
              isMarked(i) && highlightClassName
                ? `handwriting-char ${highlightClassName}`
                : "handwriting-char"
            }
            style={
              {
                "--write-delay": `${delays[i]}ms`,
                "--write-duration": `${strokeMs}ms`,
              } as CSSProperties
            }
          >
            {char}
          </span>
        ))}
      </span>
    </>
  );
}
