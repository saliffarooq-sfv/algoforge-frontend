import type { SupportedLanguage } from '../types/api';

export interface LanguageOption {
  id: SupportedLanguage;
  label: string;
  monacoId: string;
  note?: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { id: 'java', label: 'Java', monacoId: 'java', note: 'Evaluator active' },
  { id: 'python', label: 'Python', monacoId: 'python' },
  { id: 'cpp', label: 'C++', monacoId: 'cpp' },
  { id: 'javascript', label: 'JavaScript', monacoId: 'javascript' },
];

export const STARTER_CODE: Record<SupportedLanguage, string> = {
  java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // Read input from stdin and print output
        if (sc.hasNextLine()) {
            String line = sc.nextLine();
            System.out.println(line);
        }
    }
}
`,
  python: `import sys

def solve():
    data = sys.stdin.read().strip()
    if data:
        print(data)

if __name__ == "__main__":
    solve()
`,
  cpp: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string line;
    if (getline(cin, line)) {
        cout << line << "\\n";
    }
    return 0;
}
`,
  javascript: `const fs = require('fs');

function solve(input) {
  console.log(input.trim());
}

const input = fs.readFileSync(0, 'utf8');
solve(input);
`,
};
