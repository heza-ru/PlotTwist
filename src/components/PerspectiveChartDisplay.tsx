import React, { useRef, useMemo, useCallback, useState, useEffect } from 'react';
import { ChartData, ExportFormat } from '../types';
import { ThemingSystem } from '../services/ThemingSystem';
import AdvancedOptions from './AdvancedOptions';
import './PerspectiveChartDisplay.css';

// Import Perspective modules
import perspective from '@finos/perspective';
import '@finos/perspective-viewer';
import '@finos/perspective-viewer-d3fc';

// Extend Window interface for Perspective
declare global {
  interface Window {
    perspective: typeof perspective;
  }
}

interface PerspectiveChartDisplayProps {
    chartData: ChartData | null;
    isLoading: boolean;
    onExport: (format: ExportFormat) => void;
    onChartUpdate?: (chartData: ChartData) => void;
}

// Initialize theming system as singleton
const themingSystem = new ThemingSystem();

const PerspectiveChartDisplay: React.FC<PerspectiveChartDisplayProps> = React.memo(({
    chartData,
    isLoading,
    onExport,
    onChartUpdate,
}) => {
    const chartContainerRef = useRef<HTMLDivElement>(null);
    const perspectiveViewerRef = useRef<any>(null);
    const [currentTheme, setCurrentTheme] = useState<string>('default');
    const [showAdvancedOptions, setShowAdvancedOptions] = useState<boolean>(false);
    const [chartType, setChartType] = useState<string>('y_line');

    // Convert ChartData to Perspective table format
    const perspectiveData = useMemo(() => {
        if (!chartData) return null;

        const data = [];
        const { labels, datasets } = chartData;
        
        // Convert Chart.js format to Perspective format
        for (let i = 0; i < labels.length; i++) {
            const row: any = {
                index: i,
                label: labels[i],
            };
            
            // Add dataset values
            datasets.forEach((dataset, datasetIndex) => {
                const value = dataset.data[i];
                if (typeof value === 'number') {
                    row[`dataset_${datasetIndex}`] = value;
                    row[`label_${datasetIndex}`] = dataset.label;
                }
            });
            
            data.push(row);
        }
        
        return data;
    }, [chartData]);

    // Initialize Perspective viewer
    const initializePerspectiveViewer = useCallback(async () => {
        if (!chartContainerRef.current || !perspectiveData) return;

        try {
            // Clear existing content
            chartContainerRef.current.innerHTML = '';

            // Create perspective viewer element
            const viewer = document.createElement('perspective-viewer');
            viewer.setAttribute('style', 'width: 100%; height: 600px;');
            
            // Set viewer attributes based on chart type
            viewer.setAttribute('view', chartType);
            viewer.setAttribute('theme', currentTheme === 'dark' ? 'Pro Dark' : 'Pro Light');
            
            // Add to container
            chartContainerRef.current.appendChild(viewer);
            perspectiveViewerRef.current = viewer;

            // Create and load data
            const table = await (perspective as any).table(perspectiveData);
            await viewer.load(table);

            // Configure columns and aggregates
            const columns = ['label'];
            const aggregates: any = {};
            
            // Add dataset columns
            perspectiveData[0] && Object.keys(perspectiveData[0]).forEach(key => {
                if (key.startsWith('dataset_')) {
                    columns.push(key);
                    aggregates[key] = 'sum';
                }
            });

            viewer.setAttribute('columns', JSON.stringify(columns));
            viewer.setAttribute('aggregates', JSON.stringify(aggregates));

            // Set additional attributes for better visualization
            viewer.setAttribute('row-pivots', JSON.stringify(['label']));
            viewer.setAttribute('column-pivots', JSON.stringify([]));
            
            // Enable plugins
            viewer.setAttribute('plugin', chartType);
            
            // Set title
            if (chartData?.metadata.originalPrompt) {
                viewer.setAttribute('title', chartData.metadata.originalPrompt);
            }

        } catch (error) {
            console.error('Failed to initialize Perspective viewer:', error);
        }
    }, [perspectiveData, chartType, currentTheme, chartData]);

    // Effect to initialize viewer when data changes
    useEffect(() => {
        if (perspectiveData && chartContainerRef.current) {
            initializePerspectiveViewer();
        }
    }, [perspectiveData, chartType, currentTheme, initializePerspectiveViewer]);

    // Handle chart type change
    const handleChartTypeChange = useCallback((newChartType: string) => {
        setChartType(newChartType);
    }, []);

    // Get optimal chart type based on data
    const getOptimalChartType = useCallback((data: ChartData) => {
        const { metadata: { chartType: originalType } } = data;
        
        // Map Chart.js types to Perspective types
        const typeMapping: Record<string, string> = {
            'bar': 'y_bar',
            'line': 'y_line',
            'area': 'y_area',
            'scatter': 'scatter',
            'pie': 'y_bar', // Use bar for pie-like data
            'radar': 'y_bar',
            'bubble': 'scatter',
            'heatmap': 'heatmap',
            'stacked-bar': 'y_bar',
            'themeriver': 'y_area',
            'funnel': 'y_bar',
            'gantt': 'y_bar',
            'candlestick': 'y_line',
            'flow': 'y_bar',
            'treemap': 'treemap',
            'sunburst': 'sunburst',
            'sankey': 'y_bar',
            'wordcloud': 'scatter'
        };

        return typeMapping[originalType] || 'y_line';
    }, []);

    // Effect to set optimal chart type when data changes
    useEffect(() => {
        if (chartData) {
            const optimalType = getOptimalChartType(chartData);
            setChartType(optimalType);
        }
    }, [chartData, getOptimalChartType]);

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

    // Chart type options for Perspective
    const chartTypeOptions = [
        { value: 'y_line', label: 'Line Chart', icon: '📈' },
        { value: 'y_bar', label: 'Bar Chart', icon: '📊' },
        { value: 'y_area', label: 'Area Chart', icon: '🌊' },
        { value: 'scatter', label: 'Scatter Plot', icon: '🔍' },
        { value: 'heatmap', label: 'Heatmap', icon: '🔥' },
        { value: 'treemap', label: 'Treemap', icon: '🌳' },
        { value: 'sunburst', label: 'Sunburst', icon: '☀️' },
        { value: 'x_bar', label: 'Horizontal Bar', icon: '↔️' },
        { value: 'x_line', label: 'Horizontal Line', icon: '↔️📈' },
        { value: 'x_area', label: 'Horizontal Area', icon: '↔️🌊' }
    ];

    // Memoized loading component
    const loadingComponent = useMemo(() => (
        <div className="chart-display loading">
            <div className="loading-container">
                <div className="loading-spinner-large"></div>
                <p className="loading-text">Generating your detailed interactive chart...</p>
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
                    Enter a prompt above to generate your first detailed interactive chart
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
                <div className="chart-controls">
                    <div className="chart-type-selector">
                        <label htmlFor="chart-type">Chart Type:</label>
                        <select
                            id="chart-type"
                            value={chartType}
                            onChange={(e) => handleChartTypeChange(e.target.value)}
                            className="chart-type-select"
                        >
                            {chartTypeOptions.map(option => (
                                <option key={option.value} value={option.value}>
                                    {option.icon} {option.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    
                    <div className="perspective-info">
                        <span className="info-icon">ℹ️</span>
                        <span className="info-text">Powered by FINOS Perspective - Interactive Analytics</span>
                    </div>
                </div>

                <div className="chart-wrapper">
                    <div 
                        ref={chartContainerRef} 
                        className="perspective-chart-container"
                        style={{ 
                            width: '100%', 
                            height: '600px',
                            border: '1px solid rgba(255, 255, 255, 0.2)',
                            borderRadius: '8px',
                            overflow: 'hidden'
                        }}
                    />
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
                            <span className="metadata-label">Data Points:</span>
                            <span className="metadata-value">
                                {chartData.labels.length}
                            </span>
                        </div>
                        <div className="metadata-item">
                            <span className="metadata-label">Datasets:</span>
                            <span className="metadata-value">
                                {chartData.datasets.length}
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

PerspectiveChartDisplay.displayName = 'PerspectiveChartDisplay';

export default PerspectiveChartDisplay;
