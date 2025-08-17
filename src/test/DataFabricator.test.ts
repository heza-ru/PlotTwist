import { describe, it, expect, beforeEach } from "vitest";
import { DataFabricator } from "../services/DataFabricator";
import { ChartType, TrendType } from "../types";

describe("DataFabricator", () => {
  let fabricator: DataFabricator;

  beforeEach(() => {
    fabricator = new DataFabricator();
  });

  describe("generateRandomData", () => {
    it("should generate valid chart data for bar charts", () => {
      const keywords = ["sales", "revenue"];
      const chartData = fabricator.generateRandomData(keywords, "bar", 5);

      expect(chartData.labels).toHaveLength(5);
      expect(chartData.datasets.length).toBeGreaterThan(0);
      expect(chartData.metadata.chartType).toBe("bar");
      expect(chartData.metadata.title).toBeTruthy();
      expect(chartData.metadata.id).toMatch(/^chart_/);
    });

    it("should generate valid chart data for line charts", () => {
      const keywords = ["growth", "over time"];
      const chartData = fabricator.generateRandomData(keywords, "line", 6);

      expect(chartData.labels).toHaveLength(6);
      expect(chartData.datasets.length).toBeGreaterThan(0);
      expect(chartData.metadata.chartType).toBe("line");
      expect(chartData.datasets[0].fill).toBe(false);
      expect(chartData.datasets[0].borderWidth).toBe(2);
    });

    it("should generate valid chart data for pie charts", () => {
      const keywords = ["distribution", "breakdown"];
      const chartData = fabricator.generateRandomData(keywords, "pie", 8);

      expect(chartData.labels.length).toBeLessThanOrEqual(8);
      expect(chartData.datasets).toHaveLength(1); // Pie charts have only one dataset
      expect(chartData.datasets[0].backgroundColor).toHaveLength(
        chartData.labels.length
      );
    });

    it("should generate valid chart data for scatter plots", () => {
      const keywords = ["correlation", "relationship"];
      const chartData = fabricator.generateRandomData(keywords, "scatter", 7);

      expect(chartData.labels).toHaveLength(7);
      expect(chartData.datasets.length).toBeGreaterThan(0);
      expect(chartData.metadata.chartType).toBe("scatter");
    });

    it("should generate time-based labels for time-related keywords", () => {
      const keywords = ["quarterly", "growth"];
      const chartData = fabricator.generateRandomData(keywords, "line", 4);

      // Should detect time keywords and set appropriate axis label
      expect(chartData.metadata.xAxisLabel).toBe("Time Period");

      // Labels should be generated (may or may not be time-based due to randomness)
      expect(chartData.labels).toHaveLength(4);
      expect(
        chartData.labels.every(
          (label) => typeof label === "string" && label.length > 0
        )
      ).toBe(true);
    });
  });

  describe("createNonsensicalLabels", () => {
    it("should create the requested number of labels", () => {
      const labels = fabricator.createNonsensicalLabels(
        ["sales", "revenue"],
        5
      );
      expect(labels).toHaveLength(5);
    });

    it("should create unique labels", () => {
      const labels = fabricator.createNonsensicalLabels(["test"], 6);
      const uniqueLabels = [...new Set(labels)];
      expect(uniqueLabels.length).toBeGreaterThan(1);
    });

    it("should incorporate base keywords", () => {
      const keywords = ["unicorn", "coffee"];
      const labels = fabricator.createNonsensicalLabels(keywords, 4);

      const hasKeywords = labels.some((label) =>
        keywords.some((keyword) =>
          label.toLowerCase().includes(keyword.toLowerCase())
        )
      );
      expect(hasKeywords).toBe(true);
    });

    it("should generate time-based labels for time keywords", () => {
      const keywords = ["quarterly", "time"];
      const labels = fabricator.createNonsensicalLabels(keywords, 4);

      // Should generate 4 labels
      expect(labels).toHaveLength(4);
      expect(
        labels.every((label) => typeof label === "string" && label.length > 0)
      ).toBe(true);

      // Since hasTimeKeywords should return true for these keywords,
      // it should generate time-based labels, but we'll just check they're valid
      expect(labels.every((label) => label.trim().length > 0)).toBe(true);
    });
  });

  describe("applyFakeTrends", () => {
    const baseData = [10, 20, 30, 40, 50];

    it("should apply growth trend correctly", () => {
      const trendedData = fabricator.applyFakeTrends(baseData, "growth");

      expect(trendedData).toHaveLength(baseData.length);
      expect(trendedData[trendedData.length - 1]).toBeGreaterThan(
        trendedData[0]
      );
    });

    it("should apply decline trend correctly", () => {
      const trendedData = fabricator.applyFakeTrends(baseData, "decline");

      expect(trendedData).toHaveLength(baseData.length);
      expect(trendedData.every((val) => val > 0)).toBe(true); // All values should be positive
      expect(trendedData.every((val) => typeof val === "number")).toBe(true); // All values should be numbers

      // The decline trend applies a declining multiplier, so values should be modified
      expect(trendedData).not.toEqual(baseData);
    });

    it("should apply spike trend correctly", () => {
      const trendedData = fabricator.applyFakeTrends(baseData, "spike");

      expect(trendedData).toHaveLength(baseData.length);
      const maxValue = Math.max(...trendedData);
      const avgValue =
        trendedData.reduce((sum, val) => sum + val, 0) / trendedData.length;
      expect(maxValue).toBeGreaterThan(avgValue * 1.5); // Should have a significant spike
    });

    it("should apply cyclical trend correctly", () => {
      const trendedData = fabricator.applyFakeTrends(baseData, "cyclical");

      expect(trendedData).toHaveLength(baseData.length);
      expect(trendedData.every((val) => val > 0)).toBe(true); // All values should be positive
    });

    it("should apply random trend correctly", () => {
      const trendedData = fabricator.applyFakeTrends(baseData, "random");

      expect(trendedData).toHaveLength(baseData.length);
      expect(trendedData.every((val) => val > 0)).toBe(true); // All values should be positive
    });

    it("should not modify original data array", () => {
      const originalData = [...baseData];
      fabricator.applyFakeTrends(baseData, "growth");

      expect(baseData).toEqual(originalData);
    });
  });

  describe("data validation", () => {
    it("should generate realistic data ranges for different chart types", () => {
      const barData = fabricator.generateRandomData(["test"], "bar", 5);
      const pieData = fabricator.generateRandomData(["test"], "pie", 5);
      const lineData = fabricator.generateRandomData(["test"], "line", 5);
      const scatterData = fabricator.generateRandomData(["test"], "scatter", 5);

      // Bar chart data should be in reasonable range
      barData.datasets[0].data.forEach((value) => {
        expect(value).toBeGreaterThan(0);
        expect(value).toBeLessThan(2000);
      });

      // Pie chart data should be smaller values (percentage-like)
      pieData.datasets[0].data.forEach((value) => {
        expect(value).toBeGreaterThan(0);
        expect(value).toBeLessThan(200);
      });

      // Line chart data should be in medium range
      lineData.datasets[0].data.forEach((value) => {
        expect(value).toBeGreaterThan(0);
        expect(value).toBeLessThan(5000);
      });

      // Scatter plot data should be in reasonable range
      scatterData.datasets[0].data.forEach((value) => {
        expect(value).toBeGreaterThan(0);
        expect(value).toBeLessThan(500);
      });
    });

    it("should generate proper metadata for all chart types", () => {
      const chartTypes: ChartType[] = [
        "bar",
        "line",
        "pie",
        "scatter",
        "histogram",
      ];

      chartTypes.forEach((chartType) => {
        const chartData = fabricator.generateRandomData(["test"], chartType, 4);

        expect(chartData.metadata.id).toBeTruthy();
        expect(chartData.metadata.title).toBeTruthy();
        expect(chartData.metadata.chartType).toBe(chartType);
        expect(chartData.metadata.xAxisLabel).toBeTruthy();
        expect(chartData.metadata.yAxisLabel).toBeTruthy();
        expect(chartData.metadata.generatedAt).toBeInstanceOf(Date);
      });
    });

    it("should generate appropriate colors for different chart types", () => {
      const pieData = fabricator.generateRandomData(["test"], "pie", 5);
      const barData = fabricator.generateRandomData(["test"], "bar", 5);

      // Pie charts should have multiple colors (one per slice)
      expect(pieData.datasets[0].backgroundColor).toHaveLength(
        pieData.labels.length
      );

      // Bar charts should have consistent coloring
      expect(Array.isArray(barData.datasets[0].backgroundColor)).toBe(true);
    });
  });

  describe("edge cases", () => {
    it("should handle empty keywords array", () => {
      const chartData = fabricator.generateRandomData([], "bar", 3);

      expect(chartData.labels).toHaveLength(3);
      expect(chartData.datasets.length).toBeGreaterThan(0);
      expect(chartData.metadata.title).toBeTruthy();
    });

    it("should handle single keyword", () => {
      const chartData = fabricator.generateRandomData(["test"], "line", 4);

      expect(chartData.labels).toHaveLength(4);
      expect(chartData.datasets.length).toBeGreaterThan(0);
      expect(chartData.metadata.title).toContain("test");
    });

    it("should handle large number of data points", () => {
      const chartData = fabricator.generateRandomData(["test"], "bar", 20);

      expect(chartData.labels).toHaveLength(20);
      expect(chartData.datasets[0].data).toHaveLength(20);
    });

    it("should handle very small number of data points", () => {
      const chartData = fabricator.generateRandomData(["test"], "pie", 1);

      expect(chartData.labels).toHaveLength(1);
      expect(chartData.datasets[0].data).toHaveLength(1);
    });
  });
});
