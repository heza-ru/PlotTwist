// Core chart types
export type ChartType = "bar" | "line" | "pie" | "scatter" | "histogram";

// Chart metadata interface
export interface ChartMetadata {
  id: string;
  title: string;
  chartType: ChartType;
  xAxisLabel: string;
  yAxisLabel: string;
  generatedAt: Date;
  originalPrompt: string;
}

// Dataset interface for chart data
export interface Dataset {
  label: string;
  data: number[];
  backgroundColor?: string[];
  borderColor?: string;
  borderWidth?: number;
  fill?: boolean;
}

// Main chart data interface
export interface ChartData {
  labels: string[];
  datasets: Dataset[];
  metadata: ChartMetadata;
}

// Extracted keywords from prompt processing
export interface ExtractedKeywords {
  entities: string[];
  metrics: string[];
  timeReferences: string[];
  relationships: string[];
}

// Chart configuration options
export interface ChartConfiguration {
  responsive: boolean;
  maintainAspectRatio: boolean;
  plugins: {
    legend: {
      display: boolean;
      position: "top" | "bottom" | "left" | "right";
    };
    title: {
      display: boolean;
      text: string;
    };
  };
  scales?: {
    x?: {
      display: boolean;
      title: {
        display: boolean;
        text: string;
      };
    };
    y?: {
      display: boolean;
      title: {
        display: boolean;
        text: string;
      };
    };
  };
}

// Export format options
export type ExportFormat = "png" | "svg" | "pdf";

// Application state interface
export interface AppState {
  currentChart: ChartData | null;
  isLoading: boolean;
  error: string | null;
  lastPrompt: string;
}

// Utility types for chart configurations
export type ChartColors = {
  primary: string[];
  secondary: string[];
  accent: string[];
};

export type TrendType = "growth" | "decline" | "spike" | "cyclical" | "random";

export type ValidationResult = {
  isValid: boolean;
  errors: string[];
};

// Validation functions for data integrity
export const validateChartMetadata = (
  metadata: ChartMetadata
): ValidationResult => {
  const errors: string[] = [];

  if (!metadata.id || metadata.id.trim().length === 0) {
    errors.push("Chart ID is required");
  }

  if (!metadata.title || metadata.title.trim().length === 0) {
    errors.push("Chart title is required");
  }

  if (
    !metadata.chartType ||
    !["bar", "line", "pie", "scatter", "histogram"].includes(metadata.chartType)
  ) {
    errors.push("Valid chart type is required");
  }

  if (!metadata.originalPrompt || metadata.originalPrompt.trim().length < 5) {
    errors.push("Original prompt must be at least 5 characters long");
  }

  if (!metadata.generatedAt || isNaN(metadata.generatedAt.getTime())) {
    errors.push("Valid generation date is required");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const validateChartData = (chartData: ChartData): ValidationResult => {
  const errors: string[] = [];

  if (!chartData.labels || chartData.labels.length === 0) {
    errors.push("Chart labels are required");
  }

  if (!chartData.datasets || chartData.datasets.length === 0) {
    errors.push("At least one dataset is required");
  }

  chartData.datasets.forEach((dataset, index) => {
    if (!dataset.label || dataset.label.trim().length === 0) {
      errors.push(`Dataset ${index + 1} must have a label`);
    }

    if (!dataset.data || dataset.data.length === 0) {
      errors.push(`Dataset ${index + 1} must have data points`);
    }

    if (dataset.data.length !== chartData.labels.length) {
      errors.push(`Dataset ${index + 1} data length must match labels length`);
    }

    if (
      dataset.data.some((value) => typeof value !== "number" || isNaN(value))
    ) {
      errors.push(`Dataset ${index + 1} contains invalid numeric values`);
    }
  });

  const metadataValidation = validateChartMetadata(chartData.metadata);
  if (!metadataValidation.isValid) {
    errors.push(...metadataValidation.errors);
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const validateExtractedKeywords = (
  keywords: ExtractedKeywords
): ValidationResult => {
  const errors: string[] = [];

  if (!keywords.entities || !Array.isArray(keywords.entities)) {
    errors.push("Entities must be an array");
  }

  if (!keywords.metrics || !Array.isArray(keywords.metrics)) {
    errors.push("Metrics must be an array");
  }

  if (!keywords.timeReferences || !Array.isArray(keywords.timeReferences)) {
    errors.push("Time references must be an array");
  }

  if (!keywords.relationships || !Array.isArray(keywords.relationships)) {
    errors.push("Relationships must be an array");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const validatePrompt = (prompt: string): ValidationResult => {
  const errors: string[] = [];

  if (!prompt || typeof prompt !== "string") {
    errors.push("Prompt must be a string");
  } else {
    const trimmedPrompt = prompt.trim();

    if (trimmedPrompt.length < 5) {
      errors.push("Prompt must be at least 5 characters long");
    }

    if (trimmedPrompt.length > 500) {
      errors.push("Prompt must be no more than 500 characters long");
    }

    // Basic sanitization check
    const dangerousPatterns = /<script|javascript:|data:|vbscript:/i;
    if (dangerousPatterns.test(trimmedPrompt)) {
      errors.push("Prompt contains potentially dangerous content");
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};
