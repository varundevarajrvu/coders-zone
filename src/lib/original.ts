import type { Problem } from "./problems.ts";

/** Written for this app. Don't copy or adapt problems from other sites. */
export const original: Problem[] = [
  {
    slug: "quiet-hours",
    title: "Quiet hours",
    difficulty: "Easy",
    topic: "loops",
    blurb: "Find the longest run of quiet hours in a hostel's noise log.",
    statement:
      "A hostel logs its noise level once an hour. An hour is quiet if the level is at or under the limit. Find the longest stretch of quiet hours in a row. Print the hour it starts, counting from 1, and how long it lasts.\n\nIf two stretches tie, take the earlier one. If no hour is quiet, print `0 0`.\n\nInput: `n limit`, then `n` noise levels.",
    starter: String.raw`n, limit = map(int, input().split())
noise = list(map(int, input().split()))
# print the hour the longest quiet stretch starts, and its length
`,
    solution: {
      python: String.raw`n, limit = map(int, input().split())
noise = list(map(int, input().split()))
best = start = run = 0
for i in range(n):
    if noise[i] <= limit:
        run += 1
        if run > best:
            best, start = run, i - run + 2
    else:
        run = 0
print(start, best)
`,
      c: String.raw`#include <stdio.h>

int main(void) {
    int n, limit;
    scanf("%d %d", &n, &limit);
    int best = 0, start = 0, run = 0;
    for (int i = 0; i < n; i++) {
        int noise;
        scanf("%d", &noise);
        if (noise <= limit) {
            run++;
            if (run > best) {
                best = run;
                start = i - run + 2;
            }
        } else {
            run = 0;
        }
    }
    printf("%d %d\n", start, best);
    return 0;
}
`,
      cpp: String.raw`#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n, limit;
    cin >> n >> limit;
    vector<int> noise(n);
    for (int &x : noise) cin >> x;
    int best = 0, start = 0, run = 0;
    for (int i = 0; i < n; i++) {
        if (noise[i] <= limit) {
            run++;
            if (run > best) {
                best = run;
                start = i - run + 2;
            }
        } else {
            run = 0;
        }
    }
    cout << start << " " << best << "\n";
    return 0;
}
`,
      java: String.raw`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt(), limit = in.nextInt();
        int best = 0, start = 0, run = 0;
        for (int i = 0; i < n; i++) {
            int noise = in.nextInt();
            if (noise <= limit) {
                run++;
                if (run > best) {
                    best = run;
                    start = i - run + 2;
                }
            } else {
                run = 0;
            }
        }
        System.out.println(start + " " + best);
    }
}
`,
    },
    tests: [
      { stdin: "8 40\n55 38 35 62 30 28 33 39", expected: "5 4" },
      { stdin: "5 50\n60 45 70 48 90", expected: "2 1" },
      { stdin: "4 10\n20 30 40 50", expected: "0 0" },
      { stdin: "6 40\n10 20 50 10 20 60", expected: "1 2" },
      { stdin: "3 40\n40 40 40", expected: "1 3" },
      { stdin: "1 5\n5", expected: "1 1" },
    ],
    idea:
      "Count the current quiet stretch as you go, and compare it with the best one every time it grows. A noisy hour sets the count back to 0.",
    trap: "Comparing only when a stretch breaks misses one that runs to the last hour.",
    cost: "One pass over the hours, and three numbers to remember.",
  },
  {
    slug: "metro-card",
    title: "Metro card",
    difficulty: "Easy",
    topic: "running total",
    blurb: "Follow a metro card's balance and count the fares it can't cover.",
    statement:
      "A metro card starts with a balance. Each tap either adds money, a positive number, or pays a fare, a negative one. If the balance can't cover a fare, the gate refuses it and the balance stays as it was.\n\nPrint the final balance and how many fares were refused.\n\nInput: `balance n`, then `n` taps.",
    starter: String.raw`balance, n = map(int, input().split())
taps = list(map(int, input().split()))
# print the final balance and the number of refused fares
`,
    solution: {
      python: String.raw`balance, n = map(int, input().split())
refused = 0
for tap in map(int, input().split()):
    if balance + tap < 0:
        refused += 1
    else:
        balance += tap
print(balance, refused)
`,
      c: String.raw`#include <stdio.h>

int main(void) {
    int balance, n;
    scanf("%d %d", &balance, &n);
    int refused = 0;
    for (int i = 0; i < n; i++) {
        int tap;
        scanf("%d", &tap);
        if (balance + tap < 0) {
            refused++;
        } else {
            balance += tap;
        }
    }
    printf("%d %d\n", balance, refused);
    return 0;
}
`,
      cpp: String.raw`#include <iostream>
using namespace std;

int main() {
    int balance, n;
    cin >> balance >> n;
    int refused = 0;
    for (int i = 0; i < n; i++) {
        int tap;
        cin >> tap;
        if (balance + tap < 0) {
            refused++;
        } else {
            balance += tap;
        }
    }
    cout << balance << " " << refused << "\n";
    return 0;
}
`,
      java: String.raw`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int balance = in.nextInt(), n = in.nextInt();
        int refused = 0;
        for (int i = 0; i < n; i++) {
            int tap = in.nextInt();
            if (balance + tap < 0) {
                refused++;
            } else {
                balance += tap;
            }
        }
        System.out.println(balance + " " + refused);
    }
}
`,
    },
    tests: [
      { stdin: "50 5\n-30 -30 100 -45 -60", expected: "15 1" },
      { stdin: "10 3\n-20 -20 -20", expected: "10 3" },
      { stdin: "0 1\n25", expected: "25 0" },
      { stdin: "30 2\n-30 -1", expected: "0 1" },
      { stdin: "100 4\n-40 -70 -60 5", expected: "5 1" },
    ],
    idea: "Keep one running balance. Before each tap, ask what the balance would become, and only then change it.",
    trap: "Taking the fare first and checking afterwards lets the balance go below zero.",
    cost: "One step for each tap, and two numbers to remember.",
  },
  {
    slug: "fair-split",
    title: "Fair split",
    difficulty: "Easy",
    topic: "prefix sums",
    blurb: "Split a book's chapters over two days so the pages come out as even as possible.",
    statement:
      "You have two days to read a book, and you never stop in the middle of a chapter. Choose where day one ends so that the two days are as close as possible in pages. Each day gets at least one chapter.\n\nPrint how many chapters to read on day one, and the difference in pages. If two splits tie, take the earlier one.\n\nInput: `n`, then the pages in each of the `n` chapters. `n` is at least 2.",
    starter: String.raw`n = int(input())
pages = list(map(int, input().split()))
# print the chapters to read on day one, and the difference in pages
`,
    solution: {
      python: String.raw`n = int(input())
pages = list(map(int, input().split()))
total = sum(pages)
first = 0
best_gap = best_day = None
for i in range(n - 1):
    first += pages[i]
    gap = abs(total - 2 * first)
    if best_gap is None or gap < best_gap:
        best_gap, best_day = gap, i + 1
print(best_day, best_gap)
`,
      c: String.raw`#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    scanf("%d", &n);
    int *pages = malloc(n * sizeof(int));
    int total = 0;
    for (int i = 0; i < n; i++) {
        scanf("%d", &pages[i]);
        total += pages[i];
    }
    int first = 0, best_gap = -1, best_day = 0;
    for (int i = 0; i < n - 1; i++) {
        first += pages[i];
        int gap = abs(total - 2 * first);
        if (best_gap == -1 || gap < best_gap) {
            best_gap = gap;
            best_day = i + 1;
        }
    }
    printf("%d %d\n", best_day, best_gap);
    free(pages);
    return 0;
}
`,
      cpp: String.raw`#include <cstdlib>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> pages(n);
    int total = 0;
    for (int &p : pages) {
        cin >> p;
        total += p;
    }
    int first = 0, best_gap = -1, best_day = 0;
    for (int i = 0; i < n - 1; i++) {
        first += pages[i];
        int gap = abs(total - 2 * first);
        if (best_gap == -1 || gap < best_gap) {
            best_gap = gap;
            best_day = i + 1;
        }
    }
    cout << best_day << " " << best_gap << "\n";
    return 0;
}
`,
      java: String.raw`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        int[] pages = new int[n];
        int total = 0;
        for (int i = 0; i < n; i++) {
            pages[i] = in.nextInt();
            total += pages[i];
        }
        int first = 0, bestGap = -1, bestDay = 0;
        for (int i = 0; i < n - 1; i++) {
            first += pages[i];
            int gap = Math.abs(total - 2 * first);
            if (bestGap == -1 || gap < bestGap) {
                bestGap = gap;
                bestDay = i + 1;
            }
        }
        System.out.println(bestDay + " " + bestGap);
    }
}
`,
    },
    tests: [
      { stdin: "5\n10 20 30 25 15", expected: "3 20" },
      { stdin: "4\n5 5 5 5", expected: "2 0" },
      { stdin: "2\n1 99", expected: "1 98" },
      { stdin: "3\n50 10 10", expected: "1 30" },
      { stdin: "6\n1 1 1 1 1 100", expected: "5 95" },
      { stdin: "3\n4 2 4", expected: "1 2" },
    ],
    idea:
      "Add up all the pages once. Then day two is always the total minus day one, so the gap is `total - 2 * first` without its sign.",
    trap: "Adding up both sides again for every split does the same work `n` times. One running total is enough.",
    cost: "Two passes over the chapters: one for the total and one to try each split.",
  },
  {
    slug: "two-counters",
    title: "Two counters",
    difficulty: "Medium",
    topic: "simulation",
    blurb: "Send one queue to two billing counters and find when the last person finishes.",
    statement:
      "Two billing counters open at minute 0. People wait in one queue, and the next person goes to whichever counter is free first. If both are free at the same moment, they take counter 1.\n\nPrint the minute the last person finishes, and how many people counter 1 served.\n\nInput: `n`, then the minutes each person needs, in queue order.",
    starter: String.raw`n = int(input())
queue = list(map(int, input().split()))
# print the minute the last person finishes, and how many counter 1 served
`,
    solution: {
      python: String.raw`n = int(input())
one = two = served = 0
for minutes in map(int, input().split()):
    if one <= two:
        one += minutes
        served += 1
    else:
        two += minutes
print(max(one, two), served)
`,
      c: String.raw`#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    int one = 0, two = 0, served = 0;
    for (int i = 0; i < n; i++) {
        int minutes;
        scanf("%d", &minutes);
        if (one <= two) {
            one += minutes;
            served++;
        } else {
            two += minutes;
        }
    }
    printf("%d %d\n", one > two ? one : two, served);
    return 0;
}
`,
      cpp: String.raw`#include <algorithm>
#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int one = 0, two = 0, served = 0;
    for (int i = 0; i < n; i++) {
        int minutes;
        cin >> minutes;
        if (one <= two) {
            one += minutes;
            served++;
        } else {
            two += minutes;
        }
    }
    cout << max(one, two) << " " << served << "\n";
    return 0;
}
`,
      java: String.raw`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        int one = 0, two = 0, served = 0;
        for (int i = 0; i < n; i++) {
            int minutes = in.nextInt();
            if (one <= two) {
                one += minutes;
                served++;
            } else {
                two += minutes;
            }
        }
        System.out.println(Math.max(one, two) + " " + served);
    }
}
`,
    },
    tests: [
      { stdin: "5\n4 2 3 1 5", expected: "10 3" },
      { stdin: "1\n7", expected: "7 1" },
      { stdin: "4\n3 3 3 3", expected: "6 2" },
      { stdin: "6\n10 1 1 1 1 1", expected: "10 1" },
      { stdin: "3\n1 5 1", expected: "5 2" },
    ],
    idea:
      "For each counter, remember only the minute it becomes free. The next person goes to the smaller of the two, and that minute moves on by the time they need.",
    trap: "Sending people to the two counters in turn ignores how long each one takes.",
    cost: "One step for each person, and three numbers to remember.",
  },
  {
    slug: "undo-redo",
    title: "Undo, redo",
    difficulty: "Medium",
    topic: "stacks",
    blurb: "Build the undo and redo of a tiny text editor.",
    statement:
      "An editor starts empty. `type x` adds the letter x. `undo` takes back the last letter. `redo` brings back the last letter undone. Typing clears everything that could be redone. An undo or redo with nothing to act on does nothing.\n\nPrint the final text, or `empty`.\n\nInput: `n`, then `n` commands, one on each line.",
    starter: String.raw`n = int(input())
moves = [input().split() for _ in range(n)]
# print the final text, or the word empty
`,
    solution: {
      python: String.raw`n = int(input())
text, undone = [], []
for _ in range(n):
    move = input().split()
    if move[0] == "type":
        text.append(move[1])
        undone.clear()
    elif move[0] == "undo" and text:
        undone.append(text.pop())
    elif move[0] == "redo" and undone:
        text.append(undone.pop())
print("".join(text) or "empty")
`,
      c: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    int n;
    scanf("%d", &n);
    char *text = malloc(n + 1), *undone = malloc(n + 1);
    int typed = 0, saved = 0;  /* how many letters each stack holds */
    for (int i = 0; i < n; i++) {
        char move[5];
        scanf("%4s", move);
        if (strcmp(move, "type") == 0) {
            scanf(" %c", &text[typed++]);
            saved = 0;
        } else if (strcmp(move, "undo") == 0 && typed > 0) {
            undone[saved++] = text[--typed];
        } else if (strcmp(move, "redo") == 0 && saved > 0) {
            text[typed++] = undone[--saved];
        }
    }
    text[typed] = '\0';
    printf("%s\n", typed > 0 ? text : "empty");
    free(text);
    free(undone);
    return 0;
}
`,
      cpp: String.raw`#include <iostream>
#include <string>
using namespace std;

int main() {
    int n;
    cin >> n;
    string text, undone;  // a string works as a stack of letters
    for (int i = 0; i < n; i++) {
        string move;
        cin >> move;
        if (move == "type") {
            char letter;
            cin >> letter;
            text.push_back(letter);
            undone.clear();
        } else if (move == "undo" && !text.empty()) {
            undone.push_back(text.back());
            text.pop_back();
        } else if (move == "redo" && !undone.empty()) {
            text.push_back(undone.back());
            undone.pop_back();
        }
    }
    cout << (text.empty() ? "empty" : text) << "\n";
    return 0;
}
`,
      java: String.raw`import java.util.ArrayDeque;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        StringBuilder text = new StringBuilder();
        ArrayDeque<Character> undone = new ArrayDeque<>();
        for (int i = 0; i < n; i++) {
            String move = in.next();
            int last = text.length() - 1;
            if (move.equals("type")) {
                text.append(in.next());
                undone.clear();
            } else if (move.equals("undo") && last >= 0) {
                undone.push(text.charAt(last));
                text.deleteCharAt(last);
            } else if (move.equals("redo") && !undone.isEmpty()) {
                text.append(undone.pop());
            }
        }
        System.out.println(text.length() > 0 ? text : "empty");
    }
}
`,
    },
    tests: [
      { stdin: "6\ntype a\ntype b\nundo\ntype c\nredo\ntype d", expected: "acd" },
      { stdin: "5\ntype x\ntype y\nundo\nundo\nredo", expected: "x" },
      { stdin: "2\nundo\nredo", expected: "empty" },
      { stdin: "3\ntype q\nundo\nundo", expected: "empty" },
      { stdin: "7\ntype a\ntype b\ntype c\nundo\nundo\nredo\nredo", expected: "abc" },
    ],
    idea:
      "Use two stacks: the letters on the page, and the letters taken back. Undo moves one letter across, and redo moves it back.",
    trap: "Forgetting to clear the redo stack after typing brings back letters that should be gone.",
    cost: "A small amount of work for each command, and at most one saved letter for each command.",
  },
  {
    slug: "next-bus",
    title: "Next bus",
    difficulty: "Medium",
    topic: "binary search",
    blurb: "Find how long each person waits for the next bus, without walking the whole timetable.",
    statement:
      "Buses leave a stop at the minutes given, in order. For each person, print how many minutes they wait for the next bus, or `-1` if none is left. A bus that leaves in the very minute they arrive counts.\n\nThere can be many people, so don't walk the whole list for each one.\n\nInput: `n q`, then `n` departure minutes in order, then `q` arrival minutes.",
    starter: String.raw`n, q = map(int, input().split())
buses = list(map(int, input().split()))
people = list(map(int, input().split()))
# print each person's wait on its own line, or -1 if no bus is left
`,
    solution: {
      python: String.raw`n, q = map(int, input().split())
buses = list(map(int, input().split()))
for you in map(int, input().split()):
    low, high = 0, n
    while low < high:
        mid = (low + high) // 2
        if buses[mid] >= you:
            high = mid
        else:
            low = mid + 1
    print(buses[low] - you if low < n else -1)
`,
      c: String.raw`#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, q;
    scanf("%d %d", &n, &q);
    int *buses = malloc(n * sizeof(int));
    for (int i = 0; i < n; i++) scanf("%d", &buses[i]);
    for (int i = 0; i < q; i++) {
        int you;
        scanf("%d", &you);
        int low = 0, high = n;
        while (low < high) {
            int mid = low + (high - low) / 2;
            if (buses[mid] >= you) {
                high = mid;
            } else {
                low = mid + 1;
            }
        }
        printf("%d\n", low < n ? buses[low] - you : -1);
    }
    free(buses);
    return 0;
}
`,
      cpp: String.raw`#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n, q;
    cin >> n >> q;
    vector<int> buses(n);
    for (int &b : buses) cin >> b;
    for (int i = 0; i < q; i++) {
        int you;
        cin >> you;
        int low = 0, high = n;
        while (low < high) {
            int mid = low + (high - low) / 2;
            if (buses[mid] >= you) {
                high = mid;
            } else {
                low = mid + 1;
            }
        }
        cout << (low < n ? buses[low] - you : -1) << "\n";
    }
    return 0;
}
`,
      java: String.raw`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt(), q = in.nextInt();
        int[] buses = new int[n];
        for (int i = 0; i < n; i++) buses[i] = in.nextInt();
        for (int i = 0; i < q; i++) {
            int you = in.nextInt();
            int low = 0, high = n;
            while (low < high) {
                int mid = low + (high - low) / 2;
                if (buses[mid] >= you) {
                    high = mid;
                } else {
                    low = mid + 1;
                }
            }
            System.out.println(low < n ? buses[low] - you : -1);
        }
    }
}
`,
    },
    tests: [
      { stdin: "4 3\n10 25 40 60\n12 40 61", expected: "13\n0\n-1" },
      { stdin: "1 2\n5\n5 6", expected: "0\n-1" },
      { stdin: "5 4\n1 2 3 4 5\n0 1 5 9", expected: "1\n0\n0\n-1" },
      { stdin: "6 2\n7 7 7 30 30 90\n7 8", expected: "0\n22" },
      { stdin: "2 1\n100 200\n150", expected: "50" },
    ],
    idea:
      "The buses are in order, so look at the middle one. If it leaves before you arrive, drop it and everything earlier. If not, keep it and drop everything later.",
    trap: "Asking for a bus strictly after the arrival misses the one leaving that minute.",
    cost: "Each person halves the list until one bus is left: about 10 looks for 1,000 buses.",
  },
];
