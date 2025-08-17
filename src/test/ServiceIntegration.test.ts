import { describe, it, expect } from "vitest";
import { PromptProcessor } from "../services/PromptProcessor";
import { DataFabricator } from "../services/DataFabricator";
import { ChartRenderer } from "../services/ChartRenderer";
import { ChartExporter } from "../services/ChartExporter";

describe("Service Integration", () => {
  it("integrates PromptProcessor with DataFabricator", () => {
    const promptProcessor = new PromptProcessor();
    const dataFabricator = new DataFabricator();

    // Extract keywords from a prompt
    const keywords = promptProcessor.extractKeywords(
      "unicorn startups vs coffee consumption quarterly"
    );

    expect(keywords.entities).toContain("unicorn");
    expect(keywords.entities).toContain("startups");
    expect(keywords.metrics).toContain("consumption");
    expect(keywords.timeReferences.length).toBeGreaterThan(0);
    expect(keywords.relationships).toContain("vs");

    // Infer chart type
    const chartType = promptProcessor.inferChartType(keywords);
    expect(["bar", "line", "pie", "scatter"].includes(chartType)).toBe(true);

    // Generate data using the keywords
    const allKeywords = [
      ...keywords.entities,
      ...keywords.metrics,
      ...keywords.timeReferences,
      ...keywords.relationships,
    ];

    const chartData = dataFabricator.generateRandomData(
      allKeywords,
      chartType,
      6
    );

    expect(chartData.labels).toHaveLength(6);
    expect(chartData.datasets).toHaveLength(1);
    expect(chartData.metadata.chartType).toBe(chartType);
    expect(chartData.metadata.title).toBeTruthy();
  });

  it("integrates ChartRenderer with generated data", () => {
    const dataFabricator = new DataFabricator();
    const chartRenderer = new ChartRenderer();

    // Generate test data
    const chartData = dataFabricator.generateRandomData(
      ["test", "data"],
      "bar",
      4
    );

    // Create chart configuration
    const chartConfig = chartRenderer.createChart(chartData);

    expect(chartConfig.type).toBe("bar");
    expect(chartConfig.data).toBeDefined();
    expect(chartConfig.data.labels).toHaveLength(4);
    expect(chartConfig.data.datasets).toHaveLength(1);
    expect(chartConfig.options).toBeDefined();
    expect(chartConfig.options?.plugins?.title?.text).toBe(
      chartData.metadata.title
    );
  });

  it("validates ChartExporter functionality", () => {
    const chartExporter = new ChartExporter();

    // Test filename generation
    const filename = chartExporter.generateFilename(
      "unicorn startups vs coffee",
      "png"
    );
    expect(filename).toMatch(/unicorn.*startups.*coffee.*\.png$/);
    expect(filename).toMatch(/\d{4}-\d{2}-\d{2}/); // Should include date

    // Test optimal dimensions
    const barDimensions = chartExporter.getOptimalDimensions("bar");
    expect(barDimensions.width).toBe(800);
    expect(barDimensions.height).toBe(600);

    const pieDimensions = chartExporter.getOptimalDimensions("pie");
    expect(pieDimensions.width).toBe(600);
    expect(pieDimensions.height).toBe(600);

    // Test export options validation
    const validOptions = chartExporter.validateExportOptions({
      width: 800,
      height: 600,
      quality: 0.9,
      backgroundColor: "#ffffff",
    });
    expect(validOptions.isValid).toBe(true);

    const invalidOptions = chartExporter.validateExportOptions({
      width: 50, // Too small
      quality: 2.0, // Too high
    });
    expect(invalidOptions.isValid).toBe(false);
    expect(invalidOptions.errors).toContain(
      "Width must be between 100 and 4000 pixels"
    );
    expect(invalidOptions.errors).toContain(
      "Quality must be between 0.1 and 1.0"
    );
  });

  it("demonstrates complete workflow integration", () => {
    const promptProcessor = new PromptProcessor();
    const dataFabricator = new DataFabricator();
    const chartRenderer = new ChartRenderer();
    const chartExporter = new ChartExporter();

    // Complete workflow
    const prompt = "quarterly sales performance vs market trends";

    // Step 1: Process prompt
    const keywords = promptProcessor.extractKeywords(prompt);
    const chartType = promptProcessor.inferChartType(keywords);

    // Step 2: Generate data
    const allKeywords = [
      ...keywords.entities,
      ...keywords.metrics,
      ...keywords.timeReferences,
      ...keywords.relationships,
    ];
    const chartData = dataFabricator.generateRandomData(
      allKeywords,
      chartType,
      8
    );
    chartData.metadata.originalPrompt = prompt;

    // Step 3: Create chart configuration
    const chartConfig = chartRenderer.createChart(chartData);

    // Step 4: Prepare for export
    const filename = chartExporter.generateFilename(prompt, "png");
    const dimensions = chartExporter.getOptimalDimensions(chartType);

    // Verify the complete workflow
    expect(chartData.metadata.originalPrompt).toBe(prompt);
    expect(chartConfig.type).toBe(chartType);
    expect(filename).toMatch(/quarterly.*sales.*performance/);
    expect(dimensions.width).toBeGreaterThan(0);
    expect(dimensions.height).toBeGreaterThan(0);
  });
});
