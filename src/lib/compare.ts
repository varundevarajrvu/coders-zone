/** Output as it is compared: spaces at line ends and blank lines at the end don't count. */
export function norm(s: string): string {
  return s
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.replace(/\s+$/, ""))
    .join("\n")
    .replace(/\n+$/, "");
}

export const same = (a: string, b: string) => norm(a) === norm(b);
