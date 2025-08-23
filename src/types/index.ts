// Core chart types - expanded to include all 18 chart types with optimizations
export type ChartType = 
  | "bar" 
  | "line" 
  | "pie" 
  | "scatter" 
  | "heatmap" 
  | "bubble" 
  | "wordcloud" 
  | "sankey" 
  | "themeriver" 
  | "radar" 
  | "stacked-bar" 
  | "sunburst" 
  | "funnel" 
  | "treemap" 
  | "candlestick" 
  | "flow" 
  | "area" 
  | "gantt";

// Supported chart types for better tree shaking and performance
export const SUPPORTED_CHART_TYPES = [
  "bar", "line", "pie", "scatter", "radar"
] as const;

export type SupportedChartType = typeof SUPPORTED_CHART_TYPES[number];

// Optimized chart metadata with readonly properties
export interface ChartMetadata {
  readonly id: string;
  readonly title: string;
  readonly chartType: ChartType;
  readonly xAxisLabel: string;
  readonly yAxisLabel: string;
  readonly generatedAt: Date;
  readonly originalPrompt: string;
  readonly version?: string; // For future compatibility
  readonly dataPoints?: number; // Performance metric
  readonly trendType?: TrendType; // Chart trend information
  readonly is3D?: boolean; // 3D mode flag
  readonly domain?: string; // Data domain
}

// Enhanced dataset interface with performance optimizations
export interface Dataset {
  readonly label: string;
  readonly data: readonly number[] | readonly any[]; // Support both numeric and object data
  readonly backgroundColor?: readonly string[];
  readonly borderColor?: string;
  readonly borderWidth?: number;
  readonly fill?: boolean;
  readonly tension?: number; // For line charts
  readonly pointRadius?: number; // For scatter/line charts
  readonly pointBorderWidth?: number; // For enhanced styling
}

// Main chart data interface with immutability
export interface ChartData {
  readonly labels: readonly string[];
  readonly datasets: readonly Dataset[];
  readonly metadata: ChartMetadata;
}

// Extracted keywords from prompt processing with immutability
export interface ExtractedKeywords {
  readonly entities: readonly string[];
  readonly metrics: readonly string[];
  readonly timeReferences: readonly string[];
  readonly relationships: readonly string[];
}

// Optimized chart configuration options
export interface ChartConfiguration {
  readonly responsive: boolean;
  readonly maintainAspectRatio: boolean;
  readonly plugins: {
    readonly legend: {
      readonly display: boolean;
      readonly position: "top" | "bottom" | "left" | "right";
    };
    readonly title: {
      readonly display: boolean;
      readonly text: string;
    };
  };
  readonly scales?: {
    readonly x?: {
      readonly display: boolean;
      readonly title: {
        readonly display: boolean;
        readonly text: string;
      };
    };
    readonly y?: {
      readonly display: boolean;
      readonly title: {
        readonly display: boolean;
        readonly text: string;
      };
    };
  };
}

// Export format options with const assertion
export type ExportFormat = "png" | "svg" | "pdf";

// Application state interface with better typing
export interface AppState {
  readonly currentChart: ChartData | null;
  readonly isLoading: boolean;
  readonly error: string | null;
  readonly lastPrompt: string;
  readonly performanceMetrics?: PerformanceMetrics;
}

// Performance monitoring interface
export interface PerformanceMetrics {
  readonly renderTime: number;
  readonly dataGenerationTime: number;
  readonly exportTime?: number;
  readonly cacheHitRate?: number;
}

// Utility types for chart configurations with readonly
export interface ChartColors {
  readonly primary: readonly string[];
  readonly secondary: readonly string[];
  readonly accent: readonly string[];
}

export type TrendType = "growth" | "decline" | "spike" | "cyclical" | "random";

// Enhanced validation result with better error handling
export interface ValidationResult {
  readonly isValid: boolean;
  readonly errors: readonly string[];
  readonly warnings?: readonly string[];
}

// Type guards for better performance (reduced runtime checking)
export const isChartType = (value: unknown): value is ChartType => {
  return typeof value === 'string' && CHART_TYPE_SET.has(value as ChartType);
};

export const isExportFormat = (value: unknown): value is ExportFormat => {
  return typeof value === 'string' && EXPORT_FORMAT_SET.has(value as ExportFormat);
};

// Optimized sets for faster lookups
const CHART_TYPE_SET = new Set<ChartType>([
  "bar", "line", "pie", "scatter", "heatmap", "bubble", 
  "wordcloud", "sankey", "themeriver", "radar", "stacked-bar", 
  "sunburst", "funnel", "treemap", "candlestick", "flow", "area", "gantt"
]);

const EXPORT_FORMAT_SET = new Set<ExportFormat>(["png", "svg", "pdf"]);

// Default configurations for performance
export const DEFAULT_CHART_COLORS: Readonly<ChartColors> = {
  primary: ["#FF6384", "#36A2EB", "#FFCE56", "#4BC0C0", "#9966FF", "#FF9F40"],
  secondary: ["#FFB1C1", "#9BD0F5", "#FFE29D", "#A5D8DD", "#C9B3FF", "#FFCF9F"],
  accent: ["#FF1744", "#2196F3", "#FF9800", "#00BCD4", "#9C27B0", "#FF5722"],
} as const;

// Optimized validation functions with reduced runtime overhead
export const validateChartMetadata = (
  metadata: ChartMetadata
): ValidationResult => {
  const errors: string[] = [];

  // Use logical operators for better performance
  !metadata.id?.trim() && errors.push("Chart ID is required");
  !metadata.title?.trim() && errors.push("Chart title is required");
  !isChartType(metadata.chartType) && errors.push("Valid chart type is required");
  (!metadata.originalPrompt || metadata.originalPrompt.trim().length < 5) && 
    errors.push("Original prompt must be at least 5 characters long");
  (!metadata.generatedAt || isNaN(metadata.generatedAt.getTime())) && 
    errors.push("Valid generation date is required");

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const validateChartData = (chartData: ChartData): ValidationResult => {
  const errors: string[] = [];

  // Early returns for better performance
  if (!chartData.labels?.length) {
    errors.push("Chart labels are required");
  }

  if (!chartData.datasets?.length) {
    errors.push("At least one dataset is required");
  } else {
    // Use for loop for better performance than forEach
    for (let i = 0; i < chartData.datasets.length; i++) {
      const dataset = chartData.datasets[i];
      const index = i + 1;
      
      !dataset.label?.trim() && errors.push(`Dataset ${index} must have a label`);
      !dataset.data?.length && errors.push(`Dataset ${index} must have data points`);
      
      if (dataset.data && chartData.labels && 
          dataset.data.length !== chartData.labels.length) {
        errors.push(`Dataset ${index} data length must match labels length`);
      }
      
      if (dataset.data?.some(value => typeof value !== "number" || isNaN(value))) {
        errors.push(`Dataset ${index} contains invalid numeric values`);
      }
    }
  }

  const metadataValidation = validateChartMetadata(chartData.metadata);
  !metadataValidation.isValid && errors.push(...metadataValidation.errors);

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const validateExtractedKeywords = (
  keywords: ExtractedKeywords
): ValidationResult => {
  const errors: string[] = [];

  // Simplified validation with better performance
  !Array.isArray(keywords.entities) && errors.push("Entities must be an array");
  !Array.isArray(keywords.metrics) && errors.push("Metrics must be an array");
  !Array.isArray(keywords.timeReferences) && errors.push("Time references must be an array");
  !Array.isArray(keywords.relationships) && errors.push("Relationships must be an array");

  return {
    isValid: errors.length === 0,
    errors,
  };
};

// Optimized prompt validation with regex caching
const DANGEROUS_PATTERN = /<script|javascript:|data:|vbscript:/i;

export const validatePrompt = (prompt: string): ValidationResult => {
  const errors: string[] = [];

  if (typeof prompt !== "string") {
    errors.push("Prompt must be a string");
    return { isValid: false, errors };
  }

  const trimmedPrompt = prompt.trim();
  const { length } = trimmedPrompt;

  // Use logical operators for better performance
  length < 5 && errors.push("Prompt must be at least 5 characters long");
  length > 500 && errors.push("Prompt must be no more than 500 characters long");
  DANGEROUS_PATTERN.test(trimmedPrompt) && errors.push("Prompt contains potentially dangerous content");

  return {
    isValid: errors.length === 0,
    errors,
  };
};
