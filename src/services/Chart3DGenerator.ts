/**
 * 3D Chart Generation Service
 * Creates enhanced 3D visualizations using Chart.js with creative pseudo-3D effects
 */

import { type ChartType, type Dataset } from '../types';
import WCAGColorPalette from './WCAGColorPalette';
import WordLibrary from './WordLibrary';

export interface Chart3DConfig {
  readonly depth: number;
  readonly perspective: number;
  readonly lighting: {
    readonly ambient: number;
    readonly directional: number;
    readonly shadows: boolean;
  };
  readonly rotation: {
    readonly x: number;
    readonly y: number;
    readonly z: number;
  };
}

export interface Enhanced3DDataset extends Dataset {
  readonly zData?: readonly number[];
  readonly depth?: number;
  readonly shadowColor?: string;
  readonly highlightColor?: string;
  readonly gradient3D?: boolean;
  readonly pointHoverRadius?: number;
  readonly pointBackgroundColor?: string;
  readonly tension?: number;
  readonly fill?: boolean;
}

class Chart3DGenerator {
  private static instance: Chart3DGenerator;
  
  private readonly colorPalette: WCAGColorPalette;
  private readonly wordLibrary: WordLibrary;
  
  constructor() {
    this.colorPalette = WCAGColorPalette.getInstance();
    this.wordLibrary = WordLibrary.getInstance();
  }
  
  static getInstance(): Chart3DGenerator {
    if (!Chart3DGenerator.instance) {
      Chart3DGenerator.instance = new Chart3DGenerator();
    }
    return Chart3DGenerator.instance;
  }
  
  /**
   * Generate 3D-enhanced chart data
   */
  generate3DChartData(chartType: ChartType, baseData: number[], labels: string[]): {
    datasets: Enhanced3DDataset[];
    options: any;
    config3D: Chart3DConfig;
  } {
    const palette = this.colorPalette.getDefaultPalette();
    const colors = this.colorPalette.getChartColors(palette, baseData.length);
    
    const config3D: Chart3DConfig = {
      depth: this.getDepthForChartType(chartType),
      perspective: 800,
      lighting: {
        ambient: 0.6,
        directional: 0.8,
        shadows: true
      },
      rotation: {
        x: 15,
        y: -30,
        z: 0
      }
    };
    
    const datasets = this.create3DDatasets(chartType, baseData, labels, colors, config3D);
    const options = this.create3DChartOptions(chartType, config3D);
    
    return {
      datasets,
      options,
      config3D
    };
  }
  
  /**
   * Create 3D-enhanced datasets
   */
  private create3DDatasets(
    chartType: ChartType,
    baseData: number[],
    labels: string[],
    colors: string[],
    config3D: Chart3DConfig
  ): Enhanced3DDataset[] {
    switch (chartType) {
      case 'bar':
        return this.create3DBarDatasets(baseData, labels, colors, config3D);
      
      case 'line':
        return this.create3DLineDatasets(baseData, labels, colors, config3D);
      
      case 'scatter':
        return this.create3DScatterDatasets(baseData, labels, colors, config3D);
      
      case 'bubble':
        return this.create3DBubbleDatasets(baseData, labels, colors, config3D);
      
      case 'radar':
        return this.create3DRadarDatasets(baseData, labels, colors, config3D);
      
      case 'area':
        return this.create3DAreaDatasets(baseData, labels, colors, config3D);
      
      case 'pie':
        return this.create3DPieDatasets(baseData, labels, colors, config3D);
      
      default:
        return this.create3DBarDatasets(baseData, labels, colors, config3D);
    }
  }
  
  /**
   * Create 3D bar chart datasets with depth and shadows
   */
  private create3DBarDatasets(
    baseData: number[],
    labels: string[],
    colors: string[],
    config3D: Chart3DConfig
  ): Enhanced3DDataset[] {
    // Create main bars
    const mainDataset: Enhanced3DDataset = {
      label: '3D Analysis',
      data: baseData,
      backgroundColor: colors.map(color => this.addLighting(color, 1.0)),
      borderColor: colors.map(color => this.addLighting(color, 1.2))[0] || colors[0],
      borderWidth: 3,
      depth: config3D.depth,
      gradient3D: true
    };
    
    // Create shadow/depth effect with offset datasets
    const shadowDataset: Enhanced3DDataset = {
      label: 'Shadow',
      data: baseData.map(value => value * 0.95), // Slightly lower for depth
      backgroundColor: colors.map(color => this.addLighting(color, 0.3)),
      borderColor: 'transparent',
      borderWidth: 0,
      shadowColor: 'rgba(0, 0, 0, 0.4)',
      depth: config3D.depth * 0.8
    };
    
    return [mainDataset, shadowDataset];
  }
  
  /**
   * Create 3D line chart with multiple depth layers
   */
  private create3DLineDatasets(
    baseData: number[],
    labels: string[],
    colors: string[],
    config3D: Chart3DConfig
  ): Enhanced3DDataset[] {
    const datasets: Enhanced3DDataset[] = [];
    
    // Create multiple line layers for 3D effect
    for (let layer = 0; layer < 3; layer++) {
      const depthFactor = 1 - (layer * 0.1);
      const alpha = 1 - (layer * 0.3);
      
      datasets.push({
        label: layer === 0 ? '3D Line Analysis' : `Layer ${layer + 1}`,
        data: baseData.map(value => value * depthFactor + this.add3DNoise(value, layer)),
        borderColor: colors[0] + Math.round(alpha * 255).toString(16).padStart(2, '0'),
        backgroundColor: ['transparent'],
        borderWidth: 4 - layer,
        pointRadius: 6 - layer,
        pointHoverRadius: 10 - layer,
        tension: 0.4,
        fill: false,
        depth: config3D.depth * depthFactor,
        zData: baseData.map(() => layer * 20) // Z-axis positioning
      });
    }
    
    return datasets;
  }
  
  /**
   * Create 3D scatter plot with Z-axis data
   */
  private create3DScatterDatasets(
    baseData: number[],
    labels: string[],
    colors: string[],
    config3D: Chart3DConfig
  ): Enhanced3DDataset[] {
    return [{
      label: '3D Scatter Analysis',
      data: baseData.map((value, index) => ({
        x: value,
        y: this.generateRelatedValue(value, 0.7),
        z: this.generateRelatedValue(value, 0.5), // Virtual Z-axis
        r: Math.max(8, Math.min(25, value / 50)) // Size based on value
      })),
      backgroundColor: colors.map(color => this.addLighting(color, 0.8)),
      borderColor: colors.map(color => this.addLighting(color, 1.2))[0] || colors[0],
      borderWidth: 3,
      pointRadius: 8,
      pointHoverRadius: 12,
      depth: config3D.depth,
      gradient3D: true
    }];
  }
  
  /**
   * Create 3D bubble chart with enhanced depth
   */
  private create3DBubbleDatasets(
    baseData: number[],
    labels: string[],
    colors: string[],
    config3D: Chart3DConfig
  ): Enhanced3DDataset[] {
    return [{
      label: '3D Bubble Analysis',
      data: baseData.map((value, index) => {
        const z = this.generateRelatedValue(value, 0.6);
        return {
          x: value,
          y: this.generateRelatedValue(value, 0.8),
          r: Math.max(10, Math.min(35, Math.sqrt(value * z / 10)))
        };
      }),
      backgroundColor: colors.map((color, index) => {
        const gradientColors = this.colorPalette.generateGradientColors(color, 3);
        return gradientColors[index % gradientColors.length] + '90';
      }),
      borderColor: colors.map(color => this.addLighting(color, 1.3))[0] || colors[0],
      borderWidth: 4,
      depth: config3D.depth,
      gradient3D: true,
      shadowColor: 'rgba(0, 0, 0, 0.3)'
    }];
  }
  
  /**
   * Create 3D radar chart with multiple rings
   */
  private create3DRadarDatasets(
    baseData: number[],
    labels: string[],
    colors: string[],
    config3D: Chart3DConfig
  ): Enhanced3DDataset[] {
    const datasets: Enhanced3DDataset[] = [];
    
    // Create multiple radar rings for 3D effect
    for (let ring = 0; ring < 2; ring++) {
      const depthFactor = 1 - (ring * 0.2);
      const alpha = 1 - (ring * 0.4);
      
      datasets.push({
        label: ring === 0 ? '3D Performance Radar' : 'Secondary Ring',
        data: baseData.slice(0, 6).map(value => value * depthFactor), // Limit to 6 for radar
        backgroundColor: [colors[ring] + Math.round(alpha * 80).toString(16).padStart(2, '0')],
        borderColor: colors[ring] + Math.round(alpha * 255).toString(16).padStart(2, '0'),
        borderWidth: 4 - ring,
        pointRadius: 6 - ring,
        pointHoverRadius: 10 - ring,
        fill: true,
        depth: config3D.depth * depthFactor
      });
    }
    
    return datasets;
  }
  
  /**
   * Create 3D area chart with layered depth
   */
  private create3DAreaDatasets(
    baseData: number[],
    labels: string[],
    colors: string[],
    config3D: Chart3DConfig
  ): Enhanced3DDataset[] {
    return [{
      label: '3D Area Analysis',
      data: baseData,
      backgroundColor: [this.create3DGradient(colors[0])],
      borderColor: colors[0],
      borderWidth: 4,
      pointRadius: 6,
      pointHoverRadius: 10,
      tension: 0.4,
      fill: true,
      depth: config3D.depth,
      gradient3D: true
    }];
  }
  
  /**
   * Create 3D pie chart with extruded segments
   */
  private create3DPieDatasets(
    baseData: number[],
    labels: string[],
    colors: string[],
    config3D: Chart3DConfig
  ): Enhanced3DDataset[] {
    return [{
      label: '3D Distribution',
      data: baseData,
      backgroundColor: colors.map(color => this.addLighting(color, 1.0)),
      borderColor: colors.map(color => this.addLighting(color, 1.3))[0] || colors[0],
      borderWidth: 4,
      depth: config3D.depth,
      gradient3D: true,
      shadowColor: 'rgba(0, 0, 0, 0.4)'
    }];
  }
  
  /**
   * Create 3D chart options with enhanced styling
   */
  private create3DChartOptions(chartType: ChartType, config3D: Chart3DConfig): any {
    const baseOptions = {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 1200,
        easing: 'easeInOutCubic' as const
      },
      plugins: {
        legend: {
          display: true,
          position: 'top' as const,
          labels: {
            color: '#ffffff',
            font: {
              family: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
              size: 14,
              weight: '600'
            },
            padding: 25,
            usePointStyle: true
          }
        },
        title: {
          display: true,
          text: `3D ${chartType.charAt(0).toUpperCase() + chartType.slice(1)} Visualization`,
          color: '#ffffff',
          font: {
            family: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            size: 22,
            weight: '700'
          },
          padding: {
            top: 25,
            bottom: 35
          }
        },
        tooltip: {
          backgroundColor: 'rgba(0, 0, 0, 0.95)',
          titleColor: '#ffffff',
          bodyColor: '#ffffff',
          borderColor: 'rgba(74, 158, 255, 0.8)',
          borderWidth: 3,
          cornerRadius: 15,
          padding: 20,
          titleFont: {
            size: 16,
            weight: '700'
          },
          bodyFont: {
            size: 15,
            weight: '500'
          },
          callbacks: {
            title: function(context: any) {
              return `🎯 ${context[0]?.label || 'Data Point'}`;
            },
            label: function(context: any) {
              const label = context.dataset.label || '';
              const value = context.parsed?.y !== undefined 
                ? context.parsed.y 
                : context.parsed?.r !== undefined 
                ? context.parsed.r 
                : context.parsed;
              
              return `📊 ${label}: ${typeof value === 'number' ? value.toLocaleString() : value}`;
            },
            afterLabel: function(context: any) {
              if (context.parsed?.z !== undefined) {
                return `📏 Z-Depth: ${context.parsed.z.toLocaleString()}`;
              }
              return '';
            }
          }
        }
      },
      layout: {
        padding: {
          top: 30,
          right: 30,
          bottom: 30,
          left: 30
        }
      }
    };
    
    // Chart-specific options
    if (!['pie', 'doughnut', 'radar'].includes(chartType)) {
      (baseOptions as any).scales = {
        x: {
          display: true,
          grid: {
            display: true,
            color: 'rgba(255, 255, 255, 0.2)',
            lineWidth: 2
          },
          ticks: {
            color: '#ffffff',
            font: {
              family: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
              size: 13,
              weight: '600'
            }
          },
          title: {
            display: true,
            text: '📈 X-Axis (Primary)',
            color: '#ffffff',
            font: {
              size: 15,
              weight: '700'
            }
          }
        },
        y: {
          display: true,
          beginAtZero: true,
          grid: {
            display: true,
            color: 'rgba(255, 255, 255, 0.2)',
            lineWidth: 2
          },
          ticks: {
            color: '#ffffff',
            font: {
              family: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
              size: 13,
              weight: '600'
            }
          },
          title: {
            display: true,
            text: '📊 Y-Axis (Values)',
            color: '#ffffff',
            font: {
              size: 15,
              weight: '700'
            }
          }
        }
      };
    }
    
    if (chartType === 'radar') {
      (baseOptions as any).scales = {
        r: {
          beginAtZero: true,
          ticks: {
            color: '#ffffff',
            backdropColor: 'transparent',
            font: { size: 12, weight: '600' }
          },
          grid: {
            color: 'rgba(255, 255, 255, 0.3)',
            lineWidth: 2
          },
          pointLabels: {
            color: '#ffffff',
            font: {
              size: 14,
              weight: '700'
            }
          }
        }
      };
    }
    
    return baseOptions;
  }
  
  /**
   * Helper methods
   */
  private getDepthForChartType(chartType: ChartType): number {
    const depthMap: Record<ChartType, number> = {
      'bar': 25,
      'line': 15,
      'scatter': 20,
      'bubble': 30,
      'radar': 10,
      'area': 20,
      'pie': 35,
      'sunburst': 30,
      'stacked-bar': 25,
      'heatmap': 15,
      'wordcloud': 25,
      'sankey': 20,
      'themeriver': 15,
      'funnel': 20,
      'treemap': 25,
      'candlestick': 15,
      'flow': 20,
      'gantt': 20
    };
    
    return depthMap[chartType] || 20;
  }
  
  private addLighting(color: string, intensity: number): string {
    const rgb = this.hexToRgb(color);
    if (!rgb) return color;
    
    const enhancedRgb = {
      r: Math.min(255, Math.round(rgb.r * intensity)),
      g: Math.min(255, Math.round(rgb.g * intensity)),
      b: Math.min(255, Math.round(rgb.b * intensity))
    };
    
    return this.rgbToHex(enhancedRgb.r, enhancedRgb.g, enhancedRgb.b);
  }
  
  private create3DGradient(baseColor: string): string {
    const gradientColors = this.colorPalette.generateGradientColors(baseColor, 3);
    return `linear-gradient(45deg, ${gradientColors.join(', ')})`;
  }
  
  private generateRelatedValue(baseValue: number, correlation: number): number {
    const noise = (Math.random() - 0.5) * baseValue * (1 - correlation);
    return Math.round(baseValue * correlation + noise);
  }
  
  private add3DNoise(value: number, layer: number): number {
    return (Math.random() - 0.5) * value * 0.05 * (layer + 1);
  }
  
  private hexToRgb(hex: string): { r: number; g: number; b: number } | null {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  }
  
  private rgbToHex(r: number, g: number, b: number): string {
    return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
  }
}

export default Chart3DGenerator;