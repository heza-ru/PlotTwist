import { ChartType, ChartData, Dataset, ExtractedKeywords } from '../types';

export interface ChartTypeConfig {
  datasetCount: number;
  dataPointCount: number;
  dataRange: { min: number; max: number };
  colorScheme: 'single' | 'multiple' | 'gradient';
  fillRequired?: boolean;
  requiresSpecialData?: boolean;
  randomizationSeed?: number; // For ensuring different results on regeneration
}

export interface ChartTypeDefinition {
  config: ChartTypeConfig;
  generateData: (keywords: ExtractedKeywords, config: ChartTypeConfig) => {
    labels: string[];
    datasets: Dataset[];
  };
  getDisplayOptions: () => Record<string, any>;
}

export class ChartTypeGenerator {
  private readonly chartTypeDefinitions: Record<ChartType, ChartTypeDefinition>;
  private randomizationSeed?: number;

  constructor() {
    this.chartTypeDefinitions = this.initializeChartTypes();
  }

  /**
   * Generate chart data for any chart type
   */
  generateChartData(
    chartType: ChartType,
    keywords: ExtractedKeywords,
    customConfig?: Partial<ChartTypeConfig>
  ): { labels: string[]; datasets: Dataset[] } {
    const definition = this.chartTypeDefinitions[chartType];
    if (!definition) {
      throw new Error(`Unsupported chart type: ${chartType}`);
    }

    const config = { ...definition.config, ...customConfig };
    
    // Set randomization seed for this generation cycle
    this.randomizationSeed = config.randomizationSeed;
    
    return definition.generateData(keywords, config);
  }

  /**
   * Get chart-specific display options
   */
  getChartOptions(chartType: ChartType): Record<string, any> {
    const definition = this.chartTypeDefinitions[chartType];
    return definition ? definition.getDisplayOptions() : {};
  }

  /**
   * Initialize all 18 chart type definitions
   */
  private initializeChartTypes(): Record<ChartType, ChartTypeDefinition> {
    return {
      // Core Chart Types with enhanced configs
      bar: {
        config: { datasetCount: 1, dataPointCount: 6, dataRange: { min: 50, max: 1200 }, colorScheme: 'multiple' },
        generateData: (keywords, config) => this.generateBarData(keywords, config),
        getDisplayOptions: () => ({
          scales: {
            x: { grid: { display: false } },
            y: { beginAtZero: true, grid: { color: 'rgba(255, 255, 255, 0.1)' } }
          }
        })
      },

      line: {
        config: { datasetCount: 2, dataPointCount: 8, dataRange: { min: 100, max: 2500 }, colorScheme: 'multiple' },
        generateData: (keywords, config) => this.generateLineData(keywords, config),
        getDisplayOptions: () => ({
          elements: { point: { radius: 4 }, line: { tension: 0.2, borderWidth: 3 } },
          scales: {
            x: { grid: { color: 'rgba(255, 255, 255, 0.1)' } },
            y: { beginAtZero: true, grid: { color: 'rgba(255, 255, 255, 0.1)' } }
          }
        })
      },

      pie: {
        config: { datasetCount: 1, dataPointCount: 6, dataRange: { min: 8, max: 85 }, colorScheme: 'multiple' },
        generateData: (keywords, config) => this.generatePieData(keywords, config),
        getDisplayOptions: () => ({
          elements: { arc: { borderWidth: 2, borderColor: '#ffffff' } },
          plugins: { legend: { position: 'right', labels: { padding: 20, usePointStyle: true } } }
        })
      },

      scatter: {
        config: { datasetCount: 2, dataPointCount: 15, dataRange: { min: 10, max: 200 }, colorScheme: 'multiple', requiresSpecialData: true },
        generateData: (keywords, config) => this.generateScatterData(keywords, config),
        getDisplayOptions: () => ({
          elements: { point: { radius: 5 } },
          scales: {
            x: { type: 'linear', position: 'bottom', grid: { color: 'rgba(255, 255, 255, 0.1)' } },
            y: { beginAtZero: true, grid: { color: 'rgba(255, 255, 255, 0.1)' } }
          }
        })
      },

      radar: {
        config: { datasetCount: 3, dataPointCount: 6, dataRange: { min: 2, max: 10 }, colorScheme: 'multiple', fillRequired: true },
        generateData: (keywords, config) => this.generateRadarData(keywords, config),
        getDisplayOptions: () => ({
          elements: { line: { borderWidth: 3 }, point: { radius: 3 } },
          scales: {
            r: {
              beginAtZero: true,
              grid: { color: 'rgba(255, 255, 255, 0.2)' },
              pointLabels: { color: '#ffffff' },
              ticks: { color: '#ffffff', backdropColor: 'transparent' }
            }
          }
        })
      },

      bubble: {
        config: { datasetCount: 2, dataPointCount: 12, dataRange: { min: 20, max: 180 }, colorScheme: 'multiple', requiresSpecialData: true },
        generateData: (keywords, config) => this.generateBubbleData(keywords, config),
        getDisplayOptions: () => ({
          elements: { point: { radius: 8 } },
          scales: {
            x: { type: 'linear', position: 'bottom' },
            y: { beginAtZero: true }
          }
        })
      },

      area: {
        config: { datasetCount: 2, dataPointCount: 8, dataRange: { min: 150, max: 2200 }, colorScheme: 'gradient', fillRequired: true },
        generateData: (keywords, config) => this.generateAreaData(keywords, config),
        getDisplayOptions: () => ({
          elements: { point: { radius: 4 }, line: { tension: 0.2, borderWidth: 3 } },
          scales: {
            x: { grid: { color: 'rgba(255, 255, 255, 0.1)' } },
            y: { beginAtZero: true, grid: { color: 'rgba(255, 255, 255, 0.1)' } }
          }
        })
      },

      sunburst: {
        config: { datasetCount: 1, dataPointCount: 8, dataRange: { min: 12, max: 88 }, colorScheme: 'gradient' },
        generateData: (keywords, config) => this.generateSunburstData(keywords, config),
        getDisplayOptions: () => ({
          cutout: '50%',
          elements: { arc: { borderWidth: 2, borderColor: '#ffffff' } }
        })
      },

      'stacked-bar': {
        config: { datasetCount: 3, dataPointCount: 5, dataRange: { min: 25, max: 350 }, colorScheme: 'multiple' },
        generateData: (keywords, config) => this.generateStackedBarData(keywords, config),
        getDisplayOptions: () => ({
          scales: {
            x: { stacked: true, grid: { display: false } },
            y: { stacked: true, beginAtZero: true }
          }
        })
      },

      // Specialized chart types (using fallbacks) with realistic ranges
      heatmap: {
        config: { datasetCount: 1, dataPointCount: 25, dataRange: { min: 15, max: 95 }, colorScheme: 'gradient' },
        generateData: (keywords, config) => this.generateSpecializedData(keywords, config, 'heatmap'),
        getDisplayOptions: () => this.getBarChartOptions()
      },

      wordcloud: {
        config: { datasetCount: 1, dataPointCount: 15, dataRange: { min: 5, max: 450 }, colorScheme: 'multiple' },
        generateData: (keywords, config) => this.generateSpecializedData(keywords, config, 'wordcloud'),
        getDisplayOptions: () => this.getBarChartOptions()
      },

      sankey: {
        config: { datasetCount: 1, dataPointCount: 8, dataRange: { min: 80, max: 650 }, colorScheme: 'gradient' },
        generateData: (keywords, config) => this.generateSpecializedData(keywords, config, 'sankey'),
        getDisplayOptions: () => this.getBarChartOptions()
      },

      themeriver: {
        config: { datasetCount: 4, dataPointCount: 10, dataRange: { min: 120, max: 800 }, colorScheme: 'gradient', fillRequired: true },
        generateData: (keywords, config) => this.generateThemeRiverData(keywords, config),
        getDisplayOptions: () => ({
          elements: { line: { tension: 0.4, borderWidth: 0 }, point: { radius: 0 } },
          scales: { x: { grid: { color: 'rgba(255, 255, 255, 0.1)' } }, y: { stacked: true, beginAtZero: true } }
        })
      },

      funnel: {
        config: { datasetCount: 1, dataPointCount: 6, dataRange: { min: 500, max: 15000 }, colorScheme: 'gradient' },
        generateData: (keywords, config) => this.generateSpecializedData(keywords, config, 'funnel'),
        getDisplayOptions: () => this.getBarChartOptions()
      },

      treemap: {
        config: { datasetCount: 1, dataPointCount: 12, dataRange: { min: 75, max: 2200 }, colorScheme: 'multiple' },
        generateData: (keywords, config) => this.generateSpecializedData(keywords, config, 'treemap'),
        getDisplayOptions: () => this.getBarChartOptions()
      },

      candlestick: {
        config: { datasetCount: 1, dataPointCount: 12, dataRange: { min: 180, max: 850 }, colorScheme: 'single' },
        generateData: (keywords, config) => this.generateSpecializedData(keywords, config, 'candlestick'),
        getDisplayOptions: () => this.getBarChartOptions()
      },

      flow: {
        config: { datasetCount: 1, dataPointCount: 8, dataRange: { min: 35, max: 280 }, colorScheme: 'multiple' },
        generateData: (keywords, config) => this.generateSpecializedData(keywords, config, 'flow'),
        getDisplayOptions: () => this.getBarChartOptions()
      },

      gantt: {
        config: { datasetCount: 1, dataPointCount: 8, dataRange: { min: 5, max: 45 }, colorScheme: 'multiple' },
        generateData: (keywords, config) => this.generateSpecializedData(keywords, config, 'gantt'),
        getDisplayOptions: () => this.getBarChartOptions()
      }
    };
  }

  // Core chart data generation methods
  private generateBarData(keywords: ExtractedKeywords, config: ChartTypeConfig) {
    const labels = this.generateLabels(keywords, config.dataPointCount, 'categories');
    const colors = this.getColors(config.dataPointCount, config.colorScheme);
    const datasets = [{
      label: this.generateDatasetLabel(keywords, 0),
      data: this.generateNumericData(config.dataPointCount, config.dataRange),
      backgroundColor: Array.isArray(colors) ? colors as readonly string[] : [colors] as readonly string[],
      borderWidth: 1
    }];
    return { labels, datasets };
  }

  private generateLineData(keywords: ExtractedKeywords, config: ChartTypeConfig) {
    const labels = this.generateLabels(keywords, config.dataPointCount, 'time');
    const datasets = [];
    
    for (let i = 0; i < config.datasetCount; i++) {
      datasets.push({
        label: this.generateDatasetLabel(keywords, i),
        data: this.generateTrendData(config.dataPointCount, config.dataRange, 'growth'),
        borderColor: this.getSingleColor(i),
        backgroundColor: [this.getSingleColor(i, 0.1)] as readonly string[],
        borderWidth: 3,
        fill: false,
        tension: 0.2,
        pointRadius: 4
      });
    }
    
    return { labels, datasets };
  }

  private generatePieData(keywords: ExtractedKeywords, config: ChartTypeConfig) {
    const labels = this.generateLabels(keywords, config.dataPointCount, 'categories');
    const colors = this.getColors(config.dataPointCount, 'multiple');
    const datasets = [{
      label: 'Distribution',
      data: this.generateNormalizedData(config.dataPointCount, config.dataRange),
      backgroundColor: Array.isArray(colors) ? colors as readonly string[] : [colors] as readonly string[],
      borderWidth: 2,
      borderColor: '#ffffff'
    }];
    return { labels, datasets };
  }

  private generateScatterData(keywords: ExtractedKeywords, config: ChartTypeConfig) {
    // Generate labels for scatter charts (needed for Chart.js even with {x,y} data)
    const labels = this.generateLabels(keywords, config.dataPointCount, 'categories');
    const datasets = [];
    
    for (let i = 0; i < config.datasetCount; i++) {
      const data = [];
      for (let j = 0; j < config.dataPointCount; j++) {
        data.push({
          x: this.randomInRange(config.dataRange),
          y: this.randomInRange(config.dataRange)
        });
      }
      
      datasets.push({
        label: this.generateDatasetLabel(keywords, i),
        data: data as any, // Scatter data uses {x, y} objects
        backgroundColor: [this.getSingleColor(i, 0.6)] as readonly string[],
        borderColor: this.getSingleColor(i),
        pointRadius: 5
      });
    }
    
    return { labels, datasets };
  }

  private generateRadarData(keywords: ExtractedKeywords, config: ChartTypeConfig) {
    const labels = this.generateLabels(keywords, config.dataPointCount, 'metrics');
    const datasets = [];
    
    for (let i = 0; i < config.datasetCount; i++) {
      datasets.push({
        label: this.generateDatasetLabel(keywords, i),
        data: this.generateNumericData(config.dataPointCount, config.dataRange),
        borderColor: this.getSingleColor(i),
        backgroundColor: [this.getSingleColor(i, 0.2)] as readonly string[],
        borderWidth: 3,
        fill: true,
        pointRadius: 3
      });
    }
    
    return { labels, datasets };
  }

  private generateBubbleData(keywords: ExtractedKeywords, config: ChartTypeConfig) {
    // Generate labels for bubble charts (needed for Chart.js even with {x,y,r} data)
    const labels = this.generateLabels(keywords, config.dataPointCount, 'categories');
    const datasets = [];
    
    for (let i = 0; i < config.datasetCount; i++) {
      const data = [];
      for (let j = 0; j < config.dataPointCount; j++) {
        data.push({
          x: this.randomInRange(config.dataRange),
          y: this.randomInRange(config.dataRange),
          r: this.randomInRange({ min: 5, max: 25 })
        });
      }
      
      datasets.push({
        label: this.generateDatasetLabel(keywords, i),
        data: data as any, // Bubble data uses {x, y, r} objects
        backgroundColor: [this.getSingleColor(i, 0.6)] as readonly string[],
        borderColor: this.getSingleColor(i),
        pointRadius: 8
      });
    }
    
    return { labels, datasets };
  }

  private generateAreaData(keywords: ExtractedKeywords, config: ChartTypeConfig) {
    const { labels, datasets } = this.generateLineData(keywords, config);
    
    datasets.forEach((dataset, index) => {
      dataset.fill = true;
      dataset.backgroundColor = [this.getSingleColor(index, 0.3)] as readonly string[];
    });
    
    return { labels, datasets };
  }

  private generateSunburstData(keywords: ExtractedKeywords, config: ChartTypeConfig) {
    const labels = this.generateLabels(keywords, config.dataPointCount, 'hierarchy');
    const colors = this.getGradientColors(config.dataPointCount);
    const datasets = [{
      label: 'Hierarchical Data',
      data: this.generateNormalizedData(config.dataPointCount, config.dataRange),
      backgroundColor: Array.isArray(colors) ? colors as readonly string[] : [colors] as readonly string[],
      borderWidth: 2,
      borderColor: '#ffffff'
    }];
    return { labels, datasets };
  }

  private generateStackedBarData(keywords: ExtractedKeywords, config: ChartTypeConfig) {
    const labels = this.generateLabels(keywords, config.dataPointCount, 'categories');
    const datasets = [];
    
    for (let i = 0; i < config.datasetCount; i++) {
      datasets.push({
        label: this.generateDatasetLabel(keywords, i),
        data: this.generateNumericData(config.dataPointCount, config.dataRange),
        backgroundColor: [this.getSingleColor(i)] as readonly string[],
        borderWidth: 1
      });
    }
    
    return { labels, datasets };
  }

  private generateThemeRiverData(keywords: ExtractedKeywords, config: ChartTypeConfig) {
    const labels = this.generateLabels(keywords, config.dataPointCount, 'time');
    const datasets = [];
    
    for (let i = 0; i < config.datasetCount; i++) {
      datasets.push({
        label: this.generateDatasetLabel(keywords, i),
        data: this.generateSmoothData(config.dataPointCount, config.dataRange),
        backgroundColor: [this.getSingleColor(i, 0.7)] as readonly string[],
        borderColor: this.getSingleColor(i, 0.1),
        borderWidth: 0,
        fill: true,
        tension: 0.4,
        pointRadius: 0
      });
    }
    
    return { labels, datasets };
  }

  private generateSpecializedData(keywords: ExtractedKeywords, config: ChartTypeConfig, type: string) {
    const specialLabels = this.getSpecializedLabels(type, config.dataPointCount);
    const colors = this.getColors(config.dataPointCount, config.colorScheme);
    
    switch (type) {
      case 'heatmap':
        // Generate scatter data with intensity mapping for heatmap effect
        const heatmapData = [];
        const gridSize = Math.ceil(Math.sqrt(config.dataPointCount));
        for (let x = 0; x < gridSize; x++) {
          for (let y = 0; y < gridSize && heatmapData.length < config.dataPointCount; y++) {
            heatmapData.push({
              x: x * 20,
              y: y * 20,
              intensity: this.randomInRange(config.dataRange)
            });
          }
        }
        return {
          labels: [`Heatmap Grid (${config.dataPointCount} points)`],
          datasets: [{
            label: 'Heat Intensity',
            data: heatmapData,
            backgroundColor: colors as readonly string[],
            borderWidth: 0
          }]
        };
        
      case 'wordcloud':
        // Generate bubble data with word frequency representation
        const wordData = specialLabels.map((word, i) => ({
          x: Math.random() * 100,
          y: Math.random() * 100,
          r: this.randomInRange({ min: 8, max: 25 }),
          word: word
        }));
        return {
          labels: ['Word Cloud Visualization'],
          datasets: [{
            label: 'Word Frequency',
            data: wordData,
            backgroundColor: colors as readonly string[],
            borderWidth: 1
          }]
        };
        
      case 'treemap':
        // Generate bubble data with hierarchical sizing
        const treeData = specialLabels.map((label, i) => {
          const size = this.randomInRange(config.dataRange);
          return {
            x: (i % 4) * 25 + Math.random() * 20,
            y: Math.floor(i / 4) * 25 + Math.random() * 20,
            r: Math.sqrt(size / 10) + 8
          };
        });
        return {
          labels: ['Treemap Hierarchy'],
          datasets: [{
            label: 'Hierarchical Size',
            data: treeData,
            backgroundColor: colors as readonly string[],
            borderWidth: 1
          }]
        };
        
      case 'funnel':
        // Generate decreasing values for funnel effect
        const funnelValues = this.generateSpecializedValues('funnel', config);
        return {
          labels: specialLabels,
          datasets: [{
            label: this.getSpecializedLabel(type),
            data: funnelValues,
            backgroundColor: colors as readonly string[],
            borderWidth: 1
          }]
        };
        
      case 'sankey':
      case 'flow':
        // Generate flow data with source->target representation
        const flowValues = this.generateNumericData(config.dataPointCount, config.dataRange);
        return {
          labels: specialLabels,
          datasets: [{
            label: this.getSpecializedLabel(type),
            data: flowValues,
            backgroundColor: colors as readonly string[],
            borderWidth: 0
          }]
        };
        
      case 'candlestick':
        // Generate OHLC-style data as line chart with enhanced styling
        const candlestickData = this.generateTrendData(config.dataPointCount, config.dataRange, 'cyclical');
        return {
          labels: specialLabels,
          datasets: [{
            label: 'Price Movement',
            data: candlestickData,
            backgroundColor: [colors[0]] as readonly string[],
            borderColor: colors[0],
            borderWidth: 3,
            fill: false,
            tension: 0.1,
            pointRadius: 6,
            pointBorderWidth: 2
          }]
        };
        
      case 'gantt':
        // Generate timeline data as horizontal stacked bars
        const ganttData = this.generateNumericData(config.dataPointCount, config.dataRange);
        return {
          labels: specialLabels,
          datasets: [{
            label: 'Timeline Duration',
            data: ganttData,
            backgroundColor: colors as readonly string[],
            borderWidth: 1
          }]
        };
        
      default:
        // Default fallback to bar chart data
        return {
          labels: specialLabels,
          datasets: [{
            label: this.getSpecializedLabel(type),
            data: this.generateSpecializedValues(type, config),
            backgroundColor: colors as readonly string[],
            borderWidth: 1
          }]
        };
    }
  }

  // Helper methods
  private generateLabels(keywords: ExtractedKeywords, count: number, type: 'categories' | 'time' | 'metrics' | 'hierarchy'): string[] {
    const labels: string[] = [];
    
    if (keywords.entities.length > 0 && type !== 'time') {
      labels.push(...keywords.entities.slice(0, count));
    }
    
    if (type === 'time' && keywords.timeReferences.length > 0) {
      labels.push(...keywords.timeReferences.slice(0, count));
    }
    
    while (labels.length < count) {
      switch (type) {
        case 'time':
          const timeLabels = ['Q1 2023', 'Q2 2023', 'Q3 2023', 'Q4 2023', 'Q1 2024', 'Q2 2024', 'Q3 2024', 'Q4 2024'];
          // Add variation for regeneration
          if (this.randomizationSeed) {
            const offset = this.randomizationSeed % timeLabels.length;
            labels.push(timeLabels[(labels.length + offset) % timeLabels.length]);
          } else {
            labels.push(timeLabels[labels.length % timeLabels.length]);
          }
          break;
        case 'metrics':
          const metricLabels = ['Performance', 'Quality', 'Efficiency', 'Innovation', 'Reliability', 'Scalability', 'Usability', 'Security'];
          // Add variation for regeneration
          if (this.randomizationSeed) {
            const offset = this.randomizationSeed % metricLabels.length;
            labels.push(metricLabels[(labels.length + offset) % metricLabels.length]);
          } else {
            labels.push(metricLabels[labels.length % metricLabels.length]);
          }
          break;
        case 'hierarchy':
          // Add variation to hierarchy labels
          const hierarchyPrefix = this.randomizationSeed ? ['Tier', 'Level', 'Stage', 'Phase', 'Grade'][this.randomizationSeed % 5] : 'Level';
          labels.push(`${hierarchyPrefix} ${labels.length + 1}`);
          break;
        default:
          // Enhanced category generation with variation
          if (this.randomizationSeed) {
            const categoryPrefixes = ['Group', 'Category', 'Type', 'Class', 'Series', 'Section'];
            const prefix = categoryPrefixes[this.randomizationSeed % categoryPrefixes.length];
            labels.push(`${prefix} ${String.fromCharCode(65 + labels.length)}`);
          } else {
            labels.push(`Category ${String.fromCharCode(65 + labels.length)}`);
          }
      }
    }
    
    return labels.slice(0, count);
  }

  private generateDatasetLabel(keywords: ExtractedKeywords, index: number): string {
    if (keywords.entities.length > index) return keywords.entities[index];
    if (keywords.metrics.length > index) return keywords.metrics[index];
    return `Dataset ${String.fromCharCode(65 + index)}`;
  }

  private generateNumericData(count: number, range: { min: number; max: number }): number[] {
    const data: number[] = [];
    const baseVariation = 0.3; // 30% variation
    
    for (let i = 0; i < count; i++) {
      let value: number;
      
      if (this.randomizationSeed) {
        // Generate more interesting patterns when regenerating
        const pattern = (this.randomizationSeed + i * 1000) % 4;
        switch (pattern) {
          case 0: // Gradual increase
            value = range.min + (range.max - range.min) * (i / count) + 
                   (this.randomInRange({ min: -range.max * baseVariation, max: range.max * baseVariation }));
            break;
          case 1: // Gradual decrease
            value = range.max - (range.max - range.min) * (i / count) + 
                   (this.randomInRange({ min: -range.max * baseVariation, max: range.max * baseVariation }));
            break;
          case 2: // Wave pattern
            value = range.min + (range.max - range.min) * (0.5 + 0.4 * Math.sin(i * Math.PI / (count / 2))) + 
                   (this.randomInRange({ min: -range.max * baseVariation, max: range.max * baseVariation }));
            break;
          default: // Random with clustering
            const clusterCenter = this.randomInRange(range);
            value = clusterCenter + this.randomInRange({ min: -range.max * 0.2, max: range.max * 0.2 });
        }
      } else {
        // Standard random generation
        value = this.randomInRange(range);
      }
      
      // Ensure value is within bounds
      value = Math.max(range.min, Math.min(range.max, Math.round(value)));
      data.push(value);
    }
    
    return data;
  }

  private generateNormalizedData(count: number, range: { min: number; max: number }): number[] {
    const data = this.generateNumericData(count, range);
    const total = data.reduce((sum, value) => sum + value, 0);
    return data.map(value => Math.round((value / total) * 100));
  }

  private generateTrendData(count: number, range: { min: number; max: number }, trend: 'growth' | 'decline' | 'cyclical'): number[] {
    const baseValue = (range.min + range.max) / 2;
    const data: number[] = [];
    
    // Enhanced trend patterns with regeneration variation
    const trendIntensity = this.randomizationSeed ? 
      0.8 + (Math.sin(this.randomizationSeed * 0.002) * 0.4) : 1.0; // Vary trend intensity
    
    for (let i = 0; i < count; i++) {
      let value: number;
      const position = i / (count - 1); // 0 to 1
      
      switch (trend) {
        case 'growth':
          // Enhanced growth with realistic variation
          const growthRate = 0.15 * trendIntensity; // 15% base growth rate
          const growthNoise = (Math.random() - 0.5) * 0.3; // ±15% noise
          value = baseValue * (1 + position * growthRate + growthNoise);
          break;
          
        case 'decline':
          // Enhanced decline with realistic variation
          const declineRate = 0.12 * trendIntensity; // 12% base decline rate
          const declineNoise = (Math.random() - 0.5) * 0.25; // ±12.5% noise
          value = baseValue * (1 - position * declineRate + declineNoise);
          break;
          
        case 'cyclical':
          // Enhanced cyclical pattern with multiple frequencies
          const primaryCycle = Math.sin(position * Math.PI * 2) * 0.4;
          const secondaryCycle = Math.sin(position * Math.PI * 4) * 0.2; // Higher frequency
          const cyclicalNoise = (Math.random() - 0.5) * 0.2;
          value = baseValue * (1 + (primaryCycle + secondaryCycle) * trendIntensity + cyclicalNoise);
          break;
          
        default:
          value = this.randomInRange(range);
      }
      
      // Apply regeneration-specific variation
      if (this.randomizationSeed) {
        const seedVariation = Math.sin((this.randomizationSeed + i * 100) * 0.01) * 0.1;
        value *= (1 + seedVariation);
      }
      
      // Ensure value stays within bounds
      value = Math.max(range.min, Math.min(range.max, Math.round(value)));
      data.push(value);
    }
    
    return data;
  }

  private generateSmoothData(count: number, range: { min: number; max: number }): number[] {
    const data: number[] = [];
    let currentValue = this.randomInRange(range);
    
    for (let i = 0; i < count; i++) {
      const change = (Math.random() - 0.5) * (range.max - range.min) * 0.1;
      currentValue = Math.max(range.min, Math.min(range.max, currentValue + change));
      data.push(Math.round(currentValue));
    }
    
    return data;
  }

  private getSpecializedLabels(type: string, count: number): string[] {
    const labelSets: Record<string, string[]> = {
      heatmap: ['Low', 'Medium-Low', 'Medium', 'Medium-High', 'High'],
      wordcloud: ['Innovation', 'Technology', 'Growth', 'Success', 'Digital', 'Future', 'Analytics', 'Performance'],
      sankey: ['Source A', 'Source B', 'Process 1', 'Process 2', 'Target A', 'Target B'],
      funnel: ['Awareness', 'Interest', 'Consideration', 'Intent', 'Purchase', 'Retention'],
      treemap: ['Region A', 'Region B', 'Region C', 'Region D', 'Region E', 'Region F'],
      candlestick: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'],
      flow: ['Start', 'Process A', 'Decision', 'Process B', 'End'],
      gantt: ['Phase 1', 'Phase 2', 'Phase 3', 'Phase 4', 'Phase 5']
    };
    
    return (labelSets[type] || ['Item 1', 'Item 2', 'Item 3', 'Item 4', 'Item 5']).slice(0, count);
  }

  private getSpecializedLabel(type: string): string {
    const labels: Record<string, string> = {
      heatmap: 'Heat Intensity',
      wordcloud: 'Word Frequency',
      sankey: 'Flow Volume',
      funnel: 'Conversion Rate',
      treemap: 'Hierarchical Size',
      candlestick: 'OHLC Data',
      flow: 'Process Flow',
      gantt: 'Duration (Days)'
    };
    
    return labels[type] || 'Data Values';
  }

  private generateSpecializedValues(type: string, config: ChartTypeConfig): number[] {
    switch (type) {
      case 'funnel':
        const baseValue = config.dataRange.max;
        return Array.from({ length: config.dataPointCount }, (_, i) => 
          Math.round(baseValue * Math.pow(0.7, i))
        );
      default:
        return this.generateNumericData(config.dataPointCount, config.dataRange);
    }
  }

  private randomInRange(range: { min: number; max: number }): number {
    // Use randomization seed to create variation in regeneration
    let randomValue = Math.random();
    
    if (this.randomizationSeed) {
      // Create pseudo-random variation based on seed
      const seedVariation = Math.sin(this.randomizationSeed * 0.001) * 0.5 + 0.5;
      randomValue = (randomValue + seedVariation) % 1;
    }
    
    return Math.round(range.min + randomValue * (range.max - range.min));
  }

  private getColors(count: number, scheme: 'single' | 'multiple' | 'gradient'): string[] {
    const baseColors = [
      '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40',
      '#FF1744', '#2196F3', '#FF9800', '#00BCD4', '#9C27B0', '#FF5722',
      '#E91E63', '#3F51B5', '#FFC107', '#009688', '#673AB7', '#FF5722'
    ];
    
    // Enhanced color variation for regeneration
    if (this.randomizationSeed) {
      // Rotate color palette based on seed for visual variety
      const offset = this.randomizationSeed % baseColors.length;
      const rotatedColors = [...baseColors.slice(offset), ...baseColors.slice(0, offset)];
      
      // Apply brightness variation
      const brightnessVariation = 0.3; // 30% brightness variation
      const adjustedColors = rotatedColors.map(color => {
        const variation = this.randomizationSeed ? (Math.sin(this.randomizationSeed * 0.01) * brightnessVariation) : 0;
        return this.adjustColorBrightness(color, variation);
      });
      
      baseColors.splice(0, baseColors.length, ...adjustedColors);
    }
    
    switch (scheme) {
      case 'single':
        return Array(count).fill(baseColors[0]);
      case 'gradient':
        return this.getGradientColors(count);
      default:
        return baseColors.slice(0, count);
    }
  }

  private getSingleColor(index: number, alpha: number = 1): string {
    const colors = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40'];
    const color = colors[index % colors.length];
    
    if (alpha < 1) {
      const rgb = this.hexToRgb(color);
      return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
    }
    
    return color;
  }

  private getGradientColors(count: number): string[] {
    const startColor = { r: 255, g: 99, b: 132 };
    const endColor = { r: 54, g: 162, b: 235 };
    
    const colors: string[] = [];
    for (let i = 0; i < count; i++) {
      const ratio = count > 1 ? i / (count - 1) : 0;
      const r = Math.round(startColor.r + ratio * (endColor.r - startColor.r));
      const g = Math.round(startColor.g + ratio * (endColor.g - startColor.g));
      const b = Math.round(startColor.b + ratio * (endColor.b - startColor.b));
      colors.push(`rgb(${r}, ${g}, ${b})`);
    }
    
    return colors;
  }

  private hexToRgb(hex: string): { r: number; g: number; b: number } {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 0, g: 0, b: 0 };
  }

  private getBarChartOptions() {
    return {
      scales: {
        x: { grid: { display: false } },
        y: { beginAtZero: true, grid: { color: 'rgba(255, 255, 255, 0.1)' } }
      }
    };
  }

  /**
   * Adjust color brightness for visual variation
   */
  private adjustColorBrightness(hex: string, percent: number): string {
    const rgb = this.hexToRgb(hex);
    const adjust = (value: number) => {
      const adjusted = Math.round(value * (1 + percent));
      return Math.max(0, Math.min(255, adjusted));
    };
    
    const adjustedRgb = {
      r: adjust(rgb.r),
      g: adjust(rgb.g),
      b: adjust(rgb.b)
    };
    
    return `rgb(${adjustedRgb.r}, ${adjustedRgb.g}, ${adjustedRgb.b})`;
  }
}