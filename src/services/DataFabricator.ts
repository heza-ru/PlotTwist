import {
  ChartType,
  ChartData,
  ChartMetadata,
  Dataset,
  TrendType,
} from "../types";

export class DataFabricator {
  private readonly nonsensicalPrefixes = [
    "Quantum",
    "Digital",
    "Virtual",
    "Cosmic",
    "Nano",
    "Bio",
    "Cyber",
    "Ultra",
    "Mega",
    "Super",
    "Hyper",
    "Meta",
    "Neo",
    "Proto",
    "Pseudo",
    "Semi",
  ];

  private readonly nonsensicalSuffixes = [
    "Metrics",
    "Indicators",
    "Coefficients",
    "Ratios",
    "Indices",
    "Factors",
    "Parameters",
    "Variables",
    "Elements",
    "Components",
    "Units",
    "Measures",
  ];

  private readonly timeLabels = {
    quarterly: [
      "Q1 2020",
      "Q2 2020",
      "Q3 2020",
      "Q4 2020",
      "Q1 2021",
      "Q2 2021",
      "Q3 2021",
      "Q4 2021",
    ],
    monthly: [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ],
    yearly: ["2019", "2020", "2021", "2022", "2023", "2024"],
    daily: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  };

  private readonly categoryTemplates = [
    "Region {0}",
    "Department {0}",
    "Product {0}",
    "Team {0}",
    "Branch {0}",
    "Division {0}",
    "Unit {0}",
    "Sector {0}",
    "Group {0}",
    "Category {0}",
  ];

  /**
   * Generate realistic but nonsensical data ranges
   */
  generateRandomData(
    keywords: string[],
    chartType: ChartType,
    dataPointCount: number = 6
  ): ChartData {
    const metadata = this.generateChartMetadata(keywords, chartType);
    const labels = this.generateLabels(keywords, chartType, dataPointCount);
    const datasets = this.generateDatasets(keywords, chartType, dataPointCount);

    return {
      labels,
      datasets,
      metadata,
    };
  }

  /**
   * Create nonsensical labels based on keywords
   */
  createNonsensicalLabels(baseKeywords: string[], count: number = 6): string[] {
    const labels: string[] = [];

    // If we have time-related keywords, generate time-based labels
    if (this.hasTimeKeywords(baseKeywords)) {
      return this.generateTimeBasedLabels(count);
    }

    // Generate category-based labels
    for (let i = 0; i < count; i++) {
      if (baseKeywords.length > 0 && Math.random() > 0.5) {
        // Use base keywords with nonsensical modifiers
        const keyword =
          baseKeywords[Math.floor(Math.random() * baseKeywords.length)];
        const prefix =
          this.nonsensicalPrefixes[
            Math.floor(Math.random() * this.nonsensicalPrefixes.length)
          ];
        labels.push(`${prefix} ${keyword}`);
      } else {
        // Use template-based labels
        const template =
          this.categoryTemplates[
            Math.floor(Math.random() * this.categoryTemplates.length)
          ];
        labels.push(template.replace("{0}", String.fromCharCode(65 + i))); // A, B, C, etc.
      }
    }

    return labels;
  }

  /**
   * Apply fake trends to data (growth, decline, spikes)
   */
  applyFakeTrends(baseData: number[], trendType: TrendType): number[] {
    const data = [...baseData];

    switch (trendType) {
      case "growth":
        return data.map(
          (value, index) =>
            value * (1 + index * 0.1 + (Math.random() * 0.2 - 0.1))
        );

      case "decline":
        return data.map(
          (value, index) =>
            value * (1 - index * 0.08 + (Math.random() * 0.15 - 0.075))
        );

      case "spike":
        const spikeIndex = Math.floor(Math.random() * data.length);
        return data.map((value, index) =>
          index === spikeIndex
            ? value * (2 + Math.random() * 2)
            : value * (0.8 + Math.random() * 0.4)
        );

      case "cyclical":
        return data.map(
          (value, index) =>
            value *
            (1 +
              Math.sin((index * Math.PI) / 3) * 0.3 +
              (Math.random() * 0.2 - 0.1))
        );

      case "random":
      default:
        return data.map((value) => value * (0.5 + Math.random()));
    }
  }

  private generateChartMetadata(
    keywords: string[],
    chartType: ChartType
  ): ChartMetadata {
    const title = this.generateNonsensicalTitle(keywords);
    const xAxisLabel = this.generateAxisLabel(keywords, "x");
    const yAxisLabel = this.generateAxisLabel(keywords, "y");

    return {
      id: this.generateId(),
      title,
      chartType,
      xAxisLabel,
      yAxisLabel,
      generatedAt: new Date(),
      originalPrompt: keywords.join(" "),
    };
  }

  private generateLabels(
    keywords: string[],
    chartType: ChartType,
    count: number
  ): string[] {
    if (chartType === "pie") {
      return this.createNonsensicalLabels(keywords, Math.min(count, 8)); // Pie charts work better with fewer slices
    }

    if (this.hasTimeKeywords(keywords)) {
      return this.generateTimeBasedLabels(count);
    }

    return this.createNonsensicalLabels(keywords, count);
  }

  private generateDatasets(
    keywords: string[],
    chartType: ChartType,
    dataPointCount: number
  ): Dataset[] {
    const datasets: Dataset[] = [];
    const datasetCount =
      chartType === "pie"
        ? 1
        : Math.min(3, Math.max(1, Math.floor(Math.random() * 2) + 1));

    for (let i = 0; i < datasetCount; i++) {
      const baseData = this.generateBaseData(dataPointCount, chartType);
      const trendType = this.getRandomTrendType();
      const data = this.applyFakeTrends(baseData, trendType);

      const dataset: Dataset = {
        label: this.generateDatasetLabel(keywords, i),
        data: data.map((value) => Math.round(value * 100) / 100), // Round to 2 decimal places
        backgroundColor: this.generateColors(dataPointCount, chartType),
        borderColor:
          chartType === "line" ? this.generateBorderColor() : undefined,
        borderWidth: chartType === "line" ? 2 : 1,
        fill: chartType === "line" ? false : undefined,
      };

      datasets.push(dataset);
    }

    return datasets;
  }

  private generateBaseData(count: number, chartType: ChartType): number[] {
    const data: number[] = [];
    const baseRange = this.getBaseRange(chartType);

    for (let i = 0; i < count; i++) {
      const value =
        baseRange.min + Math.random() * (baseRange.max - baseRange.min);
      data.push(value);
    }

    return data;
  }

  private getBaseRange(chartType: ChartType): { min: number; max: number } {
    switch (chartType) {
      case "pie":
        return { min: 5, max: 50 }; // Percentages work well for pie charts
      case "scatter":
        return { min: 0, max: 100 };
      case "line":
        return { min: 10, max: 1000 };
      case "bar":
      default:
        return { min: 1, max: 500 };
    }
  }

  private generateNonsensicalTitle(keywords: string[]): string {
    if (keywords.length === 0) {
      return "Quantum Efficiency Metrics Analysis";
    }

    const prefix =
      this.nonsensicalPrefixes[
        Math.floor(Math.random() * this.nonsensicalPrefixes.length)
      ];
    const suffix =
      this.nonsensicalSuffixes[
        Math.floor(Math.random() * this.nonsensicalSuffixes.length)
      ];
    const keyword = keywords[Math.floor(Math.random() * keywords.length)];

    return `${prefix} ${keyword} ${suffix}`;
  }

  private generateAxisLabel(keywords: string[], axis: "x" | "y"): string {
    if (axis === "x") {
      if (this.hasTimeKeywords(keywords)) {
        return "Time Period";
      }
      return "Categories";
    } else {
      const suffix =
        this.nonsensicalSuffixes[
          Math.floor(Math.random() * this.nonsensicalSuffixes.length)
        ];
      return `${suffix} (Units)`;
    }
  }

  private generateDatasetLabel(keywords: string[], index: number): string {
    if (keywords.length > index) {
      const prefix =
        this.nonsensicalPrefixes[
          Math.floor(Math.random() * this.nonsensicalPrefixes.length)
        ];
      return `${prefix} ${keywords[index]}`;
    }

    return `Dataset ${String.fromCharCode(65 + index)}`; // Dataset A, B, C, etc.
  }

  private generateColors(count: number, chartType: ChartType): string[] {
    const colors = [
      "#FF6384",
      "#36A2EB",
      "#FFCE56",
      "#4BC0C0",
      "#9966FF",
      "#FF9F40",
      "#FF6384",
      "#C9CBCF",
      "#4BC0C0",
      "#FF6384",
      "#36A2EB",
      "#FFCE56",
    ];

    if (chartType === "pie") {
      return colors.slice(0, count);
    }

    // For other chart types, use a single color per dataset
    return [colors[Math.floor(Math.random() * colors.length)]];
  }

  private generateBorderColor(): string {
    const colors = [
      "#FF6384",
      "#36A2EB",
      "#FFCE56",
      "#4BC0C0",
      "#9966FF",
      "#FF9F40",
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  private hasTimeKeywords(keywords: string[]): boolean {
    const timeKeywords = [
      "time",
      "quarterly",
      "monthly",
      "yearly",
      "daily",
      "trend",
      "over",
    ];
    return keywords.some((keyword) =>
      timeKeywords.some((timeKeyword) =>
        keyword.toLowerCase().includes(timeKeyword)
      )
    );
  }

  private generateTimeBasedLabels(count: number): string[] {
    const timeTypes = Object.keys(this.timeLabels) as Array<
      keyof typeof this.timeLabels
    >;
    const selectedType =
      timeTypes[Math.floor(Math.random() * timeTypes.length)];
    const labels = this.timeLabels[selectedType];

    // Return a subset of the labels, ensuring we don't exceed the available labels
    const startIndex = Math.floor(
      Math.random() * Math.max(1, labels.length - count + 1)
    );
    return labels.slice(startIndex, startIndex + count);
  }

  private getRandomTrendType(): TrendType {
    const trends: TrendType[] = [
      "growth",
      "decline",
      "spike",
      "cyclical",
      "random",
    ];
    return trends[Math.floor(Math.random() * trends.length)];
  }

  private generateId(): string {
    return "chart_" + Math.random().toString(36).substr(2, 9);
  }
}
