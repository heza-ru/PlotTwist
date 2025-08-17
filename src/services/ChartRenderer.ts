import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  ChartConfiguration,
  ChartData as ChartJSData,
  ScatterController,
} from "chart.js";
import {
  ChartData,
  ChartType,
  ChartConfiguration as AppChartConfig,
} from "../types";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  ScatterController
);

export class ChartRenderer {
  private readonly professionalColors = {
    primary: [
      "#2563eb", // Blue
      "#dc2626", // Red
      "#16a34a", // Green
      "#ca8a04", // Yellow
      "#9333ea", // Purple
      "#c2410c", // Orange
    ],
    secondary: [
      "#3b82f6", // Light Blue
      "#ef4444", // Light Red
      "#22c55e", // Light Green
      "#eab308", // Light Yellow
      "#a855f7", // Light Purple
      "#f97316", // Light Orange
    ],
    accent: [
      "#1e40af", // Dark Blue
      "#b91c1c", // Dark Red
      "#15803d", // Dark Green
      "#a16207", // Dark Yellow
      "#7c3aed", // Dark Purple
      "#9a3412", // Dark Orange
    ],
  };

  private readonly professionalFonts = {
    family: "'Inter', 'Segoe UI', 'Roboto', sans-serif",
    size: {
      title: 16,
      axis: 12,
      legend: 11,
      tooltip: 11,
    },
  };

  /**
   * Create a Chart.js configuration for different chart types
   */
  createChart(chartData: ChartData): ChartConfiguration {
    const { chartType } = chartData.metadata;

    switch (chartType) {
      case "bar":
        return this.createBarChart(chartData);
      case "line":
        return this.createLineChart(chartData);
      case "pie":
        return this.createPieChart(chartData);
      case "scatter":
        return this.createScatterChart(chartData);
      case "histogram":
        return this.createHistogramChart(chartData);
      default:
        return this.createBarChart(chartData);
    }
  }

  /**
   * Apply professional styling to any chart configuration
   */
  applyProfessionalStyling(config: ChartConfiguration): ChartConfiguration {
    const styledConfig = { ...config };

    // Apply professional options
    styledConfig.options = {
      ...styledConfig.options,
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        intersect: false,
        mode: "index",
      },
      plugins: {
        ...styledConfig.options?.plugins,
        legend: {
          ...styledConfig.options?.plugins?.legend,
          display: styledConfig.options?.plugins?.legend?.display ?? true,
          position: styledConfig.options?.plugins?.legend?.position ?? "top",
          labels: {
            font: {
              family: this.professionalFonts.family,
              size: this.professionalFonts.size.legend,
            },
            padding: 20,
            usePointStyle: true,
          },
        },
        tooltip: {
          backgroundColor: "rgba(0, 0, 0, 0.8)",
          titleFont: {
            family: this.professionalFonts.family,
            size: this.professionalFonts.size.tooltip,
          },
          bodyFont: {
            family: this.professionalFonts.family,
            size: this.professionalFonts.size.tooltip,
          },
          cornerRadius: 6,
          displayColors: true,
        },
        title: {
          ...styledConfig.options?.plugins?.title,
          display: true,
          text: styledConfig.options?.plugins?.title?.text,
          font: {
            family: this.professionalFonts.family,
            size: this.professionalFonts.size.title,
            weight: "bold",
          },
          padding: {
            top: 10,
            bottom: 30,
          },
        },
      },
    };

    return styledConfig;
  }

  private createBarChart(chartData: ChartData): ChartConfiguration {
    const config: ChartConfiguration = {
      type: "bar",
      data: this.transformDataForChartJS(chartData),
      options: {
        scales: {
          x: {
            title: {
              display: true,
              text: chartData.metadata.xAxisLabel,
              font: {
                family: this.professionalFonts.family,
                size: this.professionalFonts.size.axis,
                weight: "bold",
              },
            },
            grid: {
              display: false,
            },
            ticks: {
              font: {
                family: this.professionalFonts.family,
                size: this.professionalFonts.size.axis,
              },
            },
          },
          y: {
            title: {
              display: true,
              text: chartData.metadata.yAxisLabel,
              font: {
                family: this.professionalFonts.family,
                size: this.professionalFonts.size.axis,
                weight: "bold",
              },
            },
            grid: {
              color: "rgba(0, 0, 0, 0.1)",
            },
            ticks: {
              font: {
                family: this.professionalFonts.family,
                size: this.professionalFonts.size.axis,
              },
            },
          },
        },
        plugins: {
          title: {
            text: chartData.metadata.title,
          },
        },
      },
    };

    return this.applyProfessionalStyling(config);
  }

  private createLineChart(chartData: ChartData): ChartConfiguration {
    const config: ChartConfiguration = {
      type: "line",
      data: this.transformDataForChartJS(chartData),
      options: {
        scales: {
          x: {
            title: {
              display: true,
              text: chartData.metadata.xAxisLabel,
              font: {
                family: this.professionalFonts.family,
                size: this.professionalFonts.size.axis,
                weight: "bold",
              },
            },
            grid: {
              color: "rgba(0, 0, 0, 0.1)",
            },
            ticks: {
              font: {
                family: this.professionalFonts.family,
                size: this.professionalFonts.size.axis,
              },
            },
          },
          y: {
            title: {
              display: true,
              text: chartData.metadata.yAxisLabel,
              font: {
                family: this.professionalFonts.family,
                size: this.professionalFonts.size.axis,
                weight: "bold",
              },
            },
            grid: {
              color: "rgba(0, 0, 0, 0.1)",
            },
            ticks: {
              font: {
                family: this.professionalFonts.family,
                size: this.professionalFonts.size.axis,
              },
            },
          },
        },
        elements: {
          line: {
            tension: 0.1,
            borderWidth: 3,
          },
          point: {
            radius: 4,
            hoverRadius: 6,
          },
        },
        plugins: {
          title: {
            text: chartData.metadata.title,
          },
        },
      },
    };

    return this.applyProfessionalStyling(config);
  }

  private createPieChart(chartData: ChartData): ChartConfiguration {
    const config: ChartConfiguration = {
      type: "pie",
      data: this.transformDataForChartJS(chartData),
      options: {
        plugins: {
          title: {
            text: chartData.metadata.title,
          },
          legend: {
            position: "right",
          },
        },
        elements: {
          arc: {
            borderWidth: 2,
            borderColor: "#ffffff",
          },
        },
      },
    };

    return this.applyProfessionalStyling(config);
  }

  private createScatterChart(chartData: ChartData): ChartConfiguration {
    const config: ChartConfiguration = {
      type: "scatter",
      data: this.transformDataForScatter(chartData),
      options: {
        scales: {
          x: {
            type: "linear",
            position: "bottom",
            title: {
              display: true,
              text: chartData.metadata.xAxisLabel,
              font: {
                family: this.professionalFonts.family,
                size: this.professionalFonts.size.axis,
                weight: "bold",
              },
            },
            grid: {
              color: "rgba(0, 0, 0, 0.1)",
            },
            ticks: {
              font: {
                family: this.professionalFonts.family,
                size: this.professionalFonts.size.axis,
              },
            },
          },
          y: {
            title: {
              display: true,
              text: chartData.metadata.yAxisLabel,
              font: {
                family: this.professionalFonts.family,
                size: this.professionalFonts.size.axis,
                weight: "bold",
              },
            },
            grid: {
              color: "rgba(0, 0, 0, 0.1)",
            },
            ticks: {
              font: {
                family: this.professionalFonts.family,
                size: this.professionalFonts.size.axis,
              },
            },
          },
        },
        elements: {
          point: {
            radius: 5,
            hoverRadius: 7,
          },
        },
        plugins: {
          title: {
            text: chartData.metadata.title,
          },
        },
      },
    };

    return this.applyProfessionalStyling(config);
  }

  private createHistogramChart(chartData: ChartData): ChartConfiguration {
    // For histogram, we'll use a bar chart with specific styling
    const config: ChartConfiguration = {
      type: "bar",
      data: this.transformDataForChartJS(chartData),
      options: {
        scales: {
          x: {
            title: {
              display: true,
              text: chartData.metadata.xAxisLabel,
              font: {
                family: this.professionalFonts.family,
                size: this.professionalFonts.size.axis,
                weight: "bold",
              },
            },
            grid: {
              display: false,
            },
            ticks: {
              font: {
                family: this.professionalFonts.family,
                size: this.professionalFonts.size.axis,
              },
            },
          },
          y: {
            title: {
              display: true,
              text: "Frequency",
              font: {
                family: this.professionalFonts.family,
                size: this.professionalFonts.size.axis,
                weight: "bold",
              },
            },
            grid: {
              color: "rgba(0, 0, 0, 0.1)",
            },
            ticks: {
              font: {
                family: this.professionalFonts.family,
                size: this.professionalFonts.size.axis,
              },
            },
          },
        },
        plugins: {
          title: {
            text: chartData.metadata.title,
          },
          legend: {
            display: false, // Histograms typically don't need legends
          },
        },
        elements: {
          bar: {
            borderWidth: 1,
          },
        },
      },
    };

    return this.applyProfessionalStyling(config);
  }

  private transformDataForChartJS(chartData: ChartData): ChartJSData {
    const datasets = chartData.datasets.map((dataset, index) => ({
      ...dataset,
      backgroundColor: this.getDatasetColors(
        dataset,
        chartData.metadata.chartType,
        index
      ),
      borderColor: this.getBorderColors(
        dataset,
        chartData.metadata.chartType,
        index
      ),
      borderWidth:
        dataset.borderWidth ||
        (chartData.metadata.chartType === "line" ? 3 : 1),
    }));

    return {
      labels: chartData.labels,
      datasets,
    };
  }

  private transformDataForScatter(chartData: ChartData): ChartJSData {
    const datasets = chartData.datasets.map((dataset, index) => {
      // Transform data to x,y coordinates for scatter plot
      const scatterData = dataset.data.map((value, i) => ({
        x: i + 1, // Use index as x coordinate
        y: value,
      }));

      return {
        ...dataset,
        data: scatterData,
        backgroundColor:
          this.professionalColors.primary[
            index % this.professionalColors.primary.length
          ],
        borderColor:
          this.professionalColors.accent[
            index % this.professionalColors.accent.length
          ],
      };
    });

    return {
      datasets,
    };
  }

  private getDatasetColors(
    dataset: any,
    chartType: ChartType,
    index: number
  ): string | string[] {
    if (chartType === "pie") {
      // For pie charts, use different colors for each slice
      return this.professionalColors.primary.slice(0, dataset.data.length);
    }

    // For other chart types, use a single color per dataset
    return this.professionalColors.primary[
      index % this.professionalColors.primary.length
    ];
  }

  private getBorderColors(
    dataset: any,
    chartType: ChartType,
    index: number
  ): string | string[] {
    if (chartType === "pie") {
      // For pie charts, use white borders
      return "#ffffff";
    }

    if (chartType === "line") {
      // For line charts, use accent colors for borders
      return this.professionalColors.accent[
        index % this.professionalColors.accent.length
      ];
    }

    // For other chart types, use slightly darker colors
    return this.professionalColors.accent[
      index % this.professionalColors.accent.length
    ];
  }
}
