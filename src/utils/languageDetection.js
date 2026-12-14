export const SUPPORTED_LANGUAGES = [
  { id: 'python', label: 'Python', extensions: ['py', 'pyw'] },
  { id: 'javascript', label: 'JavaScript', extensions: ['js', 'jsx', 'mjs', 'cjs'] },
  { id: 'typescript', label: 'TypeScript', extensions: ['ts', 'tsx'] },
  { id: 'java', label: 'Java', extensions: ['java'] },
  { id: 'c', label: 'C', extensions: ['c', 'h'] },
  { id: 'cpp', label: 'C++', extensions: ['cpp', 'cc', 'cxx', 'hpp', 'hxx'] },
  { id: 'csharp', label: 'C#', extensions: ['cs'] },
  { id: 'html', label: 'HTML', extensions: ['html', 'htm'] },
  { id: 'css', label: 'CSS', extensions: ['css'] },
  { id: 'php', label: 'PHP', extensions: ['php'] },
  { id: 'go', label: 'Go', extensions: ['go'] },
  { id: 'rust', label: 'Rust', extensions: ['rs'] },
  { id: 'ruby', label: 'Ruby', extensions: ['rb'] },
  { id: 'kotlin', label: 'Kotlin', extensions: ['kt', 'kts'] },
  { id: 'swift', label: 'Swift', extensions: ['swift'] },
  { id: 'sql', label: 'SQL', extensions: ['sql'] },
  { id: 'r', label: 'R', extensions: ['r', 'rmd'] },
  { id: 'shell', label: 'Shell / Bash', extensions: ['sh', 'bash', 'zsh'] },
  { id: 'json', label: 'JSON', extensions: ['json'] },
  { id: 'xml', label: 'XML', extensions: ['xml', 'svg'] },
  { id: 'yaml', label: 'YAML', extensions: ['yaml', 'yml'] },
  { id: 'markdown', label: 'Markdown', extensions: ['md', 'markdown'] },
];

export function detectLanguageFromFilename(filename = '') {
  const ext = filename.toLowerCase().split('.').pop();
  if (!ext) return null;
  const match = SUPPORTED_LANGUAGES.find((lang) => lang.extensions.includes(ext));
  return match ? match.id : null;
}

export const CODE_SAMPLES = {
  python: {
    label: 'Python (Data Pipeline)',
    language: 'python',
    original: `def calculate_similarity(tokens_a, tokens_b):
    if not tokens_a or not tokens_b:
        return 0.0
    set_a = set(tokens_a)
    set_b = set(tokens_b)
    intersection = len(set_a & set_b)
    return round((intersection / len(set_a | set_b)) * 100, 2)

score = calculate_similarity(["nlp", "diff", "ai"], ["nlp", "ai"])
print(f"Score: {score}")`,
    updated: `def calculate_similarity(tokens_a, tokens_b, case_sensitive=False):
    if not tokens_a or not tokens_b:
        return 0.0
    if not case_sensitive:
        tokens_a = [t.lower() for t in tokens_a]
        tokens_b = [t.lower() for t in tokens_b]
    set_a = set(tokens_a)
    set_b = set(tokens_b)
    union = len(set_a | set_b)
    intersection = len(set_a & set_b)
    return round((intersection / union) * 100, 2) if union else 0.0

score = calculate_similarity(["NLP", "Diff", "AI"], ["nlp", "ai"])
print(f"Jaccard Similarity: {score}%")`,
  },
  javascript: {
    label: 'JavaScript (API Handler)',
    language: 'javascript',
    original: `export async function fetchReport(id) {
  const res = await fetch(\`/api/reports/\${id}\`);
  if (!res.ok) {
    throw new Error('Failed to load report');
  }
  const data = await res.json();
  return data.items;
}`,
    updated: `export async function fetchReport(id, signal) {
  if (!id) {
    throw new TypeError('Report ID is required');
  }
  const res = await fetch(\`/api/v2/reports/\${encodeURIComponent(id)}\`, { signal });
  if (!res.ok) {
    throw new Error(\`Failed to load report (\${res.status})\`);
  }
  const data = await res.json();
  return data.items ?? [];
}`,
  },
  java: {
    label: 'Java (Service Class)',
    language: 'java',
    original: `public class TextMetrics {
    public static int countWords(String input) {
        if (input == null || input.isEmpty()) {
            return 0;
        }
        return input.trim().split("\\\\s+").length;
    }
}`,
    updated: `public class TextMetrics {
    public static int countWords(String input) {
        if (input == null || input.isBlank()) {
            return 0;
        }
        String normalized = input.trim();
        return normalized.split("\\\\s+").length;
    }

    public static int countChars(String input) {
        return input == null ? 0 : input.length();
    }
}`,
  },
  cpp: {
    label: 'C++ (Vector Sum)',
    language: 'cpp',
    original: `#include <iostream>
#include <vector>

int sumValues(const std::vector<int>& nums) {
    int total = 0;
    for (int n : nums) {
        total += n;
    }
    return total;
}`,
    updated: `#include <iostream>
#include <numeric>
#include <vector>

long long sumValues(const std::vector<int>& nums) {
    return std::accumulate(nums.begin(), nums.end(), 0LL);
}`,
  },
};
