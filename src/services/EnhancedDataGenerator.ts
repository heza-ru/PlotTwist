/**
 * Enhanced Data Generation Service
 * Creates realistic and professional data patterns with intelligent breakdowns
 */

import { type ChartType, type Dataset } from '../types';
import WCAGColorPalette from './WCAGColorPalette';
import WordLibrary from './WordLibrary';

export interface DataGenerationConfig {
  readonly length: number;
  readonly baseRange: [number, number];
  readonly chartType: ChartType;
  readonly prompt: string;
}

export interface PromptAnalysis {
  readonly detectedDomains: readonly string[];
  readonly extractedKeywords: readonly string[];
  readonly suggestedLabels: readonly string[];
  readonly suggestedMetrics: readonly string[];
  readonly recommendedChartType: ChartType;
  readonly confidence: number;
}

export interface ProfessionalBreakdown {
  readonly summary: string;
  readonly insights: readonly string[];
  readonly keyMetrics: readonly {
    readonly label: string;
    readonly value: number;
    readonly percentage: number;
    readonly trend: 'up' | 'down' | 'stable';
    readonly significance: 'high' | 'medium' | 'low';
  }[];
  readonly recommendations: readonly string[];
}

class EnhancedDataGenerator {
  private static instance: EnhancedDataGenerator;
  
  private readonly colorPalette: WCAGColorPalette;
  private readonly wordLibrary: WordLibrary;
  
  // Data pattern generators
  private readonly dataPatterns = {
    'exponential-growth': (config: DataGenerationConfig) => {
      const { length, baseRange } = config;
      const [min, max] = baseRange;
      const base = min + (max - min) * 0.3;
      const growthRate = 0.15 + Math.random() * 0.1;
      
      return Array.from({ length }, (_, i) =>
        Math.round(base * Math.pow(1 + growthRate, i) + this.addNoise(base * 0.1))
      );
    },
    
    's-curve': (config: DataGenerationConfig) => {
      const { length, baseRange } = config;
      const [min, max] = baseRange;
      const maxValue = max;
      const steepness = 0.8;
      const midpoint = length / 2;
      
      return Array.from({ length }, (_, i) => {
        const x = (i - midpoint) / (length / 6);
        const sigmoid = maxValue / (1 + Math.exp(-steepness * x));
        return Math.round(sigmoid + this.addNoise(maxValue * 0.05));
      });
    },
    
    'seasonal': (config: DataGenerationConfig) => {
      const { length, baseRange } = config;
      const [min, max] = baseRange;
      const baseline = min + (max - min) * 0.5;
      const amplitude = (max - min) * 0.3;
      const period = Math.PI * 2 / Math.min(12, length);
      const trend = (max - min) * 0.02;
      
      return Array.from({ length }, (_, i) => {
        const seasonal = amplitude * Math.sin(i * period);
        const trendComponent = trend * i;
        return Math.round(baseline + seasonal + trendComponent + this.addNoise(baseline * 0.1));
      });
    },
    
    'market-volatility': (config: DataGenerationConfig) => {
      const { length, baseRange } = config;
      const [min, max] = baseRange;
      const baseline = min + (max - min) * 0.6;
      let currentValue = baseline;
      
      return Array.from({ length }, () => {
        const volatility = 0.15;
        const change = (Math.random() - 0.5) * 2 * volatility;
        currentValue *= (1 + change);
        currentValue = Math.max(min * 0.5, Math.min(max * 1.2, currentValue));
        return Math.round(currentValue + this.addNoise(currentValue * 0.05));
      });
    },
    
    'performance-distribution': (config: DataGenerationConfig) => {
      const { length, baseRange } = config;
      const [min, max] = baseRange;
      const mean = min + (max - min) * 0.7;
      const stdDev = (max - min) * 0.2;
      
      return Array.from({ length }, () => {
        const value = this.normalDistribution(mean, stdDev);
        return Math.round(Math.max(min, Math.min(max, value)));
      });
    },
    
    'pareto': (config: DataGenerationConfig) => {
      const { length, baseRange } = config;
      const [min, max] = baseRange;
      const values: number[] = [];
      
      // 80/20 distribution
      for (let i = 0; i < length; i++) {
        const position = (i + 1) / length;
        const paretoValue = max * Math.pow(1 - position, 0.2);
        values.push(Math.round(paretoValue + this.addNoise(paretoValue * 0.1)));
      }
      
      return values.sort((a, b) => b - a);
    },
    
    'customer-lifecycle': (config: DataGenerationConfig) => {
      const { length, baseRange } = config;
      const [min, max] = baseRange;
      const totalUsers = max;
      const stages = ['Awareness', 'Interest', 'Consideration', 'Purchase', 'Retention', 'Advocacy'];
      const percentages = [1.0, 0.4, 0.15, 0.05, 0.03, 0.01];
      
      return Array.from({ length }, (_, i) => {
        const percentage = percentages[i % percentages.length] || 0.01;
        return Math.round(totalUsers * percentage + this.addNoise(totalUsers * percentage * 0.1));
      });
    },
    
    'tech-adoption': (config: DataGenerationConfig) => {
      const { length, baseRange } = config;
      const [min, max] = baseRange;
      const phases = ['Early Adopters', 'Early Majority', 'Late Majority', 'Laggards'];
      const rates = [0.025, 0.135, 0.34, 0.16];
      
      return Array.from({ length }, (_, i) => {
        const rate = rates[i % rates.length] || 0.05;
        const acquisition = max * 0.8;
        return Math.round(acquisition * rate + this.addNoise(acquisition * rate * 0.05));
      });
    }
  };
  
  constructor() {
    this.colorPalette = WCAGColorPalette.getInstance();
    this.wordLibrary = WordLibrary.getInstance();
  }
  
  static getInstance(): EnhancedDataGenerator {
    if (!EnhancedDataGenerator.instance) {
      EnhancedDataGenerator.instance = new EnhancedDataGenerator();
    }
    return EnhancedDataGenerator.instance;
  }
  
  /**
   * Generate comprehensive chart data with professional breakdown
   */
  generateEnhancedChartData(
    chartType: ChartType,
    prompt: string,
    length: number = 8,
    baseRange: [number, number] = [50, 1000]
  ) {
    const config: DataGenerationConfig = { length, baseRange, chartType, prompt };
    
    // Analyze prompt for intelligent data generation
    const analysis = this.analyzePrompt(prompt, chartType);
    
    // Generate contextual labels using word library
    const promptAnalysis = this.wordLibrary.analyzePrompt(prompt);
    const labels = promptAnalysis.suggestedLabels.length > 0 
      ? promptAnalysis.suggestedLabels.slice(0, length)
      : Array.from({ length }, (_, i) => `Category ${i + 1}`);
    
    // Select appropriate data pattern
    const pattern = this.selectDataPattern(chartType, prompt, analysis);
    const patternGenerator = this.dataPatterns[pattern as keyof typeof this.dataPatterns];
    const baseData = patternGenerator?.(config) || this.generateFallbackData(config);
    
    // Get WCAG-compliant colors
    const palette = this.colorPalette.getDefaultPalette();
    const colors = this.colorPalette.getChartColors(palette, length);
    
    // Create datasets with enhanced styling
    const datasets = this.createDatasetsForChartType(chartType, labels, baseData, colors, analysis);
    
    // Generate professional breakdown
    const breakdown = this.generateProfessionalBreakdown(datasets, labels, analysis);
    
    return {
      labels,
      datasets,
      breakdown,
      analysis,
      metadata: {
        pattern,
        totalDataPoints: baseData.length,
        generatedAt: new Date().toISOString(),
        prompt: prompt.substring(0, 100) + (prompt.length > 100 ? '...' : ''),
        chartType
      }
    };
  }
  
  /**
   * Generate 3D enhanced chart data
   */
  generate3DEnhancedData(chartType: ChartType, baseData: number[], labels: string[]) {
    const colors = this.colorPalette.getChartColors(this.colorPalette.getDefaultPalette(), baseData.length);
    
    switch (chartType) {
      case 'bubble':
        return [{
          label: '3D Bubble Analysis',
          data: baseData.map((value, index) => ({
            x: value,
            y: this.generateRelatedValue(value, 0.8),
            r: Math.max(5, Math.min(25, value / 50)) // Bubble size
          })),
          backgroundColor: colors.map(color => color + '80'),
          borderColor: colors[0],
          borderWidth: 3
        }];
        
      case 'scatter':
        return [{
          label: '3D Scatter Plot',
          data: baseData.map((value, index) => ({
            x: value,
            y: this.generateRelatedValue(value, 0.6),
            z: this.generateRelatedValue(value, 0.4) // Virtual Z-axis
          })),
          backgroundColor: colors.map(color => color + '90'),
          borderColor: colors[0],
          pointRadius: 8
        }];
        
      case 'radar':
        // Enhanced radar with multiple dimensions
        const dimensions = ['Performance', 'Quality', 'Efficiency', 'Innovation', 'Reliability', 'Scalability'];
        return [{
          label: '3D Performance Radar',
          data: dimensions.map(() => 
            Math.round(60 + Math.random() * 35) // 60-95% range
          ),
          backgroundColor: [colors[0] + '40'],
          borderColor: colors[0],
          borderWidth: 4,
          pointRadius: 6
        }];
        
      default:
        return this.createDatasetsForChartType(chartType, labels, baseData, colors, {
          detectedDomains: ['technology'],
          extractedKeywords: [],
          suggestedLabels: labels,
          suggestedMetrics: [],
          recommendedChartType: chartType,
          confidence: 1.0
        });
    }
  }
  
  private selectDataPattern(chartType: ChartType, prompt: string, analysis: PromptAnalysis): string {
    const promptLower = prompt.toLowerCase();
    
    // Pattern selection based on context
    if (promptLower.includes('growth') || promptLower.includes('expansion')) {
      return Math.random() > 0.5 ? 'exponential-growth' : 's-curve';
    }
    
    if (promptLower.includes('seasonal') || promptLower.includes('quarterly')) {
      return 'seasonal';
    }
    
    if (promptLower.includes('market') || promptLower.includes('stock') || promptLower.includes('volatile')) {
      return 'market-volatility';
    }
    
    if (promptLower.includes('performance') || promptLower.includes('score')) {
      return 'performance-distribution';
    }
    
    if (promptLower.includes('adoption') || promptLower.includes('technology')) {
      return 'tech-adoption';
    }
    
    if (promptLower.includes('customer') || promptLower.includes('conversion')) {
      return 'customer-lifecycle';
    }
    
    if (analysis.detectedDomains.includes('business') || analysis.detectedDomains.includes('financial')) {
      return 'pareto';
    }
    
    // Default pattern based on chart type
    const chartPatterns: Record<ChartType, string> = {
      'line': 'seasonal',
      'bar': 'pareto',
      'pie': 'pareto',
      'scatter': 'performance-distribution',
      'radar': 'performance-distribution',
      'bubble': 'market-volatility',
      'area': 's-curve',
      'sunburst': 'pareto',
      'stacked-bar': 'customer-lifecycle',
      'heatmap': 'performance-distribution',
      'wordcloud': 'pareto',
      'sankey': 'customer-lifecycle',
      'themeriver': 'seasonal',
      'funnel': 'customer-lifecycle',
      'treemap': 'pareto',
      'candlestick': 'market-volatility',
      'flow': 'customer-lifecycle',
      'gantt': 'tech-adoption'
    };
    
    return chartPatterns[chartType] || 'exponential-growth';
  }
  
  private createDatasetsForChartType(
    chartType: ChartType, 
    labels: string[], 
    baseData: number[], 
    colors: string[],
    analysis: PromptAnalysis
  ): Dataset[] {
    const enhancedColors = colors.map(color => color);
    const backgroundColors = colors.map(color => color + '80');
    
    switch (chartType) {
      case 'line':
      case 'area':
        return [{
          label: analysis.suggestedMetrics[0] || 'Performance Metric',
          data: baseData,
          borderColor: enhancedColors[0],
          backgroundColor: [backgroundColors[0]],
          borderWidth: 4,
          pointRadius: 6,
          tension: 0.4,
          fill: chartType === 'area'
        }];
        
      case 'bubble':
        return [{
          label: 'Multi-dimensional Analysis',
          data: baseData.map((value, index) => ({
            x: value,
            y: this.generateRelatedValue(value, 0.7),
            r: Math.max(8, Math.min(30, value / 100))
          })),
          backgroundColor: backgroundColors,
          borderColor: enhancedColors[0],
          borderWidth: 3
        }];
        
      case 'scatter':
        return [{
          label: 'Correlation Analysis',
          data: baseData.map((value, index) => ({
            x: value,
            y: this.generateRelatedValue(value, 0.65)
          })),
          backgroundColor: [backgroundColors[0]],
          borderColor: enhancedColors[0],
          pointRadius: 8
        }];
        
      case 'radar':
        return [{
          label: 'Performance Profile',
          data: baseData.slice(0, 6), // Limit to 6 dimensions for radar
          backgroundColor: [backgroundColors[0]],
          borderColor: enhancedColors[0],
          borderWidth: 4,
          pointRadius: 6
        }];
        
      case 'pie':
      case 'sunburst':
        return [{
          label: 'Distribution',
          data: baseData,
          backgroundColor: backgroundColors,
          borderColor: enhancedColors[0],
          borderWidth: 3
        }];
        
      case 'stacked-bar':
        // Generate multiple series for stacking
        const seriesCount = Math.min(3, analysis.suggestedMetrics.length || 2);
        return Array.from({ length: seriesCount }, (_, i) => ({
          label: analysis.suggestedMetrics[i] || `Series ${i + 1}`,
          data: baseData.map(value => 
            Math.round(value * (0.3 + Math.random() * 0.4))
          ),
          backgroundColor: [backgroundColors[i % backgroundColors.length]],
          borderColor: enhancedColors[i % enhancedColors.length],
          borderWidth: 2
        }));
        
      default:
        return [{
          label: 'Data Analysis',
          data: baseData,
          backgroundColor: backgroundColors,
          borderColor: enhancedColors[0],
          borderWidth: 3
        }];
    }
  }
  
  private analyzePrompt(prompt: string, chartType: ChartType): PromptAnalysis {
    const analysis = this.wordLibrary.analyzePrompt(prompt);
    
    return {
      detectedDomains: analysis.detectedDomains,
      extractedKeywords: analysis.extractedKeywords,
      suggestedLabels: analysis.suggestedLabels,
      suggestedMetrics: analysis.suggestedMetrics,
      recommendedChartType: (analysis.recommendedChartType as ChartType) || chartType,
      confidence: analysis.confidence
    };
  }
  
  private generateProfessionalBreakdown(
    datasets: Dataset[], 
    labels: string[], 
    analysis: PromptAnalysis
  ): ProfessionalBreakdown {
    const primaryDataset = datasets[0];
    if (!primaryDataset?.data) {
      throw new Error('Invalid dataset for breakdown generation');
    }
    
    const totalValue = Array.isArray(primaryDataset.data) 
      ? primaryDataset.data.reduce((sum: number, val: any) => sum + (typeof val === 'number' ? val : val?.y || val?.r || 0), 0)
      : 0;
    
    const segments = labels.map((label, index) => {
      const value = Array.isArray(primaryDataset.data) ? primaryDataset.data[index] : 0;
      const numValue = typeof value === 'number' ? value : (value as any)?.y || (value as any)?.r || 0;
      
      return {
        label,
        value: numValue,
        percentage: Math.round((numValue / totalValue) * 100),
        trend: this.generateTrend(),
        significance: numValue > totalValue * 0.3 ? 'high' : numValue > totalValue * 0.1 ? 'medium' : 'low'
      };
    });
    
    const insights = this.generateInsights(segments, analysis);
    const keyMetrics = this.generateKeyMetrics(segments, totalValue, analysis);
    
    return {
      summary: `Analysis of ${segments.length} data points with total value of ${this.formatNumber(totalValue)}`,
      insights,
      keyMetrics,
      recommendations: [
        'Focus on high-performing segments for optimization',
        'Monitor trending indicators for early intervention',
        'Consider data quality improvements for better accuracy'
      ]
    };
  }
  
  private generateInsights(segments: any[], analysis: PromptAnalysis): string[] {
    const insights: string[] = [];
    
    // Top performer insight
    const topSegment = segments.reduce((max, segment) => 
      segment.value > max.value ? segment : max
    );
    insights.push(`${topSegment.label} shows the highest performance with ${topSegment.percentage}% of total value`);
    
    // Growth trend insight
    const growingSegments = segments.filter(s => s.trend === 'up').length;
    if (growingSegments > segments.length / 2) {
      insights.push(`${growingSegments} out of ${segments.length} segments show positive growth`);
    }
    
    // Significance insight
    const highSignificance = segments.filter(s => s.significance === 'high').length;
    if (highSignificance > 0) {
      insights.push(`${highSignificance} segments marked as high significance require priority attention`);
    }
    
    // Domain-specific insights
    if (analysis.detectedDomains.includes('technology')) {
      insights.push('Technology adoption patterns suggest focusing on innovation metrics');
    } else if (analysis.detectedDomains.includes('business')) {
      insights.push('Business performance indicators show opportunities for strategic optimization');
    }
    
    return insights;
  }
  
  private generateKeyMetrics(segments: any[], totalValue: number, analysis: PromptAnalysis): any[] {
    return [
      {
        label: 'Total Value',
        value: this.formatNumber(totalValue),
        unit: analysis.suggestedMetrics[0]?.includes('%') ? '%' : 'units'
      },
      {
        label: 'Average',
        value: this.formatNumber(totalValue / segments.length),
        unit: 'per segment'
      },
      {
        label: 'Peak Performance',
        value: `${Math.max(...segments.map(s => s.percentage))}%`,
        unit: 'of total'
      },
      {
        label: 'Growth Indicators',
        value: segments.filter(s => s.trend === 'up').length.toString(),
        unit: `of ${segments.length}`
      }
    ];
  }
  
  private generateTrend(): 'up' | 'down' | 'stable' {
    const trends = ['up', 'down', 'stable'] as const;
    return trends[Math.floor(Math.random() * trends.length)];
  }
  
  private generateRelatedValue(baseValue: number, correlation: number): number {
    const noise = (Math.random() - 0.5) * baseValue * (1 - correlation);
    return Math.round(baseValue * correlation + noise);
  }
  
  private generateFallbackData(config: DataGenerationConfig): number[] {
    const { length, baseRange } = config;
    const [min, max] = baseRange;
    
    return Array.from({ length }, () => 
      Math.round(min + Math.random() * (max - min))
    );
  }
  
  private normalDistribution(mean: number, stdDev: number): number {
    // Box-Muller transform for normal distribution
    const u1 = Math.random();
    const u2 = Math.random();
    const z0 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    return mean + z0 * stdDev;
  }
  
  private addNoise(amplitude: number): number {
    return (Math.random() - 0.5) * amplitude;
  }
  
  private formatNumber(value: number): string {
    if (value >= 1000000) {
      return (value / 1000000).toFixed(1) + 'M';
    } else if (value >= 1000) {
      return (value / 1000).toFixed(1) + 'K';
    }
    return value.toFixed(0);
  }
}

export default EnhancedDataGenerator;