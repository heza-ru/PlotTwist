import React, { useRef } from 'react';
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
} from 'chart.js';
import { Bar, Line, Pie, Scatter } from 'react-chartjs-2';
import { ChartData, ExportFormat } from '../types';
import { ChartRenderer } from '../services/ChartRenderer';
import './ChartDisplay.css';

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
    Legend
);

interface ChartDisplayProps {
    chartData: ChartData | null;
    isLoading: boolean;
    onExport: (format: ExportFormat) => void;
}

// Initialize chart renderer
const chartRenderer = new ChartRenderer();

const ChartDisplay: React.FC<ChartDisplayProps> = ({
    chartData,
    isLoading,
    onExport,
}) => {
    const chartRef = useRef<any>(null);

    if (isLoading) {
        return (
            <div className="chart-display loading">
                <div className="loading-container">
                    <div className="loading-spinner-large"></div>
                    <p className="loading-text">Generating your nonsensical chart...</p>
                </div>
            </div>
        );
    }

    if (!chartData) {
        return (
            <div className="chart-display empty">
                <div className="empty-state">
                    <div className="empty-icon">📊</div>
                    <h3 className="empty-title">No Chart Generated Yet</h3>
                    <p className="empty-description">
                        Enter a prompt above to generate your first nonsensical chart
                    </p>
                </div>
            </div>
        );
    }

    // Generate professional chart configuration using ChartRenderer
    const chartConfig = chartRenderer.createChart(chartData);

    // Override colors for dark theme display
    const chartOptions: any = {
        ...chartConfig.options,
        plugins: {
            ...chartConfig.options?.plugins,
            legend: {
                ...chartConfig.options?.plugins?.legend,
                labels: {
                    ...chartConfig.options?.plugins?.legend?.labels,
                    color: '#ffffff',
                },
            },
            title: {
                ...chartConfig.options?.plugins?.title,
                color: '#ffffff',
            },
            tooltip: {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                titleColor: '#ffffff',
                bodyColor: '#ffffff',
                borderColor: 'rgba(255, 255, 255, 0.2)',
                borderWidth: 1,
                cornerRadius: 8,
                displayColors: true,
            },
        },
        scales: chartData.metadata.chartType !== 'pie' ? {
            x: {
                ticks: {
                    color: '#ffffff',
                },
                grid: {
                    color: 'rgba(255, 255, 255, 0.1)',
                },
            },
            y: {
                ticks: {
                    color: '#ffffff',
                },
                grid: {
                    color: 'rgba(255, 255, 255, 0.1)',
                },
            },
        } : undefined,
    };

    const renderChart = () => {
        // Use the chart configuration data from ChartRenderer
        const data: any = chartConfig.data;

        switch (chartData.metadata.chartType) {
            case 'bar':
                return <Bar ref={chartRef} data={data} options={chartOptions} />;
            case 'line':
                return <Line ref={chartRef} data={data} options={chartOptions} />;
            case 'pie':
                return <Pie ref={chartRef} data={data} options={chartOptions} />;
            case 'scatter':
                return <Scatter ref={chartRef} data={data} options={chartOptions} />;
            case 'histogram':
                return <Bar ref={chartRef} data={data} options={chartOptions} />;
            default:
                return <Bar ref={chartRef} data={data} options={chartOptions} />;
        }
    };

    const handleExport = (format: ExportFormat) => {
        onExport(format);
    };

    return (
        <div className="chart-display">
            <div className="chart-container">
                <div className="chart-wrapper">
                    {renderChart()}
                </div>

                <div className="chart-actions">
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
        </div>
    );
};

export default ChartDisplay;