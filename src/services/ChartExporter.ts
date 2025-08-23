import domtoimage from "dom-to-image";
import html2canvas from "html2canvas";
import { ChartData, ExportFormat } from "../types";

export interface ExportOptions {
  width?: number;
  height?: number;
  backgroundColor?: string;
  quality?: number;
  timeout?: number; // Add timeout for async operations
}

export interface ExportResult {
  success: boolean;
  error?: string;
  filename?: string;
  blob?: Blob; // Add blob for better handling
}

export class ChartExporter {
  private readonly defaultOptions: Required<Omit<ExportOptions, 'timeout'>> = {
    width: 800,
    height: 600,
    backgroundColor: "#ffffff",
    quality: 1.0,
  };
  
  private readonly defaultTimeout = 30000; // 30 seconds
  private activeExports = new Set<string>(); // Track active exports

  /**
   * Export chart as PNG format using canvas with optimizations
   */
  async exportAsPNG(
    chartElement: HTMLElement,
    filename: string,
    options: ExportOptions = {}
  ): Promise<ExportResult> {
    const exportId = this.generateExportId();
    
    try {
      this.activeExports.add(exportId);
      const exportOptions = { ...this.defaultOptions, ...options };
      const timeout = options.timeout || this.defaultTimeout;

      const exportPromise = this.performPNGExport(chartElement, exportOptions);
      const timeoutPromise = this.createTimeoutPromise(timeout);
      
      const result = await Promise.race([exportPromise, timeoutPromise]);
      const finalFilename = this.ensureExtension(filename, "png");
      
      this.downloadBlob(result.blob!, finalFilename);

      return {
        success: true,
        filename: finalFilename,
        blob: result.blob,
      };
    } catch (error) {
      return {
        success: false,
        error: `PNG export failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
      };
    } finally {
      this.activeExports.delete(exportId);
    }
  }

  /**
   * Perform PNG export with comprehensive component capture
   */
  private async performPNGExport(
    chartElement: HTMLElement,
    options: Required<Omit<ExportOptions, 'timeout'>>
  ): Promise<{ blob: Blob }> {
    // Prepare chart for export with comprehensive styling
    await this.prepareChartForExport(chartElement);
    
    const canvas = await html2canvas(chartElement, {
      width: options.width,
      height: options.height,
      backgroundColor: options.backgroundColor === '#ffffff' ? '#1a1a1a' : options.backgroundColor,
      scale: Math.min(options.quality * window.devicePixelRatio, 2), // Optimize scale
      useCORS: true,
      allowTaint: true, // Allow to capture all elements
      logging: false,
      imageTimeout: 10000, // Increased timeout
      removeContainer: false,
      foreignObjectRendering: true, // Better text rendering
      ignoreElements: (element) => {
        // Don't ignore any chart elements
        return element.tagName === 'SCRIPT' || element.tagName === 'STYLE';
      },
      onclone: (clonedDoc, element) => {
        // Ensure cloned document has proper styling
        const clonedElement = clonedDoc.querySelector('.chart-display') as HTMLElement;
        if (clonedElement) {
          clonedElement.style.backgroundColor = '#1a1a1a';
          clonedElement.style.color = '#ffffff';
          clonedElement.style.border = '2px solid rgba(255, 255, 255, 0.1)';
          clonedElement.style.borderRadius = '12px';
          clonedElement.style.padding = '20px';
          
          // Ensure all text elements are white
          const textElements = clonedElement.querySelectorAll('*');
          textElements.forEach((el: Element) => {
            const htmlEl = el as HTMLElement;
            if (htmlEl.style) {
              if (htmlEl.tagName === 'TEXT' || htmlEl.tagName === 'SPAN' || htmlEl.tagName === 'DIV') {
                htmlEl.style.color = '#ffffff';
              }
            }
          });
        }
        
        // Ensure canvas elements are properly cloned
        const canvases = element.querySelectorAll('canvas');
        const clonedCanvases = clonedElement?.querySelectorAll('canvas');
        
        canvases.forEach((canvas: Element, index: number) => {
          const originalCanvas = canvas as HTMLCanvasElement;
          const clonedCanvas = clonedCanvases?.[index] as HTMLCanvasElement;
          
          if (clonedCanvas && originalCanvas) {
            const ctx = clonedCanvas.getContext('2d');
            if (ctx) {
              ctx.imageSmoothingEnabled = true;
              ctx.imageSmoothingQuality = 'high';
              // Copy the original canvas content
              ctx.drawImage(originalCanvas, 0, 0);
            }
          }
        });
      }
    });

    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve({ blob });
          } else {
            reject(new Error('Failed to create PNG blob'));
          }
        },
        'image/png',
        options.quality
      );
    });
  }

  /**
   * Export chart as SVG format using dom-to-image with optimizations
   */
  async exportAsSVG(
    chartElement: HTMLElement,
    filename: string,
    options: ExportOptions = {}
  ): Promise<ExportResult> {
    const exportId = this.generateExportId();
    
    try {
      this.activeExports.add(exportId);
      const exportOptions = { ...this.defaultOptions, ...options };
      const timeout = options.timeout || this.defaultTimeout;

      const exportPromise = this.performSVGExport(chartElement, exportOptions);
      const timeoutPromise = this.createTimeoutPromise(timeout);
      
      const result = await Promise.race([exportPromise, timeoutPromise]);
      const finalFilename = this.ensureExtension(filename, "svg");
      
      this.downloadBlob(result.blob!, finalFilename);

      return {
        success: true,
        filename: finalFilename,
        blob: result.blob,
      };
    } catch (error) {
      return {
        success: false,
        error: `SVG export failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
      };
    } finally {
      this.activeExports.delete(exportId);
    }
  }

  /**
   * Perform SVG export with comprehensive component capture
   */
  private async performSVGExport(
    chartElement: HTMLElement,
    options: Required<Omit<ExportOptions, 'timeout'>>
  ): Promise<{ blob: Blob }> {
    // Prepare chart for export with comprehensive styling
    await this.prepareChartForExport(chartElement);
    
    const svgDataUrl = await domtoimage.toSvg(chartElement, {
      width: options.width,
      height: options.height,
      bgcolor: options.backgroundColor === '#ffffff' ? '#1a1a1a' : options.backgroundColor,
      quality: options.quality,
      imagePlaceholder: undefined,
      cacheBust: true,
      filter: (node: Node) => {
        // Include all chart-related elements
        if (node.nodeType === Node.ELEMENT_NODE) {
          const element = node as HTMLElement;
          const tagName = element.tagName.toLowerCase();
          
          // Exclude script and style tags but include everything else
          if (tagName === 'script' || tagName === 'style') {
            return false;
          }
          
          // Specifically include chart components
          if (element.classList.contains('chart-display') ||
              element.classList.contains('chart-container') ||
              element.classList.contains('chart-wrapper') ||
              element.querySelector('canvas') ||
              tagName === 'canvas') {
            return true;
          }
        }
        return true;
      },
      style: {
        transform: 'scale(1)',
        transformOrigin: 'top left',
        backgroundColor: options.backgroundColor === '#ffffff' ? '#1a1a1a' : options.backgroundColor,
        color: '#ffffff',
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        fontSize: '14px',
        border: '2px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '12px',
        padding: '20px',
      },
    });

    // Enhance the SVG to ensure all components are properly styled
    const parser = new DOMParser();
    const svgDoc = parser.parseFromString(svgDataUrl.split(',')[1] ? atob(svgDataUrl.split(',')[1]) : svgDataUrl, 'image/svg+xml');
    
    // Add comprehensive styles to SVG
    const style = svgDoc.createElementNS('http://www.w3.org/2000/svg', 'style');
    style.textContent = `
      text { fill: #ffffff !important; font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
      .chart-title { fill: #ffffff !important; font-size: 20px; font-weight: 700; text-anchor: middle; }
      .chart-legend { fill: #ffffff !important; font-size: 13px; font-weight: 500; }
      .chart-axis { fill: #ffffff !important; font-size: 12px; font-weight: 500; }
      .chart-grid { stroke: rgba(255, 255, 255, 0.15) !important; stroke-width: 1; }
      .chart-border { stroke: rgba(255, 255, 255, 0.3) !important; stroke-width: 2; }
      rect.background { fill: #1a1a1a !important; }
    `;
    
    const svgElement = svgDoc.documentElement;
    svgElement.insertBefore(style, svgElement.firstChild);
    
    // Set background
    const bgRect = svgDoc.createElementNS('http://www.w3.org/2000/svg', 'rect');
    bgRect.setAttribute('width', '100%');
    bgRect.setAttribute('height', '100%');
    bgRect.setAttribute('fill', '#1a1a1a');
    bgRect.setAttribute('class', 'background');
    svgElement.insertBefore(bgRect, style.nextSibling);
    
    // Convert back to string and create blob
    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svgDoc);
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    
    return { blob: svgBlob };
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
   * Enhanced chart preparation for export with comprehensive component capture
   */
  prepareChartForExport(chartElement: HTMLElement): void {
    // Ensure the chart container has proper dimensions
    const computedStyle = window.getComputedStyle(chartElement);
    const currentWidth = chartElement.offsetWidth || 800;
    const currentHeight = chartElement.offsetHeight || 600;
    
    chartElement.style.width = `${currentWidth}px`;
    chartElement.style.height = `${currentHeight}px`;
    chartElement.style.minWidth = `${currentWidth}px`;
    chartElement.style.minHeight = `${currentHeight}px`;

    // Ensure comprehensive background styling for export
    if (!chartElement.style.backgroundColor) {
      chartElement.style.backgroundColor = '#1a1a1a'; // Dark background to match theme
    }
    
    // Set explicit positioning and overflow
    chartElement.style.position = 'relative';
    chartElement.style.overflow = 'visible';
    chartElement.style.boxSizing = 'border-box';
    
    // Ensure border and padding are included
    chartElement.style.border = '2px solid rgba(255, 255, 255, 0.1)';
    chartElement.style.borderRadius = '12px';
    chartElement.style.padding = '20px';
    
    // Add export-ready class for CSS optimizations
    chartElement.classList.add('chart-export-ready');
    
    // Find and enhance all chart canvas elements
    const canvasElements = chartElement.querySelectorAll('canvas');
    canvasElements.forEach((canvas: Element) => {
      const canvasEl = canvas as HTMLCanvasElement;
      // Ensure canvas has proper styling
      canvasEl.style.backgroundColor = 'transparent';
      canvasEl.style.borderRadius = '8px';
      
      // Ensure proper pixel ratio for high-quality export
      const ctx = canvasEl.getContext('2d');
      if (ctx) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
      }
    });
    
    // Find and style legend elements
    const legendElements = chartElement.querySelectorAll('.chartjs-legend, [data-testid="legend"]');
    legendElements.forEach((legend: Element) => {
      const legendEl = legend as HTMLElement;
      legendEl.style.color = '#ffffff';
      legendEl.style.fontFamily = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      legendEl.style.fontSize = '13px';
      legendEl.style.fontWeight = '500';
    });
    
    // Find and style title elements
    const titleElements = chartElement.querySelectorAll('.chartjs-title, [data-testid="title"]');
    titleElements.forEach((title: Element) => {
      const titleEl = title as HTMLElement;
      titleEl.style.color = '#ffffff';
      titleEl.style.fontFamily = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      titleEl.style.fontSize = '20px';
      titleEl.style.fontWeight = '700';
      titleEl.style.textAlign = 'center';
      titleEl.style.marginBottom = '20px';
    });
    
    // Find and style axis elements
    const axisElements = chartElement.querySelectorAll('.chartjs-axis, [data-testid="axis"]');
    axisElements.forEach((axis: Element) => {
      const axisEl = axis as HTMLElement;
      axisEl.style.color = '#ffffff';
      axisEl.style.fontFamily = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      axisEl.style.fontSize = '12px';
    });
    
    // Remove any transitions temporarily for clean export
    const originalTransition = chartElement.style.transition;
    chartElement.style.transition = 'none';
    
    // Force a comprehensive repaint to ensure all components are rendered
    chartElement.getBoundingClientRect();
    
    // Force Chart.js to re-render if it's a Chart.js instance
    const chartInstance = (chartElement as any)?.chart || (window as any).Chart?.getChart?.(chartElement);
    if (chartInstance) {
      chartInstance.update('none');
      chartInstance.render();
    }
    
    // Allow a frame for rendering to complete
    return new Promise<void>((resolve) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          // Restore transition after export preparation
          chartElement.style.transition = originalTransition;
          resolve();
        });
      });
    }) as any;
  }

  /**
   * Generate unique export ID
   */
  private generateExportId(): string {
    return `export_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Create timeout promise for async operations
   */
  private createTimeoutPromise(timeout: number): Promise<never> {
    return new Promise((_, reject) => {
      setTimeout(() => {
        reject(new Error(`Export timeout after ${timeout}ms`));
      }, timeout);
    });
  }

  /**
   * Download blob with better error handling
   */
  private downloadBlob(blob: Blob, filename: string): void {
    try {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.style.display = 'none';
      
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      setTimeout(() => {
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }, 100);
    } catch (error) {
      throw new Error(`Failed to download file: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get export statistics
   */
  getExportStats(): { activeExports: number } {
    return {
      activeExports: this.activeExports.size
    };
  }

  private ensureExtension(filename: string, extension: string): string {
    const ext = `.${extension}`;
    return filename.endsWith(ext) ? filename : filename + ext;
  }

  /**
   * Legacy downloadFile method for backward compatibility
   */
  private downloadFile(dataUrl: string, filename: string): void {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    link.style.display = 'none';
    
    document.body.appendChild(link);
    link.click();
    
    setTimeout(() => {
      document.body.removeChild(link);
    }, 100);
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
