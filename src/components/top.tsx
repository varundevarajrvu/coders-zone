import { MotionButton } from "./motion";

export function Top() {
  return (
    <header className="top">
      <b>
        <a href="/">Coder&apos;s Zone</a>
      </b>
      <a href="/#problems">Problems</a>
      <a className="opt" href="/#how">
        How it works
      </a>
      <a className="opt" href="https://github.com/varundevarajrvu/coders-zone">
        GitHub
      </a>
      <MotionButton />
    </header>
  );
}
