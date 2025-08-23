import { ChartData, ChartType, ChartMetadata, Dataset, ExtractedKeywords, TrendType } from '../types';

// Cache implementation
const dataCache = new Map<string, { data: ChartData; timestamp: number }>();
const keywordCache = new Map<string, any>();
const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

export class DataFabricator {
  private readonly nonsensicalPrefixes = [
    "Quantum", "Neo", "Cyber", "Ultra", "Mega", "Super", "Hyper", "Meta", "Proto", "Alpha"
  ];

  private readonly nonsensicalSuffixes = [
    "Matrix", "Nexus", "Core", "Engine", "System", "Network", "Protocol", "Framework", "Module"
  ];

  private readonly categoryTemplates = [
    "Region {0}", "Department {0}", "Product {0}", "Team {0}", "Branch {0}"
  ];

  /**
   * Generate chart data from prompt - Public method
   */
  generateDataFromPrompt(
    prompt: string,
    keywords: ExtractedKeywords,
    chartType: ChartType,
    dataPointCount: number = 8,
    forceRegeneration: boolean = false
  ): ChartData {
    const metadata = this.generateChartMetadata(prompt, keywords, chartType);
    const labels = this.generateLabelsFromPrompt(prompt, keywords, chartType, dataPointCount);
    const datasets = this.generateDatasetsFromPrompt(prompt, keywords, chartType, dataPointCount);

    return {
      labels,
      datasets,
      metadata,
    };
  }

  /**
   * Generate chart metadata
   */
  private generateChartMetadata(
    prompt: string,
    keywords: ExtractedKeywords,
    chartType: ChartType
  ): ChartMetadata {
    const title = this.generateTitleFromPrompt(prompt, keywords);
    const xAxisLabel = this.generateAxisLabelFromPrompt(keywords, "x");
    const yAxisLabel = this.generateAxisLabelFromPrompt(keywords, "y");

    return {
      id: this.generateId(),
      title,
      chartType,
      xAxisLabel,
      yAxisLabel,
      generatedAt: new Date(),
      originalPrompt: prompt,
    };
  }

  /**
   * Generate title from prompt
   */
  private generateTitleFromPrompt(prompt: string, keywords: ExtractedKeywords): string {
    if (keywords.entities.length > 0 && keywords.metrics.length > 0) {
      const entity = keywords.entities[0];
      const metric = keywords.metrics[0];
      return `${entity} ${metric} Analysis`;
    }

    if (keywords.entities.length > 0) {
      const entity = keywords.entities[0];
      return `${entity} Overview`;
    }

    return `${this.nonsensicalPrefixes[Math.floor(Math.random() * this.nonsensicalPrefixes.length)]} Analysis`;
  }

  /**
   * Generate axis labels
   */
  private generateAxisLabelFromPrompt(keywords: ExtractedKeywords, axis: "x" | "y"): string {
    if (axis === "x") {
      if (keywords.timeReferences.length > 0) {
        return "Time Period";
      }
      if (keywords.entities.length > 0) {
        return "Categories";
      }
    } else {
      if (keywords.metrics.length > 0) {
        return keywords.metrics[0];
      }
    }
    return axis === "x" ? "Categories" : "Values";
  }

  /**
   * Generate labels from prompt
   */
  private generateLabelsFromPrompt(
    prompt: string,
    keywords: ExtractedKeywords,
    chartType: ChartType,
    count: number
  ): string[] {
    // Use time references if available
    if (keywords.timeReferences.length > 0) {
      return this.generateTimeBasedLabels(keywords.timeReferences, count);
    }

    // Use entities if available
    if (keywords.entities.length > 0) {
      return this.generateEntityBasedLabels(keywords.entities, count);
    }

    // Use metrics
    if (keywords.metrics.length > 0) {
      return this.generateMetricBasedLabels(keywords.metrics, count);
    }

    // Fallback to nonsensical labels
    return this.createNonsensicalLabels([], count);
  }

  /**
   * Generate time-based labels
   */
  private generateTimeBasedLabels(timeReferences: readonly string[], count: number): string[] {
    const labels: string[] = [];
    
    for (let i = 0; i < Math.min(count, timeReferences.length); i++) {
      labels.push(timeReferences[i]);
    }

    // Fill remaining with generated time labels
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    while (labels.length < count) {
      labels.push(months[labels.length % months.length]);
    }

    return labels.slice(0, count);
  }

  /**
   * Generate entity-based labels
   */
  private generateEntityBasedLabels(entities: readonly string[], count: number): string[] {
    const labels: string[] = [];
    
    for (let i = 0; i < Math.min(count, entities.length); i++) {
      labels.push(entities[i]);
    }

    // Fill remaining with variations
    while (labels.length < count) {
      const entity = entities[Math.floor(Math.random() * entities.length)];
      const prefix = this.nonsensicalPrefixes[Math.floor(Math.random() * this.nonsensicalPrefixes.length)];
      labels.push(`${prefix} ${entity}`);
    }

    return labels.slice(0, count);
  }

  /**
   * Generate metric-based labels
   */
  private generateMetricBasedLabels(metrics: readonly string[], count: number): string[] {
    const labels: string[] = [];
    
    for (let i = 0; i < Math.min(count, metrics.length); i++) {
      labels.push(metrics[i]);
    }

    while (labels.length < count) {
      const metric = metrics[Math.floor(Math.random() * metrics.length)];
      const prefix = this.nonsensicalPrefixes[Math.floor(Math.random() * this.nonsensicalPrefixes.length)];
      labels.push(`${prefix} ${metric}`);
    }

    return labels.slice(0, count);
  }

  /**
   * Generate nonsensical labels
   */
  private createNonsensicalLabels(baseKeywords: string[], count: number): string[] {
    const labels: string[] = [];

    for (let i = 0; i < count; i++) {
      const template = this.categoryTemplates[Math.floor(Math.random() * this.categoryTemplates.length)];
      labels.push(template.replace("{0}", String.fromCharCode(65 + i)));
    }

    return labels;
  }

  /**
   * Generate datasets from prompt with chart-type specific logic
   */
  private generateDatasetsFromPrompt(
    prompt: string,
    keywords: ExtractedKeywords,
    chartType: ChartType,
    dataPointCount: number
  ): Dataset[] {
    const datasets: Dataset[] = [];
    let datasetCount = 1;
    
    // Determine dataset count based on chart type
    switch (chartType) {
      case "pie":
      case "sunburst":
      case "treemap":
      case "funnel":
        datasetCount = 1;
        break;
      case "line":
      case "area":
      case "themeriver":
        datasetCount = Math.min(3, Math.max(1, keywords.entities.length));
        break;
      case "bar":
      case "stacked-bar":
      case "heatmap":
        datasetCount = Math.min(2, Math.max(1, keywords.entities.length));
        break;
      case "bubble":
      case "wordcloud":
        datasetCount = 1; // Special data format
        break;
      default:
        datasetCount = 1;
    }

    for (let i = 0; i < datasetCount; i++) {
      const data = this.generateChartSpecificData(dataPointCount, chartType, i);
      
      const dataset: Dataset = {
        label: this.generateDatasetLabel(keywords.entities, i),
        data: data,
        backgroundColor: this.generateColors(dataPointCount, chartType),
        borderColor: this.needsBorderColor(chartType) ? this.generateBorderColor() : undefined,
        borderWidth: this.getBorderWidth(chartType),
        fill: this.shouldFill(chartType),
      };

      datasets.push(dataset);
    }

    return datasets;
  }

  /**
   * Generate chart-specific data with appropriate patterns
   */
  private generateChartSpecificData(count: number, chartType: ChartType, datasetIndex: number): any[] {
    const range = this.getBaseRange(chartType);
    
    switch (chartType) {
      case "scatter":
        return this.generateScatterData(count, range);
      case "bubble":
      case "wordcloud":
        return this.generateBubbleData(count, range);
      case "treemap":
        return this.generateTreemapData(count, range);
      case "candlestick":
        return this.generateCandlestickData(count, range);
      case "funnel":
        return this.generateFunnelData(count, range);
      case "gantt":
        return this.generateGanttData(count, range);
      default:
        return this.generateBaseData(count, chartType);
    }
  }

  /**
   * Generate scatter plot data (x, y coordinates)
   */
  private generateScatterData(count: number, range: { min: number; max: number }): { x: number; y: number }[] {
    const data = [];
    for (let i = 0; i < count; i++) {
      data.push({
        x: Math.random() * (range.max - range.min) + range.min,
        y: Math.random() * (range.max - range.min) + range.min
      });
    }
    return data;
  }

  /**
   * Generate bubble chart data (x, y, r)
   */
  private generateBubbleData(count: number, range: { min: number; max: number }): { x: number; y: number; r: number }[] {
    const data = [];
    for (let i = 0; i < count; i++) {
      data.push({
        x: Math.random() * (range.max - range.min) + range.min,
        y: Math.random() * (range.max - range.min) + range.min,
        r: Math.random() * 20 + 5 // Bubble radius
      });
    }
    return data;
  }

  /**
   * Generate treemap data (simulated as bubble positions)
   */
  private generateTreemapData(count: number, range: { min: number; max: number }): number[] {
    const data = [];
    for (let i = 0; i < count; i++) {
      data.push(Math.random() * (range.max - range.min) + range.min);
    }
    return data.sort((a, b) => b - a); // Sort descending for treemap effect
  }

  /**
   * Generate candlestick data (OHLC simulation)
   */
  private generateCandlestickData(count: number, range: { min: number; max: number }): number[] {
    const data = [];
    let lastValue = (range.min + range.max) / 2;
    
    for (let i = 0; i < count; i++) {
      const change = (Math.random() - 0.5) * (range.max - range.min) * 0.1;
      lastValue = Math.max(range.min, Math.min(range.max, lastValue + change));
      data.push(Math.round(lastValue * 100) / 100);
    }
    return data;
  }

  /**
   * Generate funnel data (decreasing values)
   */
  private generateFunnelData(count: number, range: { min: number; max: number }): number[] {
    const data = [];
    const step = (range.max - range.min) / count;
    
    for (let i = 0; i < count; i++) {
      const baseValue = range.max - (step * i);
      const variation = baseValue * 0.1 * (Math.random() - 0.5);
      data.push(Math.max(range.min, baseValue + variation));
    }
    return data;
  }

  /**
   * Generate Gantt chart data (timeline durations)
   */
  private generateGanttData(count: number, range: { min: number; max: number }): number[] {
    const data = [];
    for (let i = 0; i < count; i++) {
      data.push(Math.random() * (range.max - range.min) + range.min);
    }
    return data;
  }

  /**
   * Determine if chart type needs border color
   */
  private needsBorderColor(chartType: ChartType): boolean {
    return ["line", "area", "radar", "candlestick", "themeriver"].includes(chartType);
  }

  /**
   * Get appropriate border width for chart type
   */
  private getBorderWidth(chartType: ChartType): number {
    switch (chartType) {
      case "line":
      case "area":
        return 3;
      case "radar":
        return 2;
      case "candlestick":
        return 2;
      default:
        return 1;
    }
  }

  /**
   * Determine if chart should be filled
   */
  private shouldFill(chartType: ChartType): boolean | undefined {
    switch (chartType) {
      case "area":
      case "radar":
      case "themeriver":
        return true;
      case "line":
      case "scatter":
      case "candlestick":
        return false;
      default:
        return undefined;
    }
  }

  /**
   * Generate dataset label
   */
  private generateDatasetLabel(entities: readonly string[], index: number): string {
    if (entities.length > index) {
      return entities[index];
    }

    const prefix = this.nonsensicalPrefixes[Math.floor(Math.random() * this.nonsensicalPrefixes.length)];
    return `${prefix} Dataset ${String.fromCharCode(65 + index)}`;
  }

  /**
   * Generate base data
   */
  private generateBaseData(count: number, chartType: ChartType): number[] {
    const data: number[] = [];
    const range = this.getBaseRange(chartType);

    for (let i = 0; i < count; i++) {
      const value = Math.random() * (range.max - range.min) + range.min;
      data.push(value);
    }

    return data;
  }

  /**
   * Get base range for chart type with specific ranges for different chart types
   */
  private getBaseRange(chartType: ChartType): { min: number; max: number } {
    switch (chartType) {
      case "pie":
      case "sunburst":
        return { min: 10, max: 100 };
      case "line":
      case "area":
      case "themeriver":
        return { min: 0, max: 1000 };
      case "scatter":
      case "bubble":
        return { min: 0, max: 100 };
      case "wordcloud":
        return { min: 5, max: 50 };
      case "treemap":
        return { min: 100, max: 1000 };
      case "candlestick":
        return { min: 50, max: 150 };
      case "funnel":
        return { min: 20, max: 100 };
      case "gantt":
        return { min: 1, max: 30 }; // Days
      case "heatmap":
        return { min: 0, max: 10 };
      case "sankey":
      case "flow":
        return { min: 10, max: 200 };
      default:
        return { min: 0, max: 500 };
    }
  }

  /**
   * Generate colors with chart-type specific logic
   */
  private generateColors(count: number, chartType: ChartType): string[] {
    const colors = [
      "#4a9eff", "#00d4aa", "#f5576c", "#ffb800", "#3742fa",
      "#ff6b80", "#00f2c3", "#66b3ff", "#ff8c42", "#7c4dff"
    ];

    switch (chartType) {
      case "pie":
      case "sunburst":
      case "treemap":
        return colors.slice(0, count);
      case "heatmap":
        return this.generateHeatmapColors(count);
      case "wordcloud":
        return this.generateWordCloudColors(count);
      case "line":
      case "area":
      case "themeriver":
        return colors.map(color => `${color}80`); // Add transparency
      case "bubble":
      case "scatter":
        return colors.map(color => `${color}90`); // Slight transparency
      default:
        return colors.map(color => `${color}CC`); // Default transparency
    }
  }

  /**
   * Generate heatmap-specific colors (intensity gradient)
   */
  private generateHeatmapColors(count: number): string[] {
    const heatColors = ["#2563eb", "#3b82f6", "#60a5fa", "#93c5fd", "#dbeafe"];
    const colors = [];
    for (let i = 0; i < count; i++) {
      colors.push(heatColors[i % heatColors.length]);
    }
    return colors;
  }

  /**
   * Generate word cloud specific colors
   */
  private generateWordCloudColors(count: number): string[] {
    const wordColors = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#3b82f6", "#8b5cf6", "#ec4899"];
    const colors = [];
    for (let i = 0; i < count; i++) {
      colors.push(wordColors[i % wordColors.length]);
    }
    return colors;
  }

  /**
   * Generate border color
   */
  private generateBorderColor(): string {
    const colors = ["#4a9eff", "#00d4aa", "#f5576c"];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
}