import type { Problem } from "./problems.ts";

export const warmups: Problem[] = [
  {
    slug: "sum-two-numbers",
    title: "Sum of two numbers",
    difficulty: "Easy",
    topic: "reading input",
    blurb: "Read two whole numbers and print their sum.",
    statement:
      "Read two whole numbers and print their sum.\n\nInput: `a b` on one line.",
    starter: String.raw`a, b = map(int, input().split())
# print the sum of a and b
`,
    solution: {
      python: String.raw`a, b = map(int, input().split())
print(a + b)
`,
      c: String.raw`#include <stdio.h>
int main() {
    int a, b;
    scanf("%d %d", &a, &b);
    printf("%d\n", a + b);
    return 0;
}
`,
      cpp: String.raw`#include <iostream>
using namespace std;
int main() {
    int a, b;
    cin >> a >> b;
    cout << a + b << endl;
    return 0;
}
`,
      java: String.raw`import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt(), b = sc.nextInt();
        System.out.println(a + b);
    }
}
`,
    },
    tests: [
      { stdin: "2 3", expected: "5" },
      { stdin: "10 20", expected: "30" },
      { stdin: "-4 9", expected: "5" },
      { stdin: "0 0", expected: "0" },
      { stdin: "1000000 -1", expected: "999999" },
    ],
    idea:
      "Read, compute, print. Every later problem has this shape, so get used to how your language turns a line of text into numbers.",
    trap:
      "`input()` gives you text. Adding two pieces of text joins them, so `2 3` would print `23` unless you turn them into numbers first.",
    cost: "The same small amount of work whatever the numbers are.",
  },
  {
    slug: "fizzbuzz",
    title: "FizzBuzz",
    difficulty: "Easy",
    topic: "loops and conditions",
    blurb: "Count from 1 to n, with words in place of the multiples of 3 and 5.",
    statement:
      "Count from 1 to `n`, printing one line for each number. Print `Fizz` if the number divides by 3, `Buzz` if it divides by 5, `FizzBuzz` if it divides by both, and the number itself otherwise.\n\nInput: `n`.",
    starter: String.raw`n = int(input())
# print one line for each number from 1 to n
`,
    solution: {
      python: String.raw`n = int(input())
for i in range(1, n + 1):
    if i % 15 == 0:
        print("FizzBuzz")
    elif i % 3 == 0:
        print("Fizz")
    elif i % 5 == 0:
        print("Buzz")
    else:
        print(i)
`,
      c: String.raw`#include <stdio.h>
int main() {
    int n; scanf("%d", &n);
    for (int i = 1; i <= n; i++) {
        if (i % 15 == 0) printf("FizzBuzz\n");
        else if (i % 3 == 0) printf("Fizz\n");
        else if (i % 5 == 0) printf("Buzz\n");
        else printf("%d\n", i);
    }
    return 0;
}
`,
      cpp: String.raw`#include <iostream>
using namespace std;
int main() {
    int n; cin >> n;
    for (int i = 1; i <= n; i++) {
        if (i % 15 == 0) cout << "FizzBuzz\n";
        else if (i % 3 == 0) cout << "Fizz\n";
        else if (i % 5 == 0) cout << "Buzz\n";
        else cout << i << "\n";
    }
    return 0;
}
`,
      java: String.raw`import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        for (int i = 1; i <= n; i++) {
            if (i % 15 == 0) System.out.println("FizzBuzz");
            else if (i % 3 == 0) System.out.println("Fizz");
            else if (i % 5 == 0) System.out.println("Buzz");
            else System.out.println(i);
        }
    }
}
`,
    },
    tests: [
      { stdin: "5", expected: "1\n2\nFizz\n4\nBuzz" },
      { stdin: "15", expected: "1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz" },
      { stdin: "3", expected: "1\n2\nFizz" },
      { stdin: "1", expected: "1" },
      { stdin: "6", expected: "1\n2\nFizz\n4\nBuzz\nFizz" },
    ],
    idea:
      "Test the most specific case first. A number that divides by both 3 and 5 divides by 15, so check 15 before either one alone.",
    trap:
      "If you check 3 first, 15 prints `Fizz` and the check for both never runs.",
    cost: "One pass from 1 to `n`, and no extra memory.",
  },
  {
    slug: "max-of-array",
    title: "Largest number",
    difficulty: "Easy",
    topic: "lists",
    blurb: "Read a list of numbers and print the largest.",
    statement:
      "Read `n` whole numbers and print the largest one.\n\nInput: `n`, then `n` numbers on the next line.",
    starter: String.raw`n = int(input())
nums = list(map(int, input().split()))
# print the largest number in nums
`,
    solution: {
      python: String.raw`n = int(input())
nums = list(map(int, input().split()))
print(max(nums))
`,
      c: String.raw`#include <stdio.h>
int main() {
    int n; scanf("%d", &n);
    int x, best = 0;
    for (int i = 0; i < n; i++) {
        scanf("%d", &x);
        if (i == 0 || x > best) best = x;
    }
    printf("%d\n", best);
    return 0;
}
`,
      cpp: String.raw`#include <iostream>
using namespace std;
int main() {
    int n; cin >> n;
    int x, best = 0;
    for (int i = 0; i < n; i++) {
        cin >> x;
        if (i == 0 || x > best) best = x;
    }
    cout << best << endl;
    return 0;
}
`,
      java: String.raw`import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int best = 0;
        for (int i = 0; i < n; i++) {
            int x = sc.nextInt();
            if (i == 0 || x > best) best = x;
        }
        System.out.println(best);
    }
}
`,
    },
    tests: [
      { stdin: "5\n3 7 2 9 4", expected: "9" },
      { stdin: "1\n42", expected: "42" },
      { stdin: "4\n-5 -2 -9 -1", expected: "-1" },
      { stdin: "3\n10 10 10", expected: "10" },
      { stdin: "6\n1 2 3 4 5 6", expected: "6" },
    ],
    idea:
      "Keep the best value seen so far and compare each new one with it. Python's `max` does the same walk for you.",
    trap:
      "Starting the best value at 0 breaks when every number is negative. Start from the first number instead.",
    cost: "One comparison for each number.",
  },
  {
    slug: "reverse-string",
    title: "Reverse a word",
    difficulty: "Easy",
    topic: "strings",
    blurb: "Read a word and print it backwards.",
    statement:
      "Read one word, with no spaces, and print it backwards.\n\nInput: the word.",
    starter: String.raw`s = input()
# print s backwards
`,
    solution: {
      python: String.raw`s = input()
print(s[::-1])
`,
      c: String.raw`#include <stdio.h>
#include <string.h>
int main() {
    char s[1001];
    scanf("%s", s);
    for (int i = strlen(s) - 1; i >= 0; i--) putchar(s[i]);
    putchar('\n');
    return 0;
}
`,
      cpp: String.raw`#include <iostream>
#include <algorithm>
using namespace std;
int main() {
    string s; cin >> s;
    reverse(s.begin(), s.end());
    cout << s << endl;
    return 0;
}
`,
      java: String.raw`import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        String s = new Scanner(System.in).next();
        System.out.println(new StringBuilder(s).reverse().toString());
    }
}
`,
    },
    tests: [
      { stdin: "hello", expected: "olleh" },
      { stdin: "abc", expected: "cba" },
      { stdin: "racecar", expected: "racecar" },
      { stdin: "a", expected: "a" },
      { stdin: "Coder9", expected: "9redoC" },
    ],
    idea:
      "Read the letters from the last one to the first. The slice `s[::-1]` does this in Python, and the C version shows the loop behind it.",
    trap:
      "In a word of `n` letters the last one is at index `n - 1`. A loop that starts at `n` reads past the end.",
    cost: "One step for each letter.",
  },
  {
    slug: "count-vowels",
    title: "Count the vowels",
    difficulty: "Easy",
    topic: "strings",
    blurb: "Count how many letters of a word are vowels.",
    statement:
      "Read one lowercase word and print how many of its letters are vowels: a, e, i, o or u.\n\nInput: the word.",
    starter: String.raw`s = input()
# print how many vowels are in s
`,
    solution: {
      python: String.raw`s = input()
print(sum(1 for c in s if c in "aeiou"))
`,
      c: String.raw`#include <stdio.h>
int main() {
    char s[1001];
    scanf("%s", s);
    int count = 0;
    for (int i = 0; s[i]; i++)
        if (s[i]=='a'||s[i]=='e'||s[i]=='i'||s[i]=='o'||s[i]=='u') count++;
    printf("%d\n", count);
    return 0;
}
`,
      cpp: String.raw`#include <iostream>
using namespace std;
int main() {
    string s; cin >> s;
    int count = 0;
    for (char c : s) if (c=='a'||c=='e'||c=='i'||c=='o'||c=='u') count++;
    cout << count << endl;
    return 0;
}
`,
      java: String.raw`import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        String s = new Scanner(System.in).next();
        int count = 0;
        for (char c : s.toCharArray()) if ("aeiou".indexOf(c) >= 0) count++;
        System.out.println(count);
    }
}
`,
    },
    tests: [
      { stdin: "hello", expected: "2" },
      { stdin: "sky", expected: "0" },
      { stdin: "education", expected: "5" },
      { stdin: "aeiou", expected: "5" },
      { stdin: "rhythm", expected: "0" },
    ],
    idea:
      "Walk through the letters once and add one each time the letter is in `aeiou`.",
    trap:
      "In Python, `c == \"a\" or \"e\"` is always true, because a non-empty string counts as true. Use `c in \"aeiou\"`.",
    cost: "One look at each letter, and one counter.",
  },
  {
    slug: "factorial",
    title: "Factorial",
    difficulty: "Easy",
    topic: "loops",
    blurb: "Multiply the whole numbers from 1 to n.",
    statement:
      "Print the product of every whole number from 1 to `n`. For 0 the answer is 1. `n` is between 0 and 20.\n\nInput: `n`.",
    starter: String.raw`n = int(input())
# print 1 x 2 x ... x n
`,
    solution: {
      python: String.raw`n = int(input())
f = 1
for i in range(2, n + 1):
    f *= i
print(f)
`,
      c: String.raw`#include <stdio.h>
int main() {
    int n; scanf("%d", &n);
    long long f = 1;
    for (int i = 2; i <= n; i++) f *= i;
    printf("%lld\n", f);
    return 0;
}
`,
      cpp: String.raw`#include <iostream>
using namespace std;
int main() {
    int n; cin >> n;
    long long f = 1;
    for (int i = 2; i <= n; i++) f *= i;
    cout << f << endl;
    return 0;
}
`,
      java: String.raw`import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        long f = 1;
        for (int i = 2; i <= n; i++) f *= i;
        System.out.println(f);
    }
}
`,
    },
    tests: [
      { stdin: "5", expected: "120" },
      { stdin: "0", expected: "1" },
      { stdin: "10", expected: "3628800" },
      { stdin: "1", expected: "1" },
      { stdin: "20", expected: "2432902008176640000" },
    ],
    idea:
      "Start at 1 and multiply by each number in turn. Starting at 1 also gives the right answer for 0, because the loop never runs.",
    trap:
      "In C, C++ and Java a 32-bit `int` overflows from 13 on. Use a 64-bit type, which is enough up to 20.",
    cost: "One multiplication for each number up to `n`.",
  },
];
