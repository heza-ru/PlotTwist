import { describe, it, expect, beforeEach } from "vitest";
import { ChartRenderer } from "../services/ChartRenderer";
import { ChartData, ChartType } from "../types";

describe("ChartRenderer", () => {
  let chartRenderer: ChartRenderer;
  let mockChartData: ChartData;

  beforeEach(() => {
    chartRenderer = new ChartRenderer();
    mockChartData = {
      labels: ["Q1", "Q2", "Q3", "Q4"],
      datasets: [
        {
          label: "Revenue",
          data: [100, 150, 120, 180],
          backgroundColor: ["#2563eb"],
          borderColor: "#1e40af",
          borderWidth: 2,
        },
      ],
      metadata: {
        id: "test-chart-1",
        title: "Quarterly Revenue Analysis",
        chartType: "bar",
        xAxisLabel: "Quarter",
        yAxisLabel: "Revenue (K)",
        generatedAt: new Date("2023-01-01"),
        originalPrompt: "quarterly revenue",
      },
    };
  });

  describe("createChart", () => {
    it("should create a bar chart configuration", () => {
      const config = chartRenderer.createChart(mockChartData);

      expect(config.type).toBe("bar");
      expect(config.data.labels).toEqual(["Q1", "Q2", "Q3", "Q4"]);
      expect(config.data.datasets).toHaveLength(1);
      expect(config.data.datasets[0].label).toBe("Revenue");
      expect(config.data.datasets[0].data).toEqual([100, 150, 120, 180]);
    });

    it("should create a line chart configuration", () => {
      mockChartData.metadata.chartType = "line";
      const config = chartRenderer.createChart(mockChartData);

      expect(config.type).toBe("line");
      expect(config.options?.elements?.line?.tension).toBe(0.1);
      expect(config.options?.elements?.line?.borderWidth).toBe(3);
      expect(config.options?.elements?.point?.radius).toBe(4);
    });

    it("should create a pie chart configuration", () => {
      mockChartData.metadata.chartType = "pie";
      const config = chartRenderer.createChart(mockChartData);

      expect(config.type).toBe("pie");
      expect(config.options?.plugins?.legend?.position).toBe("right");
      expect(config.options?.elements?.arc?.borderWidth).toBe(2);
      expect(config.options?.elements?.arc?.borderColor).toBe("#ffffff");
    });

    it("should create a scatter chart configuration", () => {
      mockChartData.metadata.chartType = "scatter";
      const config = chartRenderer.createChart(mockChartData);

      expect(config.type).toBe("scatter");
      expect(config.options?.scales?.x?.type).toBe("linear");
      expect(config.options?.scales?.x?.position).toBe("bottom");
      expect(config.options?.elements?.point?.radius).toBe(5);
    });

    it("should create a histogram chart configuration", () => {
      mockChartData.metadata.chartType = "histogram";
      const config = chartRenderer.createChart(mockChartData);

      expect(config.type).toBe("bar");
      expect(config.options?.plugins?.legend?.display).toBe(false);
      expect(config.options?.scales?.y?.title?.text).toBe("Frequency");
    });

    it("should default to bar chart for unknown chart types", () => {
      mockChartData.metadata.chartType = "unknown" as ChartType;
      const config = chartRenderer.createChart(mockChartData);

      expect(config.type).toBe("bar");
    });
  });

  describe("applyProfessionalStyling", () => {
    it("should apply professional styling to chart configuration", () => {
      const basicConfig = {
        type: "bar" as const,
        data: { labels: [], datasets: [] },
        options: {},
      };

      const styledConfig = chartRenderer.applyProfessionalStyling(basicConfig);

      expect(styledConfig.options?.responsive).toBe(true);
      expect(styledConfig.options?.maintainAspectRatio).toBe(false);
      expect(styledConfig.options?.plugins?.legend?.display).toBe(true);
      expect(styledConfig.options?.plugins?.legend?.position).toBe("top");
      expect(styledConfig.options?.plugins?.title?.display).toBe(true);
    });

    it("should preserve existing options while adding professional styling", () => {
      const configWithOptions = {
        type: "bar" as const,
        data: { labels: [], datasets: [] },
        options: {
          scales: {
            x: { display: true },
          },
          plugins: {
            title: { text: "Custom Title" },
          },
        },
      };

      const styledConfig =
        chartRenderer.applyProfessionalStyling(configWithOptions);

      expect(styledConfig.options?.scales?.x?.display).toBe(true);
      expect(styledConfig.options?.plugins?.title?.text).toBe("Custom Title");
      expect(styledConfig.options?.responsive).toBe(true);
    });

    it("should apply professional fonts", () => {
      const config = {
        type: "bar" as const,
        data: { labels: [], datasets: [] },
        options: {},
      };

      const styledConfig = chartRenderer.applyProfessionalStyling(config);

      expect(
        styledConfig.options?.plugins?.legend?.labels?.font?.family
      ).toContain("Inter");
      expect(styledConfig.options?.plugins?.title?.font?.family).toContain(
        "Inter"
      );
      expect(styledConfig.options?.plugins?.title?.font?.weight).toBe("bold");
    });
  });

  describe("chart type specific styling", () => {
    it("should apply correct styling for bar charts", () => {
      const config = chartRenderer.createChart(mockChartData);

      expect(config.options?.scales?.x?.grid?.display).toBe(false);
      expect(config.options?.scales?.y?.grid?.color).toBe("rgba(0, 0, 0, 0.1)");
      expect(config.options?.scales?.x?.title?.text).toBe("Quarter");
      expect(config.options?.scales?.y?.title?.text).toBe("Revenue (K)");
    });

    it("should apply correct styling for line charts", () => {
      mockChartData.metadata.chartType = "line";
      const config = chartRenderer.createChart(mockChartData);

      expect(config.options?.elements?.line?.tension).toBe(0.1);
      expect(config.options?.elements?.line?.borderWidth).toBe(3);
      expect(config.options?.elements?.point?.radius).toBe(4);
      expect(config.options?.elements?.point?.hoverRadius).toBe(6);
    });

    it("should handle multiple datasets", () => {
      mockChartData.datasets.push({
        label: "Profit",
        data: [50, 75, 60, 90],
        backgroundColor: ["#dc2626"],
        borderColor: "#b91c1c",
        borderWidth: 2,
      });

      const config = chartRenderer.createChart(mockChartData);

      expect(config.data.datasets).toHaveLength(2);
      expect(config.data.datasets[0].label).toBe("Revenue");
      expect(config.data.datasets[1].label).toBe("Profit");
    });
  });

  describe("color management", () => {
    it("should apply professional colors to datasets", () => {
      const config = chartRenderer.createChart(mockChartData);

      expect(config.data.datasets[0].backgroundColor).toMatch(
        /^#[0-9a-f]{6}$/i
      );
      expect(config.data.datasets[0].borderColor).toMatch(/^#[0-9a-f]{6}$/i);
    });

    it("should apply different colors for pie chart slices", () => {
      mockChartData.metadata.chartType = "pie";
      mockChartData.datasets[0].data = [25, 30, 20, 25];

      const config = chartRenderer.createChart(mockChartData);

      expect(Array.isArray(config.data.datasets[0].backgroundColor)).toBe(true);
      expect((config.data.datasets[0].backgroundColor as string[]).length).toBe(
        4
      );
    });

    it("should handle scatter plot data transformation", () => {
      mockChartData.metadata.chartType = "scatter";
      const config = chartRenderer.createChart(mockChartData);

      expect(config.data.datasets[0].data).toEqual([
        { x: 1, y: 100 },
        { x: 2, y: 150 },
        { x: 3, y: 120 },
        { x: 4, y: 180 },
      ]);
    });
  });

  describe("accessibility and usability", () => {
    it("should include proper title configuration", () => {
      const config = chartRenderer.createChart(mockChartData);

      expect(config.options?.plugins?.title?.display).toBe(true);
      expect(config.options?.plugins?.title?.text).toBe(
        "Quarterly Revenue Analysis"
      );
    });

    it("should include proper axis labels", () => {
      const config = chartRenderer.createChart(mockChartData);

      expect(config.options?.scales?.x?.title?.display).toBe(true);
      expect(config.options?.scales?.x?.title?.text).toBe("Quarter");
      expect(config.options?.scales?.y?.title?.display).toBe(true);
      expect(config.options?.scales?.y?.title?.text).toBe("Revenue (K)");
    });

    it("should configure tooltips for better user experience", () => {
      const config = chartRenderer.createChart(mockChartData);

      expect(config.options?.plugins?.tooltip?.backgroundColor).toBe(
        "rgba(0, 0, 0, 0.8)"
      );
      expect(config.options?.plugins?.tooltip?.cornerRadius).toBe(6);
      expect(config.options?.plugins?.tooltip?.displayColors).toBe(true);
    });

    it("should make charts responsive", () => {
      const config = chartRenderer.createChart(mockChartData);

      expect(config.options?.responsive).toBe(true);
      expect(config.options?.maintainAspectRatio).toBe(false);
    });
  });
});
