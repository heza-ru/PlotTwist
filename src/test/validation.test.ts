import { describe, it, expect, beforeEach } from "vitest";
import {
  validatePromptEnhanced,
  sanitizePrompt,
  validateChartType,
  validateExportFormat,
  RateLimiter,
} from "../utils/validation";

describe("Validation Utils", () => {
  describe("validatePromptEnhanced", () => {
    it("should validate a good prompt", () => {
      const result = validatePromptEnhanced(
        "This is a good prompt for testing"
      );
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it("should reject empty prompts", () => {
      const result = validatePromptEnhanced("   "); // whitespace only
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].code).toBe("PROMPT_EMPTY");
    });

    it("should reject prompts that are too short", () => {
      const result = validatePromptEnhanced("Hi");
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].code).toBe("PROMPT_TOO_SHORT");
    });

    it("should reject prompts that are too long", () => {
      const longPrompt = "a".repeat(501);
      const result = validatePromptEnhanced(longPrompt);
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].code).toBe("PROMPT_TOO_LONG");
    });

    it("should reject prompts with dangerous content", () => {
      const dangerousPrompts = [
        '<script>alert("xss")</script>',
        'javascript:alert("xss")',
        'data:text/html,<script>alert("xss")</script>',
        'vbscript:msgbox("xss")',
        'onclick=alert("xss")',
      ];

      dangerousPrompts.forEach((prompt) => {
        const result = validatePromptEnhanced(prompt);
        expect(result.isValid).toBe(false);
        expect(
          result.errors.some((e) => e.code === "PROMPT_DANGEROUS_CONTENT")
        ).toBe(true);
      });
    });

    it("should provide warnings for short prompts", () => {
      const result = validatePromptEnhanced("short");
      expect(result.isValid).toBe(true);
      expect(result.warnings.length).toBeGreaterThan(0);
      expect(
        result.warnings.some((w) => w.code === "PROMPT_QUALITY_SHORT")
      ).toBe(true);
    });

    it("should warn about repetitive content", () => {
      const result = validatePromptEnhanced(
        "test test test test test test test"
      );
      expect(result.isValid).toBe(true);
      expect(
        result.warnings.some((w) => w.code === "PROMPT_QUALITY_REPETITIVE")
      ).toBe(true);
    });

    it("should warn about vague content", () => {
      const result = validatePromptEnhanced("the and or but");
      expect(result.isValid).toBe(true);
      expect(
        result.warnings.some((w) => w.code === "PROMPT_QUALITY_VAGUE")
      ).toBe(true);
    });

    it("should handle non-string input", () => {
      const result = validatePromptEnhanced(null as any);
      expect(result.isValid).toBe(false);
      expect(result.errors[0].code).toBe("PROMPT_REQUIRED");
    });
  });

  describe("sanitizePrompt", () => {
    it("should remove HTML tags", () => {
      const result = sanitizePrompt(
        '<div>Hello <script>alert("xss")</script> World</div>'
      );
      expect(result).toBe('Hello alert("xss") World');
    });

    it("should remove dangerous URLs", () => {
      const result = sanitizePrompt('Click javascript:alert("xss") here');
      expect(result).toBe("Click here");
    });

    it("should remove event handlers", () => {
      const result = sanitizePrompt('Text with onclick=alert("xss") handler');
      expect(result).toBe("Text with handler");
    });

    it("should normalize whitespace", () => {
      const result = sanitizePrompt("  Multiple   spaces   here  ");
      expect(result).toBe("Multiple spaces here");
    });

    it("should handle empty input", () => {
      expect(sanitizePrompt("")).toBe("");
      expect(sanitizePrompt(null as any)).toBe("");
      expect(sanitizePrompt(undefined as any)).toBe("");
    });
  });

  describe("validateChartType", () => {
    it("should accept valid chart types", () => {
      const validTypes = ["", "bar", "line", "pie", "scatter", "histogram"];
      validTypes.forEach((type) => {
        const result = validateChartType(type);
        expect(result.isValid).toBe(true);
      });
    });

    it("should reject invalid chart types", () => {
      const result = validateChartType("invalid");
      expect(result.isValid).toBe(false);
      expect(result.errors[0]).toContain("Invalid chart type");
    });
  });

  describe("validateExportFormat", () => {
    it("should accept valid export formats", () => {
      const validFormats = ["png", "svg", "PNG", "SVG"];
      validFormats.forEach((format) => {
        const result = validateExportFormat(format);
        expect(result.isValid).toBe(true);
      });
    });

    it("should reject invalid export formats", () => {
      const result = validateExportFormat("pdf");
      expect(result.isValid).toBe(false);
      expect(result.errors[0]).toContain("Invalid export format");
    });
  });

  describe("RateLimiter", () => {
    let rateLimiter: RateLimiter;

    beforeEach(() => {
      rateLimiter = new RateLimiter(3, 0.01); // 3 requests per 0.01 minutes (0.6 seconds)
    });

    it("should allow requests within limit", () => {
      expect(rateLimiter.canMakeRequest()).toBe(true);
      rateLimiter.recordRequest();

      expect(rateLimiter.canMakeRequest()).toBe(true);
      rateLimiter.recordRequest();

      expect(rateLimiter.canMakeRequest()).toBe(true);
      rateLimiter.recordRequest();
    });

    it("should block requests over limit", () => {
      // Make 3 requests (the limit)
      for (let i = 0; i < 3; i++) {
        expect(rateLimiter.canMakeRequest()).toBe(true);
        rateLimiter.recordRequest();
      }

      // 4th request should be blocked
      expect(rateLimiter.canMakeRequest()).toBe(false);
    });

    it("should calculate time until next request", () => {
      // Fill up the rate limit
      for (let i = 0; i < 3; i++) {
        rateLimiter.recordRequest();
      }

      const timeUntilNext = rateLimiter.getTimeUntilNextRequest();
      expect(timeUntilNext).toBeGreaterThan(0);
      expect(timeUntilNext).toBeLessThanOrEqual(600); // 0.01 minutes = 600ms
    });

    it("should reset after time window", async () => {
      // Fill up the rate limit
      for (let i = 0; i < 3; i++) {
        rateLimiter.recordRequest();
      }

      expect(rateLimiter.canMakeRequest()).toBe(false);

      // Wait for time window to pass
      await new Promise((resolve) => setTimeout(resolve, 700));

      expect(rateLimiter.canMakeRequest()).toBe(true);
    });
  });
});
