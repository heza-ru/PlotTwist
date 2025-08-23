import React, { useRef, useMemo, useCallback, useState, useEffect } from 'react';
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
} from 'chart.js';
import { Bar, Line, Pie, Scatter, Radar, Bubble, Doughnut } from 'react-chartjs-2';
import { ChartData, ExportFormat } from '../types';
import { ChartRenderer } from '../services/ChartRenderer';
import { ThemingSystem } from '../services/ThemingSystem';
import AdvancedOptions from './AdvancedOptions';
import './ChartDisplay.css';

// Register Chart.js components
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

interface ChartDisplayProps {
    chartData: ChartData | null;
    isLoading: boolean;
    onExport: (format: ExportFormat) => void;
    onChartUpdate?: (chartData: ChartData) => void;
}

// Initialize chart renderer and theming system as singletons
const chartRenderer = new ChartRenderer();
const themingSystem = new ThemingSystem();

const ChartDisplay: React.FC<ChartDisplayProps> = React.memo(({
    chartData,
    isLoading,
    onExport,
    onChartUpdate,
}) => {
    const chartRef = useRef<any>(null);
    const [currentTheme, setCurrentTheme] = useState<string>('default');
    const [showAdvancedOptions, setShowAdvancedOptions] = useState<boolean>(false);

    // Memoize expensive chart configuration creation with theming
    const chartConfig = useMemo(() => {
        if (!chartData) return null;
        const config = chartRenderer.createChartConfig(chartData, chartData.metadata.chartType);
        // Apply current theme to chart options
        if (config && config.options) {
            config.options = themingSystem.applyThemeToOptions(config.options, currentTheme);
        }
        return config;
    }, [chartData, currentTheme]);

    // Memoize comprehensive chart options with proper configurations for export
    const chartOptions = useMemo(() => {
        if (!chartConfig || !chartData) return {};
        
        const baseOptions = {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
                duration: 750,
                easing: 'easeInOutQuart' as const,
            },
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
                    align: 'center' as const,
                    labels: {
                        color: '#ffffff',
                        padding: 20,
                        usePointStyle: true,
                        pointStyle: 'circle',
                        font: {
                            size: 13,
                            family: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                            weight: '500',
                        },
                        boxWidth: 12,
                        boxHeight: 12,
                        generateLabels: function(chart: any) {
                            const original = ChartJS.defaults.plugins.legend.labels.generateLabels;
                            const labels = original.call(this, chart);
                            return labels.map((label: any) => ({
                                ...label,
                                fillStyle: label.fillStyle,
                                strokeStyle: label.strokeStyle,
                                lineWidth: 2,
                            }));
                        }
                    },
                },
                title: {
                    display: true,
                    text: chartData.metadata.originalPrompt || 'Generated Chart',
                    color: '#ffffff',
                    font: {
                        size: 20,
                        family: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                        weight: '700',
                    },
                    padding: {
                        top: 20,
                        bottom: 30
                    }
                },
                tooltip: {
                    enabled: true,
                    backgroundColor: 'rgba(0, 0, 0, 0.9)',
                    titleColor: '#ffffff',
                    bodyColor: '#ffffff',
                    borderColor: 'rgba(74, 158, 255, 0.6)',
                    borderWidth: 2,
                    cornerRadius: 12,
                    displayColors: true,
                    padding: 16,
                    titleFont: {
                        size: 15,
                        weight: '600'
                    },
                    bodyFont: {
                        size: 14,
                        weight: '400'
                    },
                    footerFont: {
                        size: 12,
                        weight: '400'
                    },
                    callbacks: {
                        title: function(context: any) {
                            return context[0]?.label || 'Data Point';
                        },
                        label: function(context: any) {
                            const label = context.dataset.label || '';
                            const value = context.parsed?.y !== undefined ? context.parsed.y : 
                                          context.parsed?.r !== undefined ? context.parsed.r : context.parsed;
                            return `${label}: ${typeof value === 'number' ? value.toLocaleString() : value}`;
                        }
                    }
                },
            },
            elements: {
                bar: {
                    borderRadius: 6,
                    borderWidth: 2,
                    borderSkipped: false,
                    backgroundColor: function(context: any) {
                        const chart = context.chart;
                        const {ctx, chartArea} = chart;
                        if (!chartArea) return null;
                        const gradient = ctx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
                        gradient.addColorStop(0, context.element.options.backgroundColor + '80');
                        gradient.addColorStop(1, context.element.options.backgroundColor);
                        return gradient;
                    }
                },
                line: {
                    borderWidth: 4,
                    tension: 0.4,
                    fill: false,
                    borderCapStyle: 'round' as const,
                    borderJoinStyle: 'round' as const,
                },
                point: {
                    radius: 5,
                    hoverRadius: 10,
                    borderWidth: 3,
                    hitRadius: 15,
                    hoverBorderWidth: 4,
                },
                arc: {
                    borderWidth: 3,
                    hoverBorderWidth: 5,
                }
            },
        };
        
        // Add comprehensive scales for charts that need them
        if (!['pie', 'doughnut', 'polarArea'].includes(chartData.metadata.chartType)) {
            (baseOptions as any).scales = {
                x: {
                    display: true,
                    type: 'category' as const,
                    grid: {
                        display: true,
                        color: 'rgba(255, 255, 255, 0.15)',
                        lineWidth: 1,
                        drawBorder: true,
                        drawOnChartArea: true,
                        drawTicks: true,
                    },
                    ticks: {
                        color: '#ffffff',
                        font: {
                            size: 12,
                            family: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                            weight: '500',
                        },
                        maxRotation: 45,
                        minRotation: 0,
                        padding: 10,
                    },
                    title: {
                        display: true,
                        text: 'Categories',
                        color: '#ffffff',
                        font: {
                            size: 14,
                            weight: '600'
                        },
                        padding: {
                            top: 15,
                            bottom: 5
                        }
                    },
                    border: {
                        display: true,
                        color: 'rgba(255, 255, 255, 0.3)',
                        width: 2,
                    }
                },
                y: {
                    display: true,
                    type: 'linear' as const,
                    beginAtZero: true,
                    grid: {
                        display: true,
                        color: 'rgba(255, 255, 255, 0.15)',
                        lineWidth: 1,
                        drawBorder: true,
                        drawOnChartArea: true,
                        drawTicks: true,
                    },
                    ticks: {
                        color: '#ffffff',
                        font: {
                            size: 12,
                            family: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                            weight: '500',
                        },
                        padding: 10,
                        callback: function(value: any) {
                            return typeof value === 'number' ? value.toLocaleString() : value;
                        }
                    },
                    title: {
                        display: true,
                        text: 'Values',
                        color: '#ffffff',
                        font: {
                            size: 14,
                            weight: '600'
                        },
                        padding: {
                            top: 5,
                            bottom: 15
                        }
                    },
                    border: {
                        display: true,
                        color: 'rgba(255, 255, 255, 0.3)',
                        width: 2,
                    }
                }
            };
        }
        
        return {
            ...baseOptions,
            ...chartConfig.options,
        };
    }, [chartConfig, chartData]);

    const handleExport = useCallback((format: ExportFormat) => {
        onExport(format);
    }, [onExport]);

    const handleThemeChange = useCallback((themeId: string) => {
        setCurrentTheme(themeId);
        themingSystem.setCurrentTheme(themeId);
    }, []);

    const handleChartUpdate = useCallback((updatedChartData: ChartData) => {
        if (onChartUpdate) {
            onChartUpdate(updatedChartData);
        }
    }, [onChartUpdate]);

    const toggleAdvancedOptions = useCallback(() => {
        setShowAdvancedOptions(prev => !prev);
    }, []);

    // Effect to ensure proper chart cleanup and re-initialization
    useEffect(() => {
        if (chartRef.current) {
            const chart = chartRef.current;
            // Force chart update when data changes
            chart.update('none');
        }
    }, [chartData, chartOptions]);

    const renderChart = useCallback(() => {
        if (!chartConfig || !chartData) return null;
        
        console.log('=== ChartDisplay Render Debug ===');
        console.log('Chart type to render:', chartData.metadata.chartType);
        console.log('Chart config type:', chartConfig.type);
        
        const data: any = chartConfig.data;
        const chartType = chartData.metadata.chartType;
        const baseTitle = chartData.metadata.originalPrompt || 'Generated Chart';
        const safeOptions = chartOptions as any; // Safe type casting for Chart.js options

        // Enhanced Chart.js implementations for all chart types
        switch (chartType) {
            case 'bar':
                return <Bar ref={chartRef} data={data} options={{
                    ...safeOptions,
                    plugins: {
                        ...safeOptions.plugins,
                        title: { ...safeOptions.plugins?.title, text: `${baseTitle} (Bar Chart)` }
                    }
                }} />;
                
            case 'line':
                return <Line ref={chartRef} data={{
                    ...data,
                    datasets: data.datasets.map((dataset: any) => ({
                        ...dataset,
                        fill: false,
                        tension: 0.4,
                        borderWidth: 3,
                        pointRadius: 5,
                        pointHoverRadius: 8,
                    }))
                }} options={{
                    ...safeOptions,
                    plugins: {
                        ...safeOptions.plugins,
                        title: { ...safeOptions.plugins?.title, text: `${baseTitle} (Line Chart)` }
                    }
                }} />;
                
            case 'pie':
                return <Pie ref={chartRef} data={{
                    ...data,
                    datasets: data.datasets.map((dataset: any) => ({
                        ...dataset,
                        borderWidth: 3,
                        borderColor: '#ffffff',
                        hoverBorderWidth: 4,
                    }))
                }} options={{
                    ...safeOptions,
                    plugins: {
                        ...safeOptions.plugins,
                        title: { ...safeOptions.plugins?.title, text: `${baseTitle} (Pie Chart)` },
                        legend: {
                            ...safeOptions.plugins?.legend,
                            position: 'right' as const,
                            labels: { ...safeOptions.plugins?.legend?.labels, padding: 20, usePointStyle: true }
                        }
                    }
                }} />;
                
            case 'scatter':
                return <Scatter ref={chartRef} data={{
                    ...data,
                    datasets: data.datasets.map((dataset: any) => ({
                        ...dataset,
                        pointRadius: 6,
                        pointHoverRadius: 10,
                        borderWidth: 2,
                        pointBorderColor: '#ffffff',
                    }))
                }} options={{
                    ...safeOptions,
                    scales: {
                        x: {
                            ...safeOptions.scales?.x,
                            type: 'linear' as const,
                            position: 'bottom' as const,
                            title: { display: true, text: 'X Values', color: '#ffffff', font: { size: 14, weight: 600 } }
                        },
                        y: {
                            ...safeOptions.scales?.y,
                            type: 'linear' as const,
                            title: { display: true, text: 'Y Values', color: '#ffffff', font: { size: 14, weight: 600 } }
                        }
                    },
                    plugins: {
                        ...safeOptions.plugins,
                        title: { ...safeOptions.plugins?.title, text: `${baseTitle} (Scatter Plot)` }
                    }
                }} />;
                
            case 'radar':
                return <Radar ref={chartRef} data={{
                    ...data,
                    datasets: data.datasets.map((dataset: any) => ({
                        ...dataset,
                        borderWidth: 3,
                        pointRadius: 5,
                        pointHoverRadius: 8,
                        fill: true,
                        backgroundColor: dataset.backgroundColor + '33',
                    }))
                }} options={{
                    ...safeOptions,
                    scales: {
                        r: {
                            beginAtZero: true,
                            ticks: { color: '#ffffff', backdropColor: 'transparent', font: { size: 11 } },
                            grid: { color: 'rgba(255, 255, 255, 0.2)' },
                            pointLabels: { color: '#ffffff', font: { size: 12, weight: 500 } }
                        }
                    },
                    plugins: {
                        ...safeOptions.plugins,
                        title: { ...safeOptions.plugins?.title, text: `${baseTitle} (Radar Chart)` }
                    }
                }} />;
                
            case 'bubble':
                return <Bubble ref={chartRef} data={data} options={{
                    ...safeOptions,
                    elements: {
                        point: {
                            radius: function(context: any) { return context.parsed.r || 10; },
                            hoverRadius: function(context: any) { return (context.parsed.r || 10) + 3; },
                            borderWidth: 2
                        }
                    },
                    scales: {
                        x: { ...safeOptions.scales?.x, type: 'linear' as const, position: 'bottom' as const },
                        y: { ...safeOptions.scales?.y, type: 'linear' as const }
                    },
                    plugins: {
                        ...safeOptions.plugins,
                        title: { ...safeOptions.plugins?.title, text: `${baseTitle} (Bubble Chart)` }
                    }
                }} />;
                
            // Specialized chart types with better implementations
            case 'heatmap':
                return <Bar ref={chartRef} data={data} options={{
                    ...safeOptions,
                    indexAxis: 'y' as const,
                    elements: { bar: { borderWidth: 1, borderRadius: 4 } },
                    plugins: {
                        ...safeOptions.plugins,
                        title: { ...safeOptions.plugins?.title, text: `${baseTitle} (Heatmap)` },
                        tooltip: {
                            ...safeOptions.plugins?.tooltip,
                            callbacks: {
                                title: (context: any) => `Heat Level: ${context[0].label}`,
                                label: (context: any) => `Intensity: ${context.parsed.x}`
                            }
                        }
                    }
                }} />;
                
            case 'wordcloud':
                return <Bubble ref={chartRef} data={data} options={{
                    ...safeOptions,
                    plugins: {
                        ...safeOptions.plugins,
                        title: { ...safeOptions.plugins?.title, text: `${baseTitle} (Word Cloud)` },
                        tooltip: {
                            ...safeOptions.plugins?.tooltip,
                            callbacks: {
                                title: () => 'Word Frequency',
                                label: (context: any) => `Size: ${context.parsed.r}`
                            }
                        }
                    },
                    scales: {
                        x: { type: 'linear' as const, display: false },
                        y: { type: 'linear' as const, display: false }
                    }
                }} />;
                
            case 'area':
                return <Line ref={chartRef} data={{
                    ...data,
                    datasets: data.datasets.map((dataset: any) => ({
                        ...dataset,
                        fill: true,
                        tension: 0.4,
                        borderWidth: 2,
                        pointRadius: 3,
                        backgroundColor: dataset.backgroundColor + '40',
                    }))
                }} options={{
                    ...safeOptions,
                    plugins: {
                        ...safeOptions.plugins,
                        title: { ...safeOptions.plugins?.title, text: `${baseTitle} (Area Chart)` }
                    }
                }} />;
                
            case 'stacked-bar':
                return <Bar ref={chartRef} data={data} options={{
                    ...safeOptions,
                    scales: {
                        x: { stacked: true },
                        y: { stacked: true, beginAtZero: true }
                    },
                    plugins: {
                        ...safeOptions.plugins,
                        title: { ...safeOptions.plugins?.title, text: `${baseTitle} (Stacked Bar Chart)` }
                    }
                }} />;
                
            case 'sunburst':
                return <Doughnut ref={chartRef} data={{
                    ...data,
                    datasets: data.datasets.map((dataset: any) => ({
                        ...dataset,
                        borderWidth: 2,
                        borderColor: '#ffffff',
                        cutout: '50%',
                    }))
                }} options={{
                    ...safeOptions,
                    plugins: {
                        ...safeOptions.plugins,
                        title: { ...safeOptions.plugins?.title, text: `${baseTitle} (Sunburst Chart)` },
                        legend: {
                            ...safeOptions.plugins?.legend,
                            position: 'bottom' as const
                        }
                    }
                }} />;
                
            case 'sankey':
                return <Bar ref={chartRef} data={data} options={{
                    ...safeOptions,
                    indexAxis: 'y' as const,
                    elements: { bar: { borderWidth: 0, borderRadius: 8 } },
                    plugins: {
                        ...safeOptions.plugins,
                        title: { ...safeOptions.plugins?.title, text: `${baseTitle} (Sankey Diagram)` },
                        tooltip: {
                            ...safeOptions.plugins?.tooltip,
                            callbacks: {
                                title: (context: any) => `Flow: ${context[0].label}`,
                                label: (context: any) => `Volume: ${context.parsed.x}`
                            }
                        }
                    }
                }} />;
                
            case 'themeriver':
                return <Line ref={chartRef} data={{
                    ...data,
                    datasets: data.datasets.map((dataset: any, index: number) => ({
                        ...dataset,
                        fill: index === 0 ? 'origin' : index - 1,
                        tension: 0.4,
                        borderWidth: 0,
                        pointRadius: 0,
                        backgroundColor: dataset.backgroundColor + '80',
                    }))
                }} options={{
                    ...safeOptions,
                    scales: {
                        y: { stacked: true, beginAtZero: true }
                    },
                    plugins: {
                        ...safeOptions.plugins,
                        title: { ...safeOptions.plugins?.title, text: `${baseTitle} (Theme River Chart)` }
                    }
                }} />;
                
            case 'funnel':
                return <Bar ref={chartRef} data={data} options={{
                    ...safeOptions,
                    indexAxis: 'y' as const,
                    elements: { 
                        bar: { 
                            borderWidth: 1, 
                            borderRadius: { topRight: 20, bottomRight: 20 },
                            borderSkipped: false
                        } 
                    },
                    plugins: {
                        ...safeOptions.plugins,
                        title: { ...safeOptions.plugins?.title, text: `${baseTitle} (Funnel Chart)` },
                        tooltip: {
                            ...safeOptions.plugins?.tooltip,
                            callbacks: {
                                title: (context: any) => `Stage: ${context[0].label}`,
                                label: (context: any) => `Conversion: ${context.parsed.x}%`
                            }
                        }
                    }
                }} />;
                
            case 'treemap':
                return <Bubble ref={chartRef} data={{
                    ...data,
                    datasets: data.datasets.map((dataset: any) => ({
                        ...dataset,
                        data: dataset.data.map((value: number, index: number) => ({
                            x: (index % 4) * 25 + 12.5,
                            y: Math.floor(index / 4) * 25 + 12.5,
                            r: Math.sqrt(value) * 2
                        }))
                    }))
                }} options={{
                    ...safeOptions,
                    scales: {
                        x: { type: 'linear' as const, min: 0, max: 100, display: false },
                        y: { type: 'linear' as const, min: 0, max: 100, display: false }
                    },
                    plugins: {
                        ...safeOptions.plugins,
                        title: { ...safeOptions.plugins?.title, text: `${baseTitle} (Treemap)` }
                    }
                }} />;
                
            case 'candlestick':
                return <Line ref={chartRef} data={{
                    ...data,
                    datasets: data.datasets.map((dataset: any) => ({
                        ...dataset,
                        borderWidth: 3,
                        pointRadius: 6,
                        pointBorderWidth: 2,
                        pointStyle: 'rect',
                        fill: false,
                        tension: 0.1,
                    }))
                }} options={{
                    ...safeOptions,
                    plugins: {
                        ...safeOptions.plugins,
                        title: { ...safeOptions.plugins?.title, text: `${baseTitle} (Candlestick Chart)` },
                        tooltip: {
                            ...safeOptions.plugins?.tooltip,
                            callbacks: {
                                title: (context: any) => `Period: ${context[0].label}`,
                                label: (context: any) => `Price: $${context.parsed.y}`
                            }
                        }
                    }
                }} />;
                
            case 'flow':
                return <Bar ref={chartRef} data={data} options={{
                    ...safeOptions,
                    indexAxis: 'y' as const,
                    elements: { 
                        bar: { 
                            borderWidth: 2, 
                            borderRadius: 4,
                            borderColor: '#ffffff'
                        } 
                    },
                    plugins: {
                        ...safeOptions.plugins,
                        title: { ...safeOptions.plugins?.title, text: `${baseTitle} (Flow Chart)` },
                        tooltip: {
                            ...safeOptions.plugins?.tooltip,
                            callbacks: {
                                title: (context: any) => `Process: ${context[0].label}`,
                                label: (context: any) => `Duration: ${context.parsed.x} units`
                            }
                        }
                    }
                }} />;
                
            case 'gantt':
                return <Bar ref={chartRef} data={{
                    ...data,
                    datasets: data.datasets.map((dataset: any) => ({
                        ...dataset,
                        backgroundColor: dataset.backgroundColor.map((color: string) => 
                            `linear-gradient(90deg, ${color}, ${color}cc)`
                        )
                    }))
                }} options={{
                    ...safeOptions,
                    indexAxis: 'y' as const,
                    scales: {
                        x: { stacked: true, beginAtZero: true },
                        y: { stacked: true }
                    },
                    elements: { 
                        bar: { 
                            borderWidth: 1, 
                            borderRadius: 2
                        } 
                    },
                    plugins: {
                        ...safeOptions.plugins,
                        title: { ...safeOptions.plugins?.title, text: `${baseTitle} (Gantt Chart)` },
                        tooltip: {
                            ...safeOptions.plugins?.tooltip,
                            callbacks: {
                                title: (context: any) => `Task: ${context[0].label}`,
                                label: (context: any) => `Timeline: ${context.parsed.x} days`
                            }
                        }
                    }
                }} />;
                
            default:
                return <Bar ref={chartRef} data={data} options={{
                    ...safeOptions,
                    plugins: {
                        ...safeOptions.plugins,
                        title: { ...safeOptions.plugins?.title, text: `${baseTitle} (Chart)` }
                    }
                }} />;
        }
    }, [chartConfig, chartOptions, chartData]);

    // Memoized loading component
    const loadingComponent = useMemo(() => (
        <div className="chart-display loading">
            <div className="loading-container">
                <div className="loading-spinner-large"></div>
                <p className="loading-text">Generating your nonsensical chart...</p>
            </div>
        </div>
    ), []);

    // Memoized empty state component
    const emptyStateComponent = useMemo(() => (
        <div className="chart-display empty">
            <div className="empty-state">
                <div className="empty-icon">📊</div>
                <h3 className="empty-title">No Chart Generated Yet</h3>
                <p className="empty-description">
                    Enter a prompt above to generate your first nonsensical chart
                </p>
            </div>
        </div>
    ), []);

    if (isLoading) {
        return loadingComponent;
    }

    if (!chartData) {
        return emptyStateComponent;
    }

    return (
        <div className="chart-display">
            <div className="chart-container">
                <div className="chart-wrapper">
                    {renderChart()}
                </div>

                <div className="chart-actions">
                    <div className="action-buttons">
                        <button
                            onClick={toggleAdvancedOptions}
                            className="advanced-options-button"
                            title="Advanced Chart Options"
                        >
                            <span className="button-icon">⚙️</span>
                            Advanced
                        </button>
                    </div>

                    <div className="export-section">
                        <h4 className="export-title">Export Chart</h4>
                        <div className="export-buttons">
                            <button
                                onClick={() => handleExport('png')}
                                className="export-button png"
                                title="Export as PNG"
                            >
                                <span className="export-icon">🖼️</span>
                                PNG
                            </button>
                            <button
                                onClick={() => handleExport('svg')}
                                className="export-button svg"
                                title="Export as SVG"
                            >
                                <span className="export-icon">📐</span>
                                SVG
                            </button>
                        </div>
                    </div>

                    <div className="chart-metadata">
                        <div className="metadata-item">
                            <span className="metadata-label">Type:</span>
                            <span className="metadata-value">
                                {chartData.metadata.chartType.charAt(0).toUpperCase() +
                                    chartData.metadata.chartType.slice(1)} Chart
                            </span>
                        </div>
                        <div className="metadata-item">
                            <span className="metadata-label">Generated:</span>
                            <span className="metadata-value">
                                {new Date(chartData.metadata.generatedAt).toLocaleString()}
                            </span>
                        </div>
                        <div className="metadata-item">
                            <span className="metadata-label">Prompt:</span>
                            <span className="metadata-value prompt">
                                "{chartData.metadata.originalPrompt}"
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {showAdvancedOptions && (
                <AdvancedOptions
                    chartData={chartData}
                    onChartUpdate={handleChartUpdate}
                    onThemeChange={handleThemeChange}
                    onClose={() => setShowAdvancedOptions(false)}
                    isVisible={showAdvancedOptions}
                />
            )}
        </div>
    );
});

ChartDisplay.displayName = 'ChartDisplay';

export default ChartDisplay;