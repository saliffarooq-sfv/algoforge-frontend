import type { Problem, Submission } from '../types/api';

export const INITIAL_MOCK_PROBLEMS: Problem[] = [
  {
    _id: 'prob-two-sum',
    title: 'Two Sum',
    difficulty: 'easy',
    description: `Given an integer \`n\`, an array of \`n\` integers \`nums\`, and an integer \`target\`, print the **0-based indices** of the two numbers such that they add up to \`target\`.

You may assume that each input has **exactly one solution**, and you may not use the same element twice.

### Input Format
- First line: integer \`n\`
- Second line: \`n\` space-separated integers
- Third line: integer \`target\`

### Output Format
- Two space-separated indices \`i j\` with \`i < j\`.

### Constraints
- \`2 <= n <= 10^4\`
- \`-10^9 <= nums[i], target <= 10^9\``,
    testCases: [
      { input: '4\n2 7 11 15\n9', output: '0 1' },
      { input: '3\n3 2 4\n6', output: '1 2' },
    ],
    editorial: `### Hash Map Approach — O(n) Time, O(n) Space

Iterate through \`nums\` while storing each value's index in a hash map. For each \`nums[i]\`, check if \`target - nums[i]\` already exists in the map.

\`\`\`java
Map<Integer, Integer> seen = new HashMap<>();
for (int i = 0; i < n; i++) {
    int need = target - nums[i];
    if (seen.containsKey(need)) {
        System.out.println(seen.get(need) + " " + i);
        return;
    }
    seen.put(nums[i], i);
}
\`\`\``,
  },
  {
    _id: 'prob-valid-parens',
    title: 'Valid Parentheses',
    difficulty: 'easy',
    description: `Given a string \`s\` containing only the characters \`(\`, \`)\`, \`{\`, \`}\`, \`[\`, and \`]\`, determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.

### Output Format
Print \`true\` if valid, otherwise \`false\`.`,
    testCases: [
      { input: '()[]{}', output: 'true' },
      { input: '(]', output: 'false' },
    ],
    editorial: `### Stack Approach — O(n) Time, O(n) Space

Push opening brackets onto a stack. On a closing bracket, ensure the stack is non-empty and the top matches the closing bracket.`,
  },
  {
    _id: 'prob-longest-substr',
    title: 'Longest Substring Without Repeating Characters',
    difficulty: 'medium',
    description: `Given a string \`s\`, find the length of the **longest substring** without repeating characters.

### Input Format
- A single line containing string \`s\`.

### Output Format
- A single integer representing the maximum length.

### Constraints
- \`0 <= s.length <= 5 * 10^4\``,
    testCases: [
      { input: 'abcabcbb', output: '3' },
      { input: 'bbbbb', output: '1' },
      { input: 'pwwkew', output: '3' },
    ],
    editorial: `### Sliding Window — O(n) Time

Maintain a window \`[left, right]\` and a map from character to its most recent index. Whenever a duplicate falls inside the window, advance \`left\` to \`lastSeen[ch] + 1\`.`,
  },
  {
    _id: 'prob-trapping-rain',
    title: 'Trapping Rain Water',
    difficulty: 'hard',
    description: `Given \`n\` non-negative integers representing an elevation map where the width of each bar is \`1\`, compute how much water it can trap after raining.

### Input Format
- First line: integer \`n\`
- Second line: \`n\` space-separated non-negative integers

### Output Format
- A single integer representing total trapped water.`,
    testCases: [
      { input: '12\n0 1 0 2 1 0 1 3 2 1 2 1', output: '6' },
      { input: '6\n4 2 0 3 2 5', output: '9' },
    ],
    editorial: `### Two Pointers — O(n) Time, O(1) Space

Track \`leftMax\` and \`rightMax\`. Move the pointer with the smaller boundary inward and accumulate \`boundaryMax - height[ptr]\`.`,
  },
];

export const INITIAL_MOCK_SUBMISSIONS: Submission[] = [
  {
    _id: 'sub-1001',
    userId: 'demo-user-1',
    problemId: 'prob-two-sum',
    language: 'java',
    status: 'accepted',
    runtimeMs: 42,
    output: '0 1',
    code: 'public class Main {\n  // Accepted solution\n}',
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
  },
];
