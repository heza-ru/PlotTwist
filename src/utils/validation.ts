import { ValidationResult } from "../types";

export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

export interface EnhancedValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationError[];
}

/**
 * Enhanced prompt validation with detailed error reporting
 */
export const validatePromptEnhanced = (
  prompt: string
): EnhancedValidationResult => {
  const errors: ValidationError[] = [];
  const warnings: ValidationError[] = [];

  // Check if prompt exists
  if (!prompt || typeof prompt !== "string") {
    errors.push({
      field: "prompt",
      message: "Prompt is required",
      code: "PROMPT_REQUIRED",
    });
    return { isValid: false, errors, warnings };
  }

  const trimmedPrompt = prompt.trim();

  // Length validation
  if (trimmedPrompt.length === 0) {
    errors.push({
      field: "prompt",
      message: "Prompt cannot be empty",
      code: "PROMPT_EMPTY",
    });
    return { isValid: false, errors, warnings };
  } else if (trimmedPrompt.length < 5) {
    errors.push({
      field: "prompt",
      message: "Prompt must be at least 5 characters long",
      code: "PROMPT_TOO_SHORT",
    });
  } else if (trimmedPrompt.length > 500) {
    errors.push({
      field: "prompt",
      message: "Prompt must be no more than 500 characters long",
      code: "PROMPT_TOO_LONG",
    });
  }

  // Content sanitization - check for potentially dangerous content
  const dangerousPatterns = [
    { pattern: /<script/i, message: "Script tags are not allowed" },
    { pattern: /javascript:/i, message: "JavaScript URLs are not allowed" },
    { pattern: /data:/i, message: "Data URLs are not allowed" },
    { pattern: /vbscript:/i, message: "VBScript is not allowed" },
    { pattern: /on\w+\s*=/i, message: "Event handlers are not allowed" },
  ];

  for (const { pattern, message } of dangerousPatterns) {
    if (pattern.test(trimmedPrompt)) {
      errors.push({
        field: "prompt",
        message,
        code: "PROMPT_DANGEROUS_CONTENT",
      });
    }
  }

  // Content quality warnings
  if (trimmedPrompt.length < 10) {
    warnings.push({
      field: "prompt",
      message: "Very short prompts may produce less interesting charts",
      code: "PROMPT_QUALITY_SHORT",
    });
  }

  // Check for excessive repetition
  const words = trimmedPrompt.toLowerCase().split(/\s+/);
  const wordCounts = words.reduce((acc, word) => {
    acc[word] = (acc[word] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const maxRepeats = Math.max(...Object.values(wordCounts));
  if (maxRepeats > 5) {
    warnings.push({
      field: "prompt",
      message: "Prompt contains many repeated words",
      code: "PROMPT_QUALITY_REPETITIVE",
    });
  }

  // Check for meaningful content
  const meaningfulWords = words.filter(
    (word) =>
      word.length > 2 &&
      ![
        "the",
        "and",
        "or",
        "but",
        "in",
        "on",
        "at",
        "to",
        "for",
        "of",
        "with",
        "by",
      ].includes(word)
  );

  if (meaningfulWords.length < 2) {
    warnings.push({
      field: "prompt",
      message: "Try adding more descriptive words for better results",
      code: "PROMPT_QUALITY_VAGUE",
    });
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
};

/**
 * Sanitize prompt content by removing potentially dangerous elements
 */
export const sanitizePrompt = (prompt: string): string => {
  if (!prompt || typeof prompt !== "string") {
    return "";
  }

  return (
    prompt
      .trim()
      // Remove HTML tags
      .replace(/<[^>]*>/g, "")
      // Remove script-like content
      .replace(/javascript:[^\s]*/gi, "")
      .replace(/data:[^\s]*/gi, "")
      .replace(/vbscript:[^\s]*/gi, "")
      // Remove event handlers
      .replace(/on\w+\s*=[^\s]*/gi, "")
      // Normalize whitespace
      .replace(/\s+/g, " ")
      .trim()
  );
};

/**
 * Validate chart type selection
 */
export const validateChartType = (chartType: string): ValidationResult => {
  const validTypes = [
    "", "bar", "line", "pie", "scatter", "heatmap", "bubble", 
    "wordcloud", "sankey", "themeriver", "radar", "stacked-bar", 
    "sunburst", "funnel", "treemap", "candlestick", "flow", "area", "gantt"
  ];

  if (!validTypes.includes(chartType)) {
    return {
      isValid: false,
      errors: [
        `Invalid chart type: ${chartType}. Must be one of: ${validTypes
          .filter((t) => t)
          .join(", ")}`,
      ],
    };
  }

  return { isValid: true, errors: [] };
};

/**
 * Validate export format
 */
export const validateExportFormat = (format: string): ValidationResult => {
  const validFormats = ["png", "svg"];

  if (!validFormats.includes(format.toLowerCase())) {
    return {
      isValid: false,
      errors: [
        `Invalid export format: ${format}. Must be one of: ${validFormats.join(
          ", "
        )}`,
      ],
    };
  }

  return { isValid: true, errors: [] };
};

/**
 * Rate limiting validation
 */
export class RateLimiter {
  private requests: number[] = [];
  private readonly maxRequests: number;
  private readonly timeWindow: number; // in milliseconds

  constructor(maxRequests: number = 10, timeWindowMinutes: number = 1) {
    this.maxRequests = maxRequests;
    this.timeWindow = timeWindowMinutes * 60 * 1000;
  }

  canMakeRequest(): boolean {
    const now = Date.now();

    // Remove old requests outside the time window
    this.requests = this.requests.filter(
      (time) => now - time < this.timeWindow
    );

    return this.requests.length < this.maxRequests;
  }

  recordRequest(): void {
    this.requests.push(Date.now());
  }

  getTimeUntilNextRequest(): number {
    if (this.canMakeRequest()) {
      return 0;
    }

    const oldestRequest = Math.min(...this.requests);
    return this.timeWindow - (Date.now() - oldestRequest);
  }
}

// Global rate limiter instance
export const chartGenerationRateLimiter = new RateLimiter(20, 5); // 20 requests per 5 minutes
