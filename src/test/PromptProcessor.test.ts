import { describe, it, expect, beforeEach } from "vitest";
import { PromptProcessor } from "../services/PromptProcessor";

describe("PromptProcessor", () => {
  let processor: PromptProcessor;

  beforeEach(() => {
    processor = new PromptProcessor();
  });

  describe("extractKeywords", () => {
    it("should extract entities from business prompts", () => {
      const prompt = "Compare Apple and Microsoft sales performance";
      const keywords = processor.extractKeywords(prompt);

      expect(keywords.entities).toContain("Apple");
      expect(keywords.entities).toContain("Microsoft");
      expect(keywords.metrics).toContain("sales");
    });

    it("should extract time references", () => {
      const prompt = "Show quarterly growth trends over time from 2020 to 2023";
      const keywords = processor.extractKeywords(prompt);

      expect(keywords.timeReferences).toContain("quarterly");
      expect(keywords.timeReferences).toContain("over time");
      expect(keywords.timeReferences).toContain("2020");
      expect(keywords.timeReferences).toContain("2023");
    });

    it("should extract relationships and comparisons", () => {
      const prompt = "Correlation between coffee consumption vs productivity";
      const keywords = processor.extractKeywords(prompt);

      expect(keywords.relationships).toContain("correlation");
      expect(keywords.relationships).toContain("vs");
    });

    it("should handle quoted entities", () => {
      const prompt =
        'Analyze "Customer Satisfaction" and "Product Quality" metrics';
      const keywords = processor.extractKeywords(prompt);

      expect(keywords.entities).toContain("Customer Satisfaction");
      expect(keywords.entities).toContain("Product Quality");
    });

    it("should throw error for invalid prompts", () => {
      expect(() => processor.extractKeywords("")).toThrow("Invalid prompt");
      expect(() => processor.extractKeywords("abc")).toThrow("Invalid prompt");
      expect(() =>
        processor.extractKeywords('<script>alert("test")</script>')
      ).toThrow("Invalid prompt");
    });
  });

  describe("inferChartType", () => {
    it("should infer line chart for time-based data", () => {
      const keywords = {
        entities: ["Sales"],
        metrics: ["revenue"],
        timeReferences: ["over time", "quarterly"],
        relationships: [],
      };

      expect(processor.inferChartType(keywords)).toBe("line");
    });

    it("should infer pie chart for distribution data", () => {
      const keywords = {
        entities: ["Market"],
        metrics: ["share"],
        timeReferences: [],
        relationships: ["distribution", "breakdown"],
      };

      expect(processor.inferChartType(keywords)).toBe("pie");
    });

    it("should infer scatter plot for correlation data", () => {
      const keywords = {
        entities: ["Coffee", "Productivity"],
        metrics: ["consumption"],
        timeReferences: [],
        relationships: ["correlation", "relationship"],
      };

      expect(processor.inferChartType(keywords)).toBe("scatter");
    });

    it("should default to bar chart for comparison data", () => {
      const keywords = {
        entities: ["Apple", "Microsoft"],
        metrics: ["sales"],
        timeReferences: [],
        relationships: ["vs", "compared to"],
      };

      expect(processor.inferChartType(keywords)).toBe("bar");
    });

    it("should default to bar chart when no clear pattern", () => {
      const keywords = {
        entities: ["Product"],
        metrics: ["rating"],
        timeReferences: [],
        relationships: [],
      };

      expect(processor.inferChartType(keywords)).toBe("bar");
    });
  });

  describe("edge cases", () => {
    it("should handle prompts with mixed case", () => {
      const prompt = "QUARTERLY Sales TRENDS for Apple AND Microsoft";
      const keywords = processor.extractKeywords(prompt);

      expect(keywords.entities).toContain("Apple");
      expect(keywords.entities).toContain("Microsoft");
      expect(keywords.timeReferences).toContain("quarterly");
    });

    it("should handle prompts with special characters", () => {
      const prompt = "Sales performance: Q1 vs Q2 (2023) - Apple & Microsoft!";
      const keywords = processor.extractKeywords(prompt);

      expect(keywords.entities).toContain("Apple");
      expect(keywords.entities).toContain("Microsoft");
      expect(keywords.timeReferences).toContain("2023");
    });

    it("should handle very long prompts", () => {
      const longPrompt =
        "This is a very long prompt that contains many words and should still be processed correctly even though it exceeds normal length expectations and includes various entities like Apple, Microsoft, Google, and Amazon with metrics like sales, revenue, profit, and growth over time periods including quarterly, yearly, and monthly data with relationships and correlations between different variables and comparisons.";

      expect(() => processor.extractKeywords(longPrompt)).not.toThrow();
      const keywords = processor.extractKeywords(longPrompt);
      expect(keywords.entities.length).toBeGreaterThan(0);
    });

    it("should handle nonsensical prompts", () => {
      const prompt =
        "unicorn startups vs coffee consumption in parallel universes";
      const keywords = processor.extractKeywords(prompt);

      expect(keywords.entities).toContain("unicorn");
      expect(keywords.metrics).toContain("consumption");
      expect(keywords.relationships).toContain("vs");
      expect(processor.inferChartType(keywords)).toBe("bar");
    });

    it("should handle scientific prompts", () => {
      const prompt =
        "climate change impact on penguin migration patterns over decades";
      const keywords = processor.extractKeywords(prompt);

      expect(keywords.timeReferences.length).toBeGreaterThan(0);
      expect(processor.inferChartType(keywords)).toBe("line");
    });
  });
});
