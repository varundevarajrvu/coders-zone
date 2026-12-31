import { problems } from "@/lib/problems";

export default function Home() {
  return (
    <main>
      <h1>Coder&apos;s Zone</h1>
      <ul>
        {problems.map((p) => (
          <li key={p.slug}>
            <a href={`/problems/${p.slug}/`}>{p.title}</a>
          </li>
        ))}
      </ul>
    </main>
  );
}
