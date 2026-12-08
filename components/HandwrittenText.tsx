import type { CSSProperties } from "react";

type Props = {
  text: string;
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
  startDelayMs = 250,
  stepMs = 85,
  strokeMs = 140,
  pauseMs = 350,
}: Props) {
  const chars = Array.from(text);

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
            className="handwriting-char"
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
