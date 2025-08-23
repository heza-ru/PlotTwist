import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  RadialLinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  ChartConfiguration,
} from "chart.js";
import EnhancedDataGenerator from './EnhancedDataGenerator';
import WCAGColorPalette from './WCAGColorPalette';
import WordLibrary from './WordLibrary';
import { type ChartData, type ChartType } from '../types';

// Register Chart.js components once
ChartJS.register(
  CategoryScale,
  LinearScale,
  RadialLinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

// Chart configuration cache for improved performance
interface CachedChartConfig {
  config: ChartConfiguration;
  timestamp: number;
}

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
const configCache = new Map<string, CachedChartConfig>();

export class ChartRenderer {
  private readonly enhancedDataGenerator: EnhancedDataGenerator;
  private readonly colorPalette: WCAGColorPalette;
  private readonly wordLibrary: WordLibrary;
  
  private defaultOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      intersect: false,
      mode: 'index' as const,
    },
    layout: {
      padding: {
        top: 20,
        right: 20,
        bottom: 20,
        left: 20
      }
    },
    plugins: {
      legend: {
        display: true,
        position: 'top' as const,
        labels: {
          color: '#ffffff',
          font: {
            family: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            size: 13,
            weight: '500'
          },
          padding: 20,
          usePointStyle: true,
          pointStyle: 'circle'
        }
      },
      title: {
        display: true,
        color: '#ffffff',
        font: {
          family: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          size: 18,
          weight: '700'
        },
        padding: {
          top: 20,
          bottom: 30
        }
      },
      tooltip: {
        enabled: true,
        mode: 'index' as const,
        intersect: false,
        backgroundColor: 'rgba(0, 0, 0, 0.9)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: 'rgba(74, 158, 255, 0.6)',
        borderWidth: 2,
        cornerRadius: 12,
        padding: 16,
        titleFont: {
          size: 15,
          weight: '600'
        },
        bodyFont: {
          size: 14,
          weight: '400'
        }
      },
    },
    animation: {
      duration: 750,
      easing: 'easeInOutQuart' as const,
    },
  };
  
  constructor() {
    this.enhancedDataGenerator = EnhancedDataGenerator.getInstance();
    this.colorPalette = WCAGColorPalette.getInstance();
    this.wordLibrary = WordLibrary.getInstance();
  }

  /**
   * Generate cache key for chart configuration
   */
  private generateCacheKey(chartData: any, chartType: string): string {
    // Create a hash-like key from chart data properties
    const dataHash = JSON.stringify({
      labels: chartData.labels,
      datasetCount: chartData.datasets?.length || 0,
      chartType,
      dataPoints: chartData.datasets?.[0]?.data?.length || 0,
    });
    return btoa(dataHash).slice(0, 20); // Use base64 encoding for consistent key
  }

  /**
   * Check if cached configuration is still valid
   */
  private isCacheValid(cachedItem: CachedChartConfig): boolean {
    return Date.now() - cachedItem.timestamp < CACHE_DURATION;
  }

  /**
   * Get optimized chart options for specific chart type
   */
  private getOptimizedOptions(chartType: string): any {
    const baseOptions = { ...this.defaultOptions };

    switch (chartType) {
      case 'line':
      case 'area':
        return {
          ...baseOptions,
          elements: {
            point: {
              radius: 4,
              hoverRadius: 6,
            },
            line: {
              tension: 0.2,
              borderWidth: 3,
            },
          },
          scales: {
            x: {
              grid: {
                display: true,
                color: 'rgba(255, 255, 255, 0.1)',
              },
            },
            y: {
              beginAtZero: true,
              grid: {
                display: true,
                color: 'rgba(255, 255, 255, 0.1)',
              },
            },
          },
          fill: chartType === 'area',
        };

      case 'bar':
      case 'stacked-bar':
        return {
          ...baseOptions,
          scales: {
            x: {
              grid: {
                display: false,
              },
              stacked: chartType === 'stacked-bar',
            },
            y: {
              beginAtZero: true,
              grid: {
                display: true,
                color: 'rgba(255, 255, 255, 0.1)',
              },
              stacked: chartType === 'stacked-bar',
            },
          },
        };

      case 'pie':
      case 'doughnut':
      case 'sunburst':
        return {
          ...baseOptions,
          elements: {
            arc: {
              borderWidth: 2,
              borderColor: '#ffffff',
            },
          },
          plugins: {
            ...baseOptions.plugins,
            legend: {
              ...baseOptions.plugins.legend,
              position: 'right' as const,
              labels: {
                padding: 20,
                usePointStyle: true,
              },
            },
          },
        };

      case 'scatter':
      case 'bubble':
        return {
          ...baseOptions,
          elements: {
            point: {
              radius: chartType === 'bubble' ? 8 : 5,
              hoverRadius: chartType === 'bubble' ? 12 : 8,
            },
          },
          scales: {
            x: {
              type: 'linear' as const,
              position: 'bottom' as const,
              grid: {
                color: 'rgba(255, 255, 255, 0.1)',
              },
            },
            y: {
              beginAtZero: true,
              grid: {
                color: 'rgba(255, 255, 255, 0.1)',
              },
            },
          },
        };

      case 'radar':
        return {
          ...baseOptions,
          elements: {
            line: {
              borderWidth: 3,
            },
            point: {
              radius: 3,
              hoverRadius: 5,
            },
          },
          scales: {
            r: {
              beginAtZero: true,
              grid: {
                color: 'rgba(255, 255, 255, 0.2)',
              },
              pointLabels: {
                color: '#ffffff',
              },
              ticks: {
                color: '#ffffff',
                backdropColor: 'transparent',
              },
            },
          },
        };

      default:
        return baseOptions;
    }
  }
  /**
   * Create optimized chart configuration with caching
   */
  createChartConfig(chartData: any, chartType: string): ChartConfiguration {
    // Check cache first
    const cacheKey = this.generateCacheKey(chartData, chartType);
    const cachedConfig = configCache.get(cacheKey);
    
    if (cachedConfig && this.isCacheValid(cachedConfig)) {
      return cachedConfig.config;
    }

    // Generate optimized configuration
    const optimizedOptions = this.getOptimizedOptions(chartType);
    
    const config: ChartConfiguration = {
      type: this.getChartJSType(chartType),
      data: {
        labels: chartData.labels || [],
        datasets: chartData.datasets || []
      },
      options: {
        ...optimizedOptions,
        plugins: {
          ...optimizedOptions.plugins,
          title: {
            display: true,
            text: this.generateChartTitle(chartType),
            font: {
              size: 16,
              weight: 'bold' as const,
            },
          },
        },
      },
    };

    // Cache the configuration
    configCache.set(cacheKey, {
      config,
      timestamp: Date.now(),
    });

    // Clean up old cache entries periodically
    if (configCache.size > 50) {
      this.cleanupCache();
    }

    return config;
  }

  /**
   * Clean up expired cache entries
   */
  private cleanupCache(): void {
    const now = Date.now();
    for (const [key, cachedItem] of configCache.entries()) {
      if (!this.isCacheValid(cachedItem)) {
        configCache.delete(key);
      }
    }
  }

  /**
   * Get Chart.js chart type with improved fallbacks for specialized charts
   */
  private getChartJSType(chartType: string): ChartConfiguration['type'] {
    const typeMap: Record<string, ChartConfiguration['type']> = {
      'bar': 'bar',
      'line': 'line',
      'pie': 'pie',
      'scatter': 'scatter',
      'radar': 'radar',
      'bubble': 'bubble',
      'sunburst': 'doughnut',
      'area': 'line',
      'stacked-bar': 'bar',
      // Better mappings for specialized types
      'heatmap': 'scatter',     // Use scatter with enhanced styling
      'wordcloud': 'bubble',    // Use bubble for word sizing
      'sankey': 'bar',          // Horizontal bar for flow representation
      'flow': 'bar',            // Horizontal bar for process flow
      'themeriver': 'line',     // Stacked area chart
      'funnel': 'bar',          // Horizontal bar with decreasing sizes
      'treemap': 'bubble',      // Bubble for hierarchical sizing
      'candlestick': 'line',    // Line chart with enhanced styling
      'gantt': 'bar',          // Horizontal stacked bar for timeline
    };

    return typeMap[chartType] || 'bar';
  }

  /**
   * Generate appropriate chart title
   */
  private generateChartTitle(chartType: string): string {
    const titles: Record<string, string> = {
      'bar': 'Bar Chart Analysis',
      'line': 'Trend Analysis',
      'pie': 'Distribution Overview',
      'scatter': 'Correlation Analysis',
      'radar': 'Multi-dimensional Analysis',
      'bubble': 'Bubble Analysis',
      'area': 'Area Trend Analysis',
      'sunburst': 'Hierarchical Distribution',
      'stacked-bar': 'Stacked Bar Analysis',
      'heatmap': 'Heat Map Visualization',
      'wordcloud': 'Word Frequency Analysis',
      'sankey': 'Flow Diagram',
      'themeriver': 'River Chart Analysis',
      'funnel': 'Funnel Analysis',
      'treemap': 'Tree Map Visualization',
      'candlestick': 'Financial Data Analysis',
      'flow': 'Process Flow Chart',
      'gantt': 'Timeline Analysis',
    };

    return titles[chartType] || `${chartType.charAt(0).toUpperCase() + chartType.slice(1)} Chart`;
  }

  /**
   * Generate comprehensive, realistic chart data with professional analysis
   */
  generateComprehensiveChartData(prompt: string, chartType: ChartType, dataPointCount: number = 8): {
    config: ChartConfiguration;
    analysis: any;
    breakdown: any;
    metadata: any;
  } {
    // Generate enhanced data using the new system
    const enhancedResult = this.enhancedDataGenerator.generateEnhancedChartData(
      chartType,
      prompt, 
      dataPointCount
    );
    
    // Get domain-specific palette
    const primaryDomain = enhancedResult.analysis?.detectedDomains?.[0] || 'business';
    const palette = this.colorPalette.getDomainPalette(primaryDomain);
    
    // Apply WCAG-compliant colors to datasets
    const enhancedDatasets = enhancedResult.datasets.map((dataset: any, index: number) => {
      const colors = this.colorPalette.getChartColors(palette, dataPointCount);
      return {
        ...dataset,
        backgroundColor: Array.isArray(dataset.backgroundColor) 
          ? colors.map(color => color + '80')
          : colors[index % colors.length] + '80',
        borderColor: Array.isArray(dataset.borderColor)
          ? colors
          : colors[index % colors.length],
        borderWidth: 3
      };
    });
    
    // Create chart data object
    const chartData = {
      labels: enhancedResult.analysis?.suggestedLabels?.slice(0, dataPointCount) || enhancedResult.labels?.slice(0, dataPointCount) || [],
      datasets: enhancedDatasets
    };
    
    // Generate optimized configuration
    const config = this.createEnhancedChartConfig(chartData, chartType, enhancedResult.analysis);
    
    return {
      config,
      analysis: enhancedResult.analysis,
      breakdown: enhancedResult.breakdown,
      metadata: enhancedResult.metadata
    };
  }
  
  /**
   * Create enhanced chart configuration with professional styling
   */
  private createEnhancedChartConfig(
    chartData: any, 
    chartType: ChartType, 
    analysis: any
  ): ChartConfiguration {
    const optimizedOptions = this.getOptimizedOptions(chartType);
    
    // Enhanced title based on analysis
    const title = analysis?.extractedKeywords?.length > 0
      ? `${analysis.extractedKeywords.slice(0, 3).join(', ')} Analysis`
      : this.generateChartTitle(chartType);
    
    return {
      type: this.getChartJSType(chartType),
      data: chartData,
      options: {
        ...optimizedOptions,
        plugins: {
          ...optimizedOptions.plugins,
          title: {
            ...optimizedOptions.plugins?.title,
            text: title,
            color: '#ffffff',
            font: {
              family: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
              size: 20,
              weight: '700'
            }
          },
          tooltip: {
            ...optimizedOptions.plugins?.tooltip,
            callbacks: {
              title: function(context: any) {
                return context[0]?.label || 'Data Point';
              },
              label: function(context: any) {
                const label = context.dataset.label || '';
                const value = context.parsed?.y !== undefined 
                  ? context.parsed.y 
                  : context.parsed?.r !== undefined 
                  ? context.parsed.r 
                  : context.parsed;
                
                let formattedValue = value;
                if (typeof value === 'number') {
                  if (value >= 1000000) {
                    formattedValue = `${(value / 1000000).toFixed(1)}M`;
                  } else if (value >= 1000) {
                    formattedValue = `${(value / 1000).toFixed(1)}K`;
                  } else {
                    formattedValue = value.toLocaleString();
                  }
                }
                
                return `${label}: ${formattedValue}`;
              },
              footer: function(context: any) {
                if (analysis?.suggestedMetrics?.length > 0) {
                  return `Metric: ${analysis.suggestedMetrics[0]}`;
                }
                return '';
              }
            }
          }
        },
        // Enhanced scales for better readability
        scales: this.getEnhancedScales(chartType, analysis)
      }
    };
  }
  
  /**
   * Get enhanced scales configuration
   */
  private getEnhancedScales(chartType: ChartType, analysis: any): any {
    if (['pie', 'doughnut', 'sunburst'].includes(chartType)) {
      return undefined;
    }
    
    const baseScales = {
      x: {
        display: true,
        grid: {
          display: true,
          color: 'rgba(255, 255, 255, 0.15)',
          lineWidth: 1
        },
        ticks: {
          color: '#ffffff',
          font: {
            family: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            size: 12,
            weight: '500'
          },
          maxRotation: 45,
          minRotation: 0
        },
        title: {
          display: true,
          text: 'Categories',
          color: '#ffffff',
          font: {
            size: 14,
            weight: '600'
          }
        },
        border: {
          display: true,
          color: 'rgba(255, 255, 255, 0.3)',
          width: 2
        }
      },
      y: {
        display: true,
        beginAtZero: true,
        grid: {
          display: true,
          color: 'rgba(255, 255, 255, 0.15)',
          lineWidth: 1
        },
        ticks: {
          color: '#ffffff',
          font: {
            family: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            size: 12,
            weight: '500'
          },
          callback: function(value: any) {
            if (typeof value === 'number') {
              if (value >= 1000000) {
                return `${(value / 1000000).toFixed(1)}M`;
              } else if (value >= 1000) {
                return `${(value / 1000).toFixed(1)}K`;
              }
              return value.toLocaleString();
            }
            return value;
          }
        },
        title: {
          display: true,
          text: analysis?.suggestedMetrics?.[0] || 'Values',
          color: '#ffffff',
          font: {
            size: 14,
            weight: '600'
          }
        },
        border: {
          display: true,
          color: 'rgba(255, 255, 255, 0.3)',
          width: 2
        }
      }
    };
    
    // Special handling for different chart types
    if (chartType === 'radar') {
      return {
        r: {
          beginAtZero: true,
          ticks: {
            color: '#ffffff',
            backdropColor: 'transparent',
            font: { size: 11 }
          },
          grid: {
            color: 'rgba(255, 255, 255, 0.2)'
          },
          pointLabels: {
            color: '#ffffff',
            font: {
              size: 12,
              weight: 500
            }
          }
        }
      };
    }
    
    if (['scatter', 'bubble'].includes(chartType)) {
      return {
        ...baseScales,
        x: {
          ...baseScales.x,
          type: 'linear' as const,
          position: 'bottom' as const
        }
      };
    }
    
    if (['heatmap', 'sankey', 'funnel', 'gantt'].includes(chartType)) {
      return {
        ...baseScales,
        x: {
          ...baseScales.y, // Swap for horizontal charts
          title: {
            ...baseScales.y.title,
            text: analysis.suggestedMetrics[0] || 'Values'
          }
        },
        y: {
          ...baseScales.x,
          title: {
            ...baseScales.x.title,
            text: 'Categories'
          }
        }
      };
    }
    
    return baseScales;
  }
  
  /**
   * Generate 3D enhanced chart configuration
   */
  generate3DChartConfig(prompt: string, chartType: ChartType): ChartConfiguration {
    const analysis = this.wordLibrary.analyzePrompt(prompt);
    const baseData = Array.from({ length: 8 }, () => Math.round(100 + Math.random() * 900));
    const labels = analysis.suggestedLabels.slice(0, 8);
    
    // Generate 3D-enhanced datasets
    const datasets = this.enhancedDataGenerator.generate3DEnhancedData(chartType, baseData, labels);
    
    const chartData = {
      labels,
      datasets
    };
    
    return this.createEnhancedChartConfig(chartData, chartType, analysis);
  }

  /**
   * Clear chart configuration cache
   */
  clearCache(): void {
    configCache.clear();
  }

  /**
   * Get cache statistics for debugging
   */
  getCacheStats(): { size: number; keys: string[] } {
    return {
      size: configCache.size,
      keys: Array.from(configCache.keys()),
    };
  }
}
