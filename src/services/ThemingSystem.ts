export interface ColorPalette {
  id: string;
  name: string;
  description: string;
  colors: {
    primary: string[];
    secondary: string[];
    accent: string[];
    background: string[];
    text: string[];
    gradients: Array<{ from: string; to: string; name: string }>;
  };
  isDark: boolean;
}

export interface ChartTheme {
  id: string;
  name: string;
  palette: ColorPalette;
  chartSettings: {
    backgroundColor: string;
    gridColor: string;
    axisColor: string;
    titleColor: string;
    legendColor: string;
    tooltipBackground: string;
    tooltipText: string;
    borderWidth: number;
    fontSize: {
      title: number;
      legend: number;
      axis: number;
      tooltip: number;
    };
    spacing: {
      padding: number;
      margin: number;
    };
  };
}

export class ThemingSystem {
  private palettes: Map<string, ColorPalette> = new Map();
  private themes: Map<string, ChartTheme> = new Map();
  private currentTheme: string = 'default';

  constructor() {
    this.initializePalettes();
    this.initializeThemes();
  }

  /**
   * Get all available color palettes
   */
  getPalettes(): ColorPalette[] {
    return Array.from(this.palettes.values());
  }

  /**
   * Get all available themes
   */
  getThemes(): ChartTheme[] {
    return Array.from(this.themes.values());
  }

  /**
   * Get a specific palette by ID
   */
  getPalette(id: string): ColorPalette | undefined {
    return this.palettes.get(id);
  }

  /**
   * Get a specific theme by ID
   */
  getTheme(id: string): ChartTheme | undefined {
    return this.themes.get(id);
  }

  /**
   * Set the current active theme
   */
  setCurrentTheme(themeId: string): boolean {
    if (this.themes.has(themeId)) {
      this.currentTheme = themeId;
      return true;
    }
    return false;
  }

  /**
   * Get the current active theme
   */
  getCurrentTheme(): ChartTheme {
    return this.themes.get(this.currentTheme) || this.themes.get('default')!;
  }

  /**
   * Generate colors based on current theme and chart type
   */
  generateThemeColors(count: number, chartType: string, paletteId?: string): string[] {
    const palette = paletteId ? this.getPalette(paletteId) : this.getCurrentTheme().palette;
    if (!palette) return this.getDefaultColors(count);

    switch (chartType) {
      case 'pie':
      case 'sunburst':
        return this.generatePieColors(count, palette);
      case 'line':
      case 'area':
        return this.generateLineColors(count, palette);
      case 'gradient':
        return this.generateGradientColors(count, palette);
      default:
        return this.generateDefaultColors(count, palette);
    }
  }

  /**
   * Apply theme to chart options
   */
  applyThemeToOptions(options: any, themeId?: string): any {
    const theme = themeId ? this.getTheme(themeId) : this.getCurrentTheme();
    if (!theme) return options;

    const themedOptions = {
      ...options,
      plugins: {
        ...options.plugins,
        legend: {
          ...options.plugins?.legend,
          labels: {
            ...options.plugins?.legend?.labels,
            color: theme.chartSettings.legendColor,
            font: {
              size: theme.chartSettings.fontSize.legend
            }
          }
        },
        title: {
          ...options.plugins?.title,
          color: theme.chartSettings.titleColor,
          font: {
            size: theme.chartSettings.fontSize.title,
            weight: 'bold'
          }
        },
        tooltip: {
          ...options.plugins?.tooltip,
          backgroundColor: theme.chartSettings.tooltipBackground,
          titleColor: theme.chartSettings.tooltipText,
          bodyColor: theme.chartSettings.tooltipText,
          borderColor: theme.palette.colors.accent[0],
          borderWidth: 1,
          titleFont: {
            size: theme.chartSettings.fontSize.tooltip
          },
          bodyFont: {
            size: theme.chartSettings.fontSize.tooltip
          }
        }
      },
      scales: this.applyThemeToScales(options.scales, theme),
      layout: {
        padding: theme.chartSettings.spacing.padding
      }
    };

    return themedOptions;
  }

  /**
   * Create a custom palette
   */
  createCustomPalette(
    name: string,
    primaryColors: string[],
    secondaryColors: string[],
    isDark: boolean = false
  ): ColorPalette {
    const id = `custom_${Date.now()}`;
    const palette: ColorPalette = {
      id,
      name,
      description: 'Custom user-created palette',
      colors: {
        primary: primaryColors,
        secondary: secondaryColors,
        accent: this.generateAccentColors(primaryColors),
        background: isDark ? ['#1a1a1a', '#2a2a2a'] : ['#ffffff', '#f8f9fa'],
        text: isDark ? ['#ffffff', '#cccccc'] : ['#333333', '#666666'],
        gradients: this.generateGradients(primaryColors)
      },
      isDark
    };

    this.palettes.set(id, palette);
    return palette;
  }

  private initializePalettes(): void {
    // Default Palette
    this.palettes.set('default', {
      id: 'default',
      name: 'Default',
      description: 'Classic color scheme with balanced contrast',
      colors: {
        primary: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40'],
        secondary: ['#FFB1C1', '#9BD0F5', '#FFE29D', '#A5D8DD', '#C9B3FF', '#FFCF9F'],
        accent: ['#FF1744', '#2196F3', '#FF9800', '#00BCD4', '#9C27B0', '#FF5722'],
        background: ['#ffffff', '#f8f9fa'],
        text: ['#333333', '#666666'],
        gradients: [
          { from: '#FF6384', to: '#36A2EB', name: 'Sunset' },
          { from: '#4BC0C0', to: '#9966FF', name: 'Ocean' },
          { from: '#FFCE56', to: '#FF9F40', name: 'Warmth' }
        ]
      },
      isDark: false
    });

    // Modern Dark Palette
    this.palettes.set('modern-dark', {
      id: 'modern-dark',
      name: 'Modern Dark',
      description: 'Sleek dark theme with vibrant accents',
      colors: {
        primary: ['#00D4FF', '#FF3366', '#00FF88', '#FFB800', '#B347D9', '#FF6B35'],
        secondary: ['#66E0FF', '#FF6B8A', '#66FFB2', '#FFCC66', '#D280FF', '#FF9973'],
        accent: ['#0099CC', '#CC0D33', '#00CC66', '#CC8800', '#8A1A99', '#CC4400'],
        background: ['#0f0f0f', '#1a1a1a'],
        text: ['#ffffff', '#cccccc'],
        gradients: [
          { from: '#00D4FF', to: '#FF3366', name: 'Cyber' },
          { from: '#00FF88', to: '#B347D9', name: 'Neon' },
          { from: '#FFB800', to: '#FF6B35', name: 'Fire' }
        ]
      },
      isDark: true
    });

    // Professional Palette
    this.palettes.set('professional', {
      id: 'professional',
      name: 'Professional',
      description: 'Corporate-friendly colors for business presentations',
      colors: {
        primary: ['#2E86AB', '#A23B72', '#F18F01', '#C73E1D', '#5D737E', '#64A6BD'],
        secondary: ['#7BB3D3', '#C778A0', '#F7B267', '#E8745A', '#8FA3AD', '#9BC4DB'],
        accent: ['#1B5E7F', '#7A2B54', '#C76D00', '#9C2F16', '#4A5B64', '#4F8399'],
        background: ['#ffffff', '#f7f8fc'],
        text: ['#2c3e50', '#5a6c7d'],
        gradients: [
          { from: '#2E86AB', to: '#64A6BD', name: 'Trust' },
          { from: '#A23B72', to: '#F18F01', name: 'Innovation' },
          { from: '#C73E1D', to: '#5D737E', name: 'Stability' }
        ]
      },
      isDark: false
    });

    // Pastel Palette
    this.palettes.set('pastel', {
      id: 'pastel',
      name: 'Pastel Dreams',
      description: 'Soft, dreamy colors for gentle visualizations',
      colors: {
        primary: ['#FFB3BA', '#BAFFC9', '#BAE1FF', '#FFFFBA', '#FFD3A5', '#FFC3A0'],
        secondary: ['#FFD9DC', '#DCF5E2', '#DCF0FF', '#FFFFDC', '#FFEAD5', '#FFE1D6'],
        accent: ['#FF8A80', '#A5D6A7', '#90CAF9', '#FFF59D', '#FFCC80', '#FFAB91'],
        background: ['#fefefe', '#f9f9f9'],
        text: ['#555555', '#777777'],
        gradients: [
          { from: '#FFB3BA', to: '#BAFFC9', name: 'Spring' },
          { from: '#BAE1FF', to: '#FFFFBA', name: 'Meadow' },
          { from: '#FFD3A5', to: '#FFC3A0', name: 'Peach' }
        ]
      },
      isDark: false
    });

    // Vibrant Palette
    this.palettes.set('vibrant', {
      id: 'vibrant',
      name: 'Vibrant Energy',
      description: 'Bold, energetic colors that command attention',
      colors: {
        primary: ['#E74C3C', '#3498DB', '#2ECC71', '#F39C12', '#9B59B6', '#1ABC9C'],
        secondary: ['#EC7063', '#5DADE2', '#58D68D', '#F8C471', '#BB8FCE', '#52C4B0'],
        accent: ['#C0392B', '#2980B9', '#27AE60', '#D68910', '#8E44AD', '#16A085'],
        background: ['#ffffff', '#ecf0f1'],
        text: ['#2c3e50', '#34495e'],
        gradients: [
          { from: '#E74C3C', to: '#F39C12', name: 'Flame' },
          { from: '#3498DB', to: '#2ECC71', name: 'Fresh' },
          { from: '#9B59B6', to: '#1ABC9C', name: 'Mystical' }
        ]
      },
      isDark: false
    });

    // Monochrome Palette
    this.palettes.set('monochrome', {
      id: 'monochrome',
      name: 'Monochrome',
      description: 'Elegant grayscale for sophisticated presentations',
      colors: {
        primary: ['#2C3E50', '#34495E', '#7F8C8D', '#95A5A6', '#BDC3C7', '#ECF0F1'],
        secondary: ['#5D6D7E', '#6C7B7F', '#9A9A9A', '#ADB5BD', '#CED4DA', '#F8F9FA'],
        accent: ['#1B2631', '#212F3D', '#566573', '#85929E', '#A6ACAF', '#D5DBDB'],
        background: ['#ffffff', '#f8f9fa'],
        text: ['#2c3e50', '#5a6c7d'],
        gradients: [
          { from: '#2C3E50', to: '#7F8C8D', name: 'Charcoal' },
          { from: '#34495E', to: '#95A5A6', name: 'Steel' },
          { from: '#7F8C8D', to: '#ECF0F1', name: 'Mist' }
        ]
      },
      isDark: false
    });

    // Nature Palette
    this.palettes.set('nature', {
      id: 'nature',
      name: 'Nature Inspired',
      description: 'Earth tones and natural colors',
      colors: {
        primary: ['#8FBC8F', '#CD853F', '#DDA0DD', '#F0E68C', '#FFB6C1', '#20B2AA'],
        secondary: ['#B8D4B8', '#E4B973', '#E8B5E8', '#F4EEAD', '#FFCCCB', '#66CDAA'],
        accent: ['#6B8E6B', '#A0651F', '#B870B8', '#C4B454', '#FF8FA3', '#008B8B'],
        background: ['#fefffe', '#f7f8f0'],
        text: ['#3e4e3e', '#5a6b5a'],
        gradients: [
          { from: '#8FBC8F', to: '#20B2AA', name: 'Forest' },
          { from: '#CD853F', to: '#F0E68C', name: 'Autumn' },
          { from: '#DDA0DD', to: '#FFB6C1', name: 'Bloom' }
        ]
      },
      isDark: false
    });

    // Retro Palette
    this.palettes.set('retro', {
      id: 'retro',
      name: 'Retro Wave',
      description: '80s-inspired neon and retro colors',
      colors: {
        primary: ['#FF007F', '#00FFFF', '#FFFF00', '#FF4500', '#9400D3', '#00FF00'],
        secondary: ['#FF66B2', '#66FFFF', '#FFFF66', '#FF7F50', '#B347D9', '#66FF66'],
        accent: ['#CC0066', '#00CCCC', '#CCCC00', '#CC3300', '#7300A6', '#00CC00'],
        background: ['#0a0a0a', '#1a1a2e'],
        text: ['#ffffff', '#e94560'],
        gradients: [
          { from: '#FF007F', to: '#00FFFF', name: 'Synthwave' },
          { from: '#FFFF00', to: '#9400D3', name: 'Electric' },
          { from: '#FF4500', to: '#00FF00', name: 'Cyber' }
        ]
      },
      isDark: true
    });
  }

  private initializeThemes(): void {
    // Create themes based on palettes
    this.palettes.forEach((palette) => {
      const theme: ChartTheme = {
        id: palette.id,
        name: palette.name,
        palette,
        chartSettings: {
          backgroundColor: palette.colors.background[0],
          gridColor: palette.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
          axisColor: palette.colors.text[0],
          titleColor: palette.colors.text[0],
          legendColor: palette.colors.text[0],
          tooltipBackground: palette.isDark ? 'rgba(0, 0, 0, 0.8)' : 'rgba(255, 255, 255, 0.95)',
          tooltipText: palette.colors.text[0],
          borderWidth: 2,
          fontSize: {
            title: 16,
            legend: 12,
            axis: 11,
            tooltip: 12
          },
          spacing: {
            padding: 20,
            margin: 10
          }
        }
      };

      this.themes.set(palette.id, theme);
    });
  }

  private generatePieColors(count: number, palette: ColorPalette): string[] {
    // For pie charts, use primary colors with good contrast
    if (count <= palette.colors.primary.length) {
      return palette.colors.primary.slice(0, count);
    }

    // If we need more colors, combine primary and secondary
    const colors = [...palette.colors.primary, ...palette.colors.secondary];
    return colors.slice(0, count);
  }

  private generateLineColors(count: number, palette: ColorPalette): string[] {
    // For line charts, use accent colors for better visibility
    if (count <= palette.colors.accent.length) {
      return palette.colors.accent.slice(0, count);
    }

    // Generate additional colors by interpolating
    const baseColors = palette.colors.accent;
    const colors: string[] = [...baseColors];
    
    while (colors.length < count) {
      const baseIndex = (colors.length - baseColors.length) % baseColors.length;
      const darkerColor = this.adjustColorBrightness(baseColors[baseIndex], -0.2);
      colors.push(darkerColor);
    }

    return colors.slice(0, count);
  }

  private generateGradientColors(count: number, palette: ColorPalette): string[] {
    const gradients = palette.colors.gradients;
    const colors: string[] = [];
    
    for (let i = 0; i < count; i++) {
      const gradient = gradients[i % gradients.length];
      const ratio = count > 1 ? i / (count - 1) : 0;
      const interpolatedColor = this.interpolateColors(gradient.from, gradient.to, ratio);
      colors.push(interpolatedColor);
    }

    return colors;
  }

  private generateDefaultColors(count: number, palette: ColorPalette): string[] {
    return palette.colors.primary.slice(0, count);
  }

  private getDefaultColors(count: number): string[] {
    const defaultColors = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40'];
    return defaultColors.slice(0, count);
  }

  private generateAccentColors(primaryColors: string[]): string[] {
    return primaryColors.map(color => this.adjustColorBrightness(color, -0.3));
  }

  private generateGradients(colors: string[]): Array<{ from: string; to: string; name: string }> {
    const gradients = [];
    for (let i = 0; i < colors.length - 1; i++) {
      gradients.push({
        from: colors[i],
        to: colors[i + 1],
        name: `Gradient ${i + 1}`
      });
    }
    return gradients;
  }

  private applyThemeToScales(scales: any, theme: ChartTheme): any {
    if (!scales) return undefined;

    const themedScales = { ...scales };

    Object.keys(themedScales).forEach(scaleKey => {
      const scale = themedScales[scaleKey];
      themedScales[scaleKey] = {
        ...scale,
        grid: {
          ...scale.grid,
          color: theme.chartSettings.gridColor
        },
        ticks: {
          ...scale.ticks,
          color: theme.chartSettings.axisColor,
          font: {
            size: theme.chartSettings.fontSize.axis
          }
        },
        title: {
          ...scale.title,
          color: theme.chartSettings.axisColor,
          font: {
            size: theme.chartSettings.fontSize.axis,
            weight: 'bold'
          }
        }
      };
    });

    return themedScales;
  }

  private adjustColorBrightness(color: string, amount: number): string {
    const rgb = this.hexToRgb(color);
    if (!rgb) return color;

    const adjust = (value: number) => Math.max(0, Math.min(255, value + (amount * 255)));
    
    const newR = Math.round(adjust(rgb.r));
    const newG = Math.round(adjust(rgb.g));
    const newB = Math.round(adjust(rgb.b));

    return `rgb(${newR}, ${newG}, ${newB})`;
  }

  private interpolateColors(color1: string, color2: string, ratio: number): string {
    const rgb1 = this.hexToRgb(color1);
    const rgb2 = this.hexToRgb(color2);
    
    if (!rgb1 || !rgb2) return color1;

    const r = Math.round(rgb1.r + ratio * (rgb2.r - rgb1.r));
    const g = Math.round(rgb1.g + ratio * (rgb2.g - rgb1.g));
    const b = Math.round(rgb1.b + ratio * (rgb2.b - rgb1.b));

    return `rgb(${r}, ${g}, ${b})`;
  }

  private hexToRgb(hex: string): { r: number; g: number; b: number } | null {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  }
}