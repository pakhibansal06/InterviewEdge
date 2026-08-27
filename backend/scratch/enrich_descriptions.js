import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const jsonPath = path.join(__dirname, "..", "striver_seeded_questions.json");

const list = JSON.parse(fs.readFileSync(jsonPath, "utf8"));

const ENRICHMENTS = {
  "Armstrong Number": {
    description: "Given an integer `n`, return `true` if `n` is an Armstrong number (a number where the sum of the cubes of its digits equals the number itself), otherwise return `false`.",
    example: "**Input:** n = 153\n**Output:** true\n**Explanation:** 1^3 + 5^3 + 3^3 = 1 + 125 + 27 = 153.",
    starterCode: {
      cpp: "class Solution {\npublic:\n    bool isArmstrong(int n) {\n        \n    }\n};",
      javascript: "var isArmstrong = function(n) {\n    \n};",
      python: "class Solution:\n    def isArmstrong(self, n: int) -> bool:\n        pass"
    },
    testCases: [{ input: "n = 153", expectedOutput: "true" }, { input: "n = 123", expectedOutput: "false" }]
  },
  "Minimize Max Distance to Gas Station": {
    description: "You are given an integer array `stations` representing the positions of gas stations along a line, and an integer `k`. Add `k` new gas stations such that the maximum distance between adjacent gas stations is minimized. Return the minimum possible maximum distance.",
    example: "**Input:** stations = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], k = 9\n**Output:** 0.50000\n**Explanation:** Place gas stations between adjacent pairs to reduce maximum gap to 0.5.",
    starterCode: {
      cpp: "class Solution {\npublic:\n    double findSmallestMaxDist(vector<int>& stations, int k) {\n        \n    }\n};",
      javascript: "var findSmallestMaxDist = function(stations, k) {\n    \n};",
      python: "class Solution:\n    def findSmallestMaxDist(self, stations: List[int], k: int) -> float:\n        pass"
    },
    testCases: [{ input: "stations = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], k = 9", expectedOutput: "0.50000" }]
  },
  "Longest Substring with At Most K Distinct Characters": {
    description: "Given a string `s` and an integer `k`, return the length of the longest substring of `s` that contains at most `k` distinct characters.",
    example: "**Input:** s = \"eceba\", k = 2\n**Output:** 3\n**Explanation:** The substring is \"ece\" with length 3.",
    starterCode: {
      cpp: "class Solution {\npublic:\n    int lengthOfLongestSubstringKDistinct(string s, int k) {\n        \n    }\n};",
      javascript: "var lengthOfLongestSubstringKDistinct = function(s, k) {\n    \n};",
      python: "class Solution:\n    def lengthOfLongestSubstringKDistinct(self, s: str, k: int) -> int:\n        pass"
    },
    testCases: [{ input: "s = \"eceba\", k = 2", expectedOutput: "3" }]
  },
  "Minimum Window Subsequence": {
    description: "Given strings `s1` and `s2`, return the minimum contiguous substring `w` of `s1` such that `s2` is a subsequence of `w`. If no such window exists, return empty string `\"\"`.",
    example: "**Input:** s1 = \"abcdebdde\", s2 = \"bde\"\n**Output:** \"bcde\"",
    starterCode: {
      cpp: "class Solution {\npublic:\n    string minWindow(string s1, string s2) {\n        \n    }\n};",
      javascript: "var minWindow = function(s1, s2) {\n    \n};",
      python: "class Solution:\n    def minWindow(self, s1: str, s2: str) -> str:\n        pass"
    },
    testCases: [{ input: "s1 = \"abcdebdde\", s2 = \"bde\"", expectedOutput: "\"bcde\"" }]
  },
  "Minimum Cost to Connect Sticks": {
    description: "You have some number of sticks with positive integer lengths. You can connect any two sticks of lengths `x` and `y` by paying a cost of `x + y`. Connect all sticks into one stick and return the minimum cost.",
    example: "**Input:** sticks = [2, 4, 3]\n**Output:** 14\n**Explanation:** Connect 2 + 3 = 5 (cost 5), then 5 + 4 = 9 (cost 9). Total cost = 5 + 9 = 14.",
    starterCode: {
      cpp: "class Solution {\npublic:\n    int connectSticks(vector<int>& sticks) {\n        \n    }\n};",
      javascript: "var connectSticks = function(sticks) {\n    \n};",
      python: "class Solution:\n    def connectSticks(self, sticks: List[int]) -> int:\n        pass"
    },
    testCases: [{ input: "sticks = [2, 4, 3]", expectedOutput: "14" }]
  },
  "Boundary of Binary Tree": {
    description: "The boundary of a binary tree is the concatenation of the root, the left boundary, the leaves from left to right, and the right boundary in reverse. Return the boundary traversal order values.",
    example: "**Input:** root = [1, null, 2, 3, 4]\n**Output:** [1, 3, 4, 2]",
    starterCode: {
      cpp: "class Solution {\npublic:\n    vector<int> boundaryOfBinaryTree(TreeNode* root) {\n        \n    }\n};",
      javascript: "var boundaryOfBinaryTree = function(root) {\n    \n};",
      python: "class Solution:\n    def boundaryOfBinaryTree(self, root: Optional[TreeNode]) -> List[int]:\n        pass"
    },
    testCases: [{ input: "root = [1, null, 2, 3, 4]", expectedOutput: "[1, 3, 4, 2]" }]
  },
  "Inorder Successor in BST": {
    description: "Given the root of a binary search tree and a node `p` in it, return the in-order successor of `p` in the BST. If no successor exists, return `null`.",
    example: "**Input:** root = [2, 1, 3], p = 1\n**Output:** 2",
    starterCode: {
      cpp: "class Solution {\npublic:\n    TreeNode* inorderSuccessor(TreeNode* root, TreeNode* p) {\n        \n    }\n};",
      javascript: "var inorderSuccessor = function(root, p) {\n    \n};",
      python: "class Solution:\n    def inorderSuccessor(self, root: 'TreeNode', p: 'TreeNode') -> 'TreeNode':\n        pass"
    },
    testCases: [{ input: "root = [2, 1, 3], p = 1", expectedOutput: "2" }]
  },
  "Alien Dictionary": {
    description: "There is a new alien language that uses the English alphabet. You are given a list of words from the alien dictionary sorted lexicographically by the rules of this new language. Return a string of the unique letters in the new alien language sorted in lexicographical order. If order is invalid, return `\"\"`.",
    example: "**Input:** words = [\"wrt\",\"wrf\",\"er\",\"ett\",\"rftt\"]\n**Output:** \"wertf\"",
    starterCode: {
      cpp: "class Solution {\npublic:\n    string alienOrder(vector<string>& words) {\n        \n    }\n};",
      javascript: "var alienOrder = function(words) {\n    \n};",
      python: "class Solution:\n    def alienOrder(self, words: List[str]) -> str:\n        pass"
    },
    testCases: [{ input: "words = [\"wrt\",\"wrf\",\"er\",\"ett\",\"rftt\"]", expectedOutput: "\"wertf\"" }]
  },
  "Number of Islands II": {
    description: "You are given a 2D grid of size `m x n` initially filled with water (0). You are performed `k` position operations turning water into land (1). Return an array of the number of islands after each operation.",
    example: "**Input:** m = 3, n = 3, positions = [[0,0], [0,1], [1,2], [2,1]]\n**Output:** [1, 1, 2, 3]",
    starterCode: {
      cpp: "class Solution {\npublic:\n    vector<int> numIslands2(int m, int n, vector<vector<int>>& positions) {\n        \n    }\n};",
      javascript: "var numIslands2 = function(m, n, positions) {\n    \n};",
      python: "class Solution:\n    def numIslands2(self, m: int, n: int, positions: List[List[int]]) -> List[int]:\n        pass"
    },
    testCases: [{ input: "m = 3, n = 3, positions = [[0,0], [0,1], [1,2], [2,1]]", expectedOutput: "[1, 1, 2, 3]" }]
  },
  "Longest Word With All Prefixes": {
    description: "Given an array of strings `words`, find the longest string in `words` such that every prefix of it is also in `words`. If there is a tie, return the lexicographically smallest one.",
    example: "**Input:** words = [\"k\",\"ki\",\"kir\",\"kira\",\"kiran\"]\n**Output:** \"kiran\"",
    starterCode: {
      cpp: "class Solution {\npublic:\n    string longestWord(vector<string>& words) {\n        \n    }\n};",
      javascript: "var longestWord = function(words) {\n    \n};",
      python: "class Solution:\n    def longestWord(self, words: List[str]) -> str:\n        pass"
    },
    testCases: [{ input: "words = [\"k\",\"ki\",\"kir\",\"kira\",\"kiran\"]", expectedOutput: "\"kiran\"" }]
  },
  "Number of Distinct Substrings in a String": {
    description: "Given a string `s`, return the total count of distinct non-empty substrings in `s`.",
    example: "**Input:** s = \"ababa\"\n**Output:** 9\n**Explanation:** The distinct substrings are \"a\", \"b\", \"ab\", \"ba\", \"aba\", \"bab\", \"abab\", \"baba\", \"ababa\".",
    starterCode: {
      cpp: "class Solution {\npublic:\n    int countDistinctSubstrings(string s) {\n        \n    }\n};",
      javascript: "var countDistinctSubstrings = function(s) {\n    \n};",
      python: "class Solution:\n    def countDistinctSubstrings(self, s: str) -> int:\n        pass"
    },
    testCases: [{ input: "s = \"ababa\"", expectedOutput: "9" }]
  }
};

let count = 0;
list.forEach(q => {
  if (ENRICHMENTS[q.title]) {
    const e = ENRICHMENTS[q.title];
    q.description = e.description;
    q.example = e.example;
    if (e.starterCode) q.starterCode = e.starterCode;
    if (e.testCases) q.testCases = e.testCases;
    count++;
  }
});

fs.writeFileSync(jsonPath, JSON.stringify(list, null, 2), "utf8");
console.log(`Enriched ${count} question descriptions successfully!`);
