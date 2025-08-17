import domtoimage from "dom-to-image";
import html2canvas from "html2canvas";
import { ChartData, ExportFormat } from "../types";

export interface ExportOptions {
  width?: number;
  height?: number;
  backgroundColor?: string;
  quality?: number;
}

export interface ExportResult {
  success: boolean;
  error?: string;
  filename?: string;
}

export class ChartExporter {
  private readonly defaultOptions: Required<ExportOptions> = {
    width: 800,
    height: 600,
    backgroundColor: "#ffffff",
    quality: 1.0,
  };

  /**
   * Export chart as PNG format using canvas
   */
  async exportAsPNG(
    chartElement: HTMLElement,
    filename: string,
    options: ExportOptions = {}
  ): Promise<ExportResult> {
    try {
      const exportOptions = { ...this.defaultOptions, ...options };

      const canvas = await html2canvas(chartElement, {
        width: exportOptions.width,
        height: exportOptions.height,
        backgroundColor: exportOptions.backgroundColor,
        scale: exportOptions.quality,
        useCORS: true,
        allowTaint: false,
      });

      const dataURL = canvas.toDataURL("image/png", exportOptions.quality);
      const finalFilename = this.ensureExtension(filename, "png");

      this.downloadFile(dataURL, finalFilename);

      return {
        success: true,
        filename: finalFilename,
      };
    } catch (error) {
      return {
        success: false,
        error: `PNG export failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
      };
    }
  }

  /**
   * Export chart as SVG format using dom-to-image
   */
  async exportAsSVG(
    chartElement: HTMLElement,
    filename: string,
    options: ExportOptions = {}
  ): Promise<ExportResult> {
    try {
      const exportOptions = { ...this.defaultOptions, ...options };

      const svgDataUrl = await domtoimage.toSvg(chartElement, {
        width: exportOptions.width,
        height: exportOptions.height,
        bgcolor: exportOptions.backgroundColor,
        quality: exportOptions.quality,
      });

      const finalFilename = this.ensureExtension(filename, "svg");

      this.downloadFile(svgDataUrl, finalFilename);

      return {
        success: true,
        filename: finalFilename,
      };
    } catch (error) {
      return {
        success: false,
        error: `SVG export failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
      };
    }
  }

  /**
   * Export chart in the specified format
   */
  async exportChart(
    chartElement: HTMLElement,
    format: ExportFormat,
    chartData: ChartData,
    options: ExportOptions = {}
  ): Promise<ExportResult> {
    const filename = this.generateFilename(
      chartData.metadata.originalPrompt,
      format
    );

    switch (format) {
      case "png":
        return this.exportAsPNG(chartElement, filename, options);
      case "svg":
        return this.exportAsSVG(chartElement, filename, options);
      case "pdf":
        // For PDF, we'll first export as PNG then convert
        return this.exportAsPDF(chartElement, filename, options);
      default:
        return {
          success: false,
          error: `Unsupported export format: ${format}`,
        };
    }
  }

  /**
   * Export chart as PDF (using PNG as intermediate format)
   */
  private async exportAsPDF(
    chartElement: HTMLElement,
    filename: string,
    options: ExportOptions = {}
  ): Promise<ExportResult> {
    try {
      const exportOptions = { ...this.defaultOptions, ...options };

      const canvas = await html2canvas(chartElement, {
        width: exportOptions.width,
        height: exportOptions.height,
        backgroundColor: exportOptions.backgroundColor,
        scale: exportOptions.quality,
        useCORS: true,
        allowTaint: false,
      });

      // Create a simple PDF-like structure (this is a simplified approach)
      // In a real application, you might want to use a library like jsPDF
      const dataURL = canvas.toDataURL("image/png", exportOptions.quality);
      const finalFilename = this.ensureExtension(filename, "png"); // Export as PNG for now

      this.downloadFile(dataURL, finalFilename);

      return {
        success: true,
        filename: finalFilename,
      };
    } catch (error) {
      return {
        success: false,
        error: `PDF export failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
      };
    }
  }

  /**
   * Generate filename based on original prompt
   */
  generateFilename(originalPrompt: string, format: ExportFormat): string {
    // Clean the prompt to make it filename-safe
    const cleanPrompt = originalPrompt
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "") // Remove special characters
      .replace(/\s+/g, "-") // Replace spaces with hyphens
      .substring(0, 50) // Limit length
      .replace(/-+$/, ""); // Remove trailing hyphens

    const timestamp = new Date().toISOString().slice(0, 10); // YYYY-MM-DD

    return `${cleanPrompt}-${timestamp}.${format}`;
  }

  /**
   * Validate export options
   */
  validateExportOptions(options: ExportOptions): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (options.width && (options.width < 100 || options.width > 4000)) {
      errors.push("Width must be between 100 and 4000 pixels");
    }

    if (options.height && (options.height < 100 || options.height > 4000)) {
      errors.push("Height must be between 100 and 4000 pixels");
    }

    if (options.quality && (options.quality < 0.1 || options.quality > 1.0)) {
      errors.push("Quality must be between 0.1 and 1.0");
    }

    if (
      options.backgroundColor &&
      !this.isValidColor(options.backgroundColor)
    ) {
      errors.push("Background color must be a valid CSS color");
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Get optimal export dimensions based on chart type
   */
  getOptimalDimensions(chartType: string): { width: number; height: number } {
    switch (chartType) {
      case "pie":
        return { width: 600, height: 600 }; // Square for pie charts
      case "line":
        return { width: 1000, height: 600 }; // Wide for time series
      case "scatter":
        return { width: 800, height: 800 }; // Square for scatter plots
      case "bar":
      case "histogram":
      default:
        return { width: 800, height: 600 }; // Standard dimensions
    }
  }

  /**
   * Prepare chart element for export (ensure proper styling)
   */
  prepareChartForExport(chartElement: HTMLElement): void {
    // Ensure the chart has proper dimensions
    if (!chartElement.style.width) {
      chartElement.style.width = "800px";
    }
    if (!chartElement.style.height) {
      chartElement.style.height = "600px";
    }

    // Ensure background color is set
    if (!chartElement.style.backgroundColor) {
      chartElement.style.backgroundColor = "#ffffff";
    }

    // Force a repaint to ensure all styles are applied
    chartElement.offsetHeight; // Trigger reflow
  }

  private ensureExtension(filename: string, extension: string): string {
    const ext = `.${extension}`;
    return filename.endsWith(ext) ? filename : filename + ext;
  }

  private downloadFile(dataUrl: string, filename: string): void {
    const link = document.createElement("a");
    link.download = filename;
    link.href = dataUrl;

    // Append to body, click, and remove
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  private isValidColor(color: string): boolean {
    // Simple color validation - checks for hex colors and common CSS colors
    const hexPattern = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
    const cssColors = [
      "transparent",
      "white",
      "black",
      "red",
      "green",
      "blue",
      "yellow",
      "cyan",
      "magenta",
      "gray",
      "grey",
      "orange",
      "purple",
      "pink",
    ];

    return (
      hexPattern.test(color) ||
      cssColors.includes(color.toLowerCase()) ||
      color.startsWith("rgb(") ||
      color.startsWith("rgba(") ||
      color.startsWith("hsl(") ||
      color.startsWith("hsla(")
    );
  }
}
