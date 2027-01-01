import { Top } from "@/components/top";
import { City } from "@/components/train";

export default function NotFound() {
  return (
    <main className="lost">
      <Top />
      <h1>No such stop.</h1>
      <p>The line doesn&apos;t go to this address.</p>
      <a className="pill" href="/">
        Back to the first stop
      </a>
      <City />
    </main>
  );
}
