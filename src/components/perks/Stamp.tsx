import { Fragment } from "react";

// Each word stays whole, so a long label wraps between words, never inside one.
export default function Stamp({ label }: { label: string }) {
  return (
    <span className={`gl-stamp${label.length > 10 ? " gl-stamp--long" : ""}`}>
      {label.split(" ").map((word, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span className="gl-stamp-w">{word}</span>
        </Fragment>
      ))}
    </span>
  );
}
