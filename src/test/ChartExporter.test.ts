import { describe, it, expect, beforeEach, vi } from "vitest";
import { ChartExporter, ExportOptions } from "../services/ChartExporter";
import { ChartData } from "../types";

describe("ChartExporter", () => {
  let chartExporter: ChartExporter;
  let mockChartData: ChartData;

  beforeEach(() => {
    chartExporter = new ChartExporter();

    mockChartData = {
      labels: ["Q1", "Q2", "Q3", "Q4"],
      datasets: [
        {
          label: "Revenue",
          data: [100, 150, 120, 180],
        },
      ],
      metadata: {
        id: "test-chart-1",
        title: "Quarterly Revenue Analysis",
        chartType: "bar",
        xAxisLabel: "Quarter",
        yAxisLabel: "Revenue (K)",
        generatedAt: new Date("2023-01-01"),
        originalPrompt: "quarterly revenue analysis",
      },
    };
  });

  describe("generateFilename", () => {
    it("should generate a filename from prompt and format", () => {
      const filename = chartExporter.generateFilename(
        "quarterly revenue analysis",
        "png"
      );

      expect(filename).toMatch(
        /quarterly-revenue-analysis-\d{4}-\d{2}-\d{2}\.png/
      );
    });

    it("should clean special characters from prompt", () => {
      const filename = chartExporter.generateFilename(
        "Sales vs. Profit (2023)!",
        "svg"
      );

      expect(filename).toMatch(/sales-vs-profit-2023-\d{4}-\d{2}-\d{2}\.svg/);
    });

    it("should limit filename length", () => {
      const longPrompt =
        "This is a very long prompt that should be truncated to ensure the filename is not too long for the filesystem";
      const filename = chartExporter.generateFilename(longPrompt, "png");

      expect(filename.length).toBeLessThan(70); // 50 chars + date + extension
    });

    it("should handle empty prompts", () => {
      const filename = chartExporter.generateFilename("", "png");

      expect(filename).toMatch(/-\d{4}-\d{2}-\d{2}\.png/);
    });
  });

  describe("validateExportOptions", () => {
    it("should validate correct options", () => {
      const options: ExportOptions = {
        width: 800,
        height: 600,
        backgroundColor: "#ffffff",
        quality: 0.9,
      };

      const result = chartExporter.validateExportOptions(options);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it("should reject invalid width", () => {
      const options: ExportOptions = {
        width: 50, // Too small
      };

      const result = chartExporter.validateExportOptions(options);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "Width must be between 100 and 4000 pixels"
      );
    });

    it("should reject invalid height", () => {
      const options: ExportOptions = {
        height: 5000, // Too large
      };

      const result = chartExporter.validateExportOptions(options);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "Height must be between 100 and 4000 pixels"
      );
    });

    it("should reject invalid quality", () => {
      const options: ExportOptions = {
        quality: 1.5, // Too high
      };

      const result = chartExporter.validateExportOptions(options);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain("Quality must be between 0.1 and 1.0");
    });

    it("should reject invalid background color", () => {
      const options: ExportOptions = {
        backgroundColor: "invalid-color",
      };

      const result = chartExporter.validateExportOptions(options);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "Background color must be a valid CSS color"
      );
    });

    it("should accept valid CSS colors", () => {
      const validColors = [
        "#ffffff",
        "#fff",
        "white",
        "rgb(255,255,255)",
        "rgba(255,255,255,1)",
        "transparent",
      ];

      validColors.forEach((color) => {
        const options: ExportOptions = { backgroundColor: color };
        const result = chartExporter.validateExportOptions(options);
        expect(result.isValid).toBe(true);
      });
    });
  });

  describe("getOptimalDimensions", () => {
    it("should return square dimensions for pie charts", () => {
      const dimensions = chartExporter.getOptimalDimensions("pie");

      expect(dimensions.width).toBe(600);
      expect(dimensions.height).toBe(600);
    });

    it("should return wide dimensions for line charts", () => {
      const dimensions = chartExporter.getOptimalDimensions("line");

      expect(dimensions.width).toBe(1000);
      expect(dimensions.height).toBe(600);
    });

    it("should return square dimensions for scatter plots", () => {
      const dimensions = chartExporter.getOptimalDimensions("scatter");

      expect(dimensions.width).toBe(800);
      expect(dimensions.height).toBe(800);
    });

    it("should return standard dimensions for bar charts", () => {
      const dimensions = chartExporter.getOptimalDimensions("bar");

      expect(dimensions.width).toBe(800);
      expect(dimensions.height).toBe(600);
    });

    it("should return standard dimensions for unknown chart types", () => {
      const dimensions = chartExporter.getOptimalDimensions("unknown");

      expect(dimensions.width).toBe(800);
      expect(dimensions.height).toBe(600);
    });
  });

  describe("filename handling", () => {
    it("should ensure proper file extensions", () => {
      const testCases = [
        { input: "chart", format: "png" },
        { input: "chart.png", format: "png" },
        { input: "chart.jpg", format: "png" },
      ];

      testCases.forEach(({ input, format }) => {
        const filename = chartExporter.generateFilename(input, format as any);
        expect(filename.endsWith(`.${format}`)).toBe(true);
      });
    });
  });

  describe("color validation", () => {
    it("should validate hex colors", () => {
      const validHexColors = ["#ffffff", "#fff", "#123456", "#abc"];
      const invalidHexColors = ["#gggggg", "#12345", "ffffff"];

      validHexColors.forEach((color) => {
        const options: ExportOptions = { backgroundColor: color };
        const result = chartExporter.validateExportOptions(options);
        expect(result.isValid).toBe(true);
      });

      invalidHexColors.forEach((color) => {
        const options: ExportOptions = { backgroundColor: color };
        const result = chartExporter.validateExportOptions(options);
        expect(result.isValid).toBe(false);
      });
    });

    it("should validate CSS color names", () => {
      const validColorNames = ["white", "black", "red", "transparent"];

      validColorNames.forEach((color) => {
        const options: ExportOptions = { backgroundColor: color };
        const result = chartExporter.validateExportOptions(options);
        expect(result.isValid).toBe(true);
      });
    });

    it("should validate RGB/RGBA colors", () => {
      const validRgbColors = [
        "rgb(255,255,255)",
        "rgba(255,255,255,1)",
        "hsl(0,0%,100%)",
        "hsla(0,0%,100%,1)",
      ];

      validRgbColors.forEach((color) => {
        const options: ExportOptions = { backgroundColor: color };
        const result = chartExporter.validateExportOptions(options);
        expect(result.isValid).toBe(true);
      });
    });
  });

  describe("edge cases", () => {
    it("should handle empty export options", () => {
      const result = chartExporter.validateExportOptions({});
      expect(result.isValid).toBe(true);
    });

    it("should handle boundary values for dimensions", () => {
      const validBoundary: ExportOptions = {
        width: 100,
        height: 4000,
        quality: 0.1,
      };

      const result = chartExporter.validateExportOptions(validBoundary);
      expect(result.isValid).toBe(true);
    });

    it("should handle multiple validation errors", () => {
      const invalidOptions: ExportOptions = {
        width: 50,
        height: 5000,
        quality: 2.0,
        backgroundColor: "invalid",
      };

      const result = chartExporter.validateExportOptions(invalidOptions);
      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(1);
    });
  });
});
