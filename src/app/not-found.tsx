import { Top } from "@/components/top";

export default function NotFound() {
  return (
    <>
      <Top />
      <main className="list">
        <h1>There is no page here.</h1>
        <p>
          <a href="/#problems">See the twelve problems</a>
        </p>
      </main>
    </>
  );
}
