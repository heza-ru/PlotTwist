import React, { useState, useMemo, useCallback, useRef } from 'react';
import InputForm, { InputFormRef } from './components/InputForm';
import ChartDisplay from './components/ChartDisplay';
import { ToastProvider, useToastHelpers } from './components/ToastManager.tsx';
import { ChartData, ChartType, ExportFormat } from './types';
import { PromptProcessor } from './services/PromptProcessor';
import { PerspectiveDataGenerator } from './services/PerspectiveDataGenerator';
import { ChartExporter } from './services/ChartExporter';
import { ChartRenderer } from './services/ChartRenderer';
import WordLibrary from './services/WordLibrary';
import { useKeyboardShortcuts, createCommonShortcuts } from './hooks/useKeyboardShortcuts';
import './App.css';

// Optimized SuggestionCard component
const SuggestionCard = React.memo(({ icon, text, onClick }: {
    icon: string;
    text: string;
    onClick: (text: string) => void;
}) => {
    const handleClick = useCallback(() => onClick(text), [onClick, text]);
    
    return (
        <div className="suggestion-card" onClick={handleClick}>
            <div className="card-icon">{icon}</div>
            <span>{text}</span>
        </div>
    );
});

// Initialize enhanced services with memoization
const useServices = () => {
    return useMemo(() => ({
        promptProcessor: new PromptProcessor(),
        dataFabricator: new PerspectiveDataGenerator(),
        chartExporter: new ChartExporter(),
        chartRenderer: new ChartRenderer(),
        wordLibrary: WordLibrary.getInstance()
    }), []);
};

const AppContent = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [hasChart, setHasChart] = useState(false);
    const [error, setError] = useState<string>();
    const [chartData, setChartData] = useState<ChartData | null>(null);
    const [prompt, setPrompt] = useState('');
    const [currentChartType, setCurrentChartType] = useState<ChartType | null>(null);
    const [isAutoMode, setIsAutoMode] = useState(true);
    const promptInputRef = useRef<InputFormRef>(null);
    
    const services = useServices();
    const { showSuccess, showError } = useToastHelpers();

    // Keyboard shortcut handlers
    const handleFocusInput = useCallback(() => {
        promptInputRef.current?.focus();
    }, []);

    const handleClearInput = useCallback(() => {
        promptInputRef.current?.clear();
    }, []);

    const handleKeyboardGenerate = useCallback(() => {
        if (prompt.trim() && !isLoading) {
            handleGenerate(prompt);
        }
    }, [prompt, isLoading]);

    const handleKeyboardRegenerate = useCallback(() => {
        if (chartData && !isLoading) {
            handleRegenerate();
        }
    }, [chartData, isLoading]);

    const handleKeyboardExportPng = useCallback(() => {
        if (chartData && !isLoading) {
            handleExport('png');
        }
    }, [chartData, isLoading]);

    const handleKeyboardExportSvg = useCallback(() => {
        if (chartData && !isLoading) {
            handleExport('svg');
        }
    }, [chartData, isLoading]);

    // Set up keyboard shortcuts
    const shortcuts = useMemo(() => createCommonShortcuts({
        onGenerate: handleKeyboardGenerate,
        onRegenerate: handleKeyboardRegenerate,
        onExportPng: handleKeyboardExportPng,
        onExportSvg: handleKeyboardExportSvg,
        onFocusInput: handleFocusInput,
        onClearInput: handleClearInput,
    }), [
        handleKeyboardGenerate,
        handleKeyboardRegenerate, 
        handleKeyboardExportPng,
        handleKeyboardExportSvg,
        handleFocusInput,
        handleClearInput
    ]);

    useKeyboardShortcuts(shortcuts);

    const handleGenerate = useCallback(async (prompt: string, chartType?: string, autoMode?: boolean) => {
        setIsLoading(true);
        setError(undefined);

        try {
            console.log('=== CHART GENERATION DEBUG ===');
            console.log('Input prompt:', prompt);
            console.log('Selected chartType:', chartType);
            console.log('Auto mode:', autoMode);

            let finalChartType: ChartType;
            let chartData: ChartData;

            // Extract keywords from prompt
            const keywords = services.promptProcessor.extractKeywords(prompt);
            console.log('Extracted keywords:', keywords);

            // Determine chart type
            if (!autoMode && chartType) {
                finalChartType = chartType as ChartType;
                console.log('Using manually selected chart type:', finalChartType);
            } else {
                finalChartType = services.promptProcessor.inferChartType(keywords);
                console.log('Using inferred chart type:', finalChartType);
            }

            // Generate chart data using ChartRenderer for better Chart.js compatibility
            const chartResult = services.chartRenderer.generateComprehensiveChartData(
                prompt,
                finalChartType,
                finalChartType === 'pie' ? 6 : 8
            );
            
            // Convert to ChartData format
            chartData = {
                labels: (chartResult.config.data.labels || []) as string[],
                datasets: chartResult.config.data.datasets.map((dataset: any) => ({
                    label: dataset.label || 'Dataset',
                    data: dataset.data || [],
                    backgroundColor: Array.isArray(dataset.backgroundColor) ? dataset.backgroundColor : [dataset.backgroundColor || '#FF6384'],
                    borderColor: dataset.borderColor || '#FF6384',
                    borderWidth: dataset.borderWidth || 2
                })),
                metadata: {
                    id: crypto.randomUUID(),
                    title: chartResult.config.options?.plugins?.title?.text || 'Generated Chart',
                    chartType: finalChartType,
                    xAxisLabel: 'Categories',
                    yAxisLabel: 'Values',
                    generatedAt: new Date(),
                    originalPrompt: prompt
                }
            };
            
            // Store current state for regeneration
            setCurrentChartType(finalChartType);
            setIsAutoMode(autoMode ?? true);

            setChartData(chartData);
            setHasChart(true);
            
            showSuccess('Chart generated successfully! 🎉', {
                duration: 3000,
                icon: '📊'
            });
            
        } catch (err) {
            console.error('Enhanced chart generation error:', err);
            const errorMessage = err instanceof Error ? err.message : 'Failed to generate chart. Please try again.';
            setError(errorMessage);
            showError('Failed to generate chart. Please try a different prompt.', {
                duration: 5000
            });
        } finally {
            setIsLoading(false);
        }
    }, [services, showSuccess, showError]);

    const handleRegenerate = useCallback(async (newChartType?: string, autoMode?: boolean) => {
        console.log('🔄 handleRegenerate called!');
        console.log('chartData exists:', !!chartData);
        console.log('newChartType:', newChartType);
        console.log('autoMode:', autoMode);
        console.log('currentChartType:', currentChartType);
        
        if (!chartData) {
            console.log('❌ No chartData available for regeneration');
            return;
        }

        setIsLoading(true);
        setError(undefined);

        try {
            console.log('🔄 Starting regeneration process...');
            console.log('Original prompt:', chartData.metadata.originalPrompt);

            // Re-extract keywords from the original prompt
            const keywords = services.promptProcessor.extractKeywords(chartData.metadata.originalPrompt);
            console.log('Re-extracted keywords:', keywords);

            // Determine chart type for regeneration
            let chartType: ChartType;
            if (!autoMode && newChartType) {
                // Use the newly selected chart type
                chartType = newChartType as ChartType;
                console.log('Using newly selected chart type:', chartType);
                setCurrentChartType(chartType);
            } else if (autoMode) {
                // Re-infer chart type from prompt
                chartType = services.promptProcessor.inferChartType(keywords);
                console.log('Re-inferring chart type:', chartType);
                setCurrentChartType(chartType);
            } else {
                // Use the current chart type
                chartType = currentChartType || chartData.metadata.chartType;
                console.log('Using current chart type:', chartType);
            }
            
            // Update auto mode state
            setIsAutoMode(autoMode ?? isAutoMode);

            // Generate new data with force regeneration to bypass cache
            console.log('🔄 Calling generatePerspectiveData with medium complexity');
            const newChartData = services.dataFabricator.generatePerspectiveData(
                chartData.metadata.originalPrompt,
                chartType,
                chartType === 'pie' ? 6 : 8,
                'medium'
            );

            console.log('✅ New chart data generated:', {
                type: newChartData.metadata.chartType,
                dataPoints: newChartData.datasets[0]?.data?.length,
                firstValues: newChartData.datasets[0]?.data?.slice(0, 3)
            });

            // Preserve original prompt
            const finalChartData = {
                ...newChartData,
                metadata: {
                    ...newChartData.metadata,
                    originalPrompt: chartData.metadata.originalPrompt
                }
            };

            console.log('🔄 Setting new chart data...');
            setChartData(finalChartData);
            showSuccess('Chart regenerated with new data! ✨', {
                duration: 3000,
                icon: '🔄'
            });
            console.log('✅ Regeneration completed successfully!');
        } catch (err) {
            console.error('❌ Chart regeneration error:', err);
            const errorMessage = err instanceof Error ? err.message : 'Failed to regenerate chart. Please try again.';
            setError(errorMessage);
            showError('Failed to regenerate chart. Please try again.', {
                duration: 4000
            });
        } finally {
            setIsLoading(false);
            console.log('🔄 Regeneration process finished (loading set to false)');
        }
    }, [chartData, services, showSuccess, showError, currentChartType, isAutoMode]);

    const handleChartUpdate = useCallback((updatedChartData: ChartData) => {
        console.log('Chart updated via advanced options:', updatedChartData);
        setChartData(updatedChartData);
        showSuccess('Chart updated successfully! ✨', {
            duration: 3000,
            icon: '🎨'
        });
    }, [showSuccess]);

    const handleSuggestionClick = useCallback((samplePrompt: string) => {
        setPrompt(samplePrompt);
        // Focus on the prompt input after a short delay to ensure it's rendered
        setTimeout(() => {
            promptInputRef.current?.focus();
        }, 100);
    }, []);

    const handleExport = useCallback(async (format: ExportFormat) => {
        if (!chartData) {
            setError('No chart available to export');
            return;
        }

        try {
            console.log('Exporting chart as:', format);

            // Find the chart element in the DOM
            const chartElement = document.querySelector('.chart-wrapper') as HTMLElement;
            if (!chartElement) {
                throw new Error('Chart element not found');
            }

            // Prepare the chart element for export
            services.chartExporter.prepareChartForExport(chartElement);

            // Get optimal dimensions for the chart type
            const dimensions = services.chartExporter.getOptimalDimensions(chartData.metadata.chartType);

            // Export the chart
            const result = await services.chartExporter.exportChart(
                chartElement,
                format,
                chartData,
                {
                    width: dimensions.width,
                    height: dimensions.height,
                    backgroundColor: '#ffffff',
                    quality: 1.0
                }
            );

            if (result.success) {
                console.log(`Chart exported successfully as ${result.filename}`);
                showSuccess(`Chart exported as ${format.toUpperCase()}! 📁`, {
                    duration: 4000,
                    icon: format === 'png' ? '🖼️' : '📐'
                });
            } else {
                throw new Error(result.error || 'Export failed');
            }
        } catch (err) {
            console.error('Export failed:', err);
            const errorMessage = err instanceof Error ? err.message : 'Export failed. Please try again.';
            setError(errorMessage);
            showError(`Failed to export as ${format.toUpperCase()}. Please try again.`, {
                duration: 5000
            });
        }
    }, [chartData, services]);

    return (
        <div className="App">
            <main className="main-content">
                <div className="content-container">
                    <div className="welcome-section">
                        <div className="app-icon">✨</div>
                        <p className="welcome-text">Welcome to</p>
                        <h1 className="main-title">PlotTwist</h1>
                        <p className="subtitle">
                            Transform any idea into a visually stunning, 
                            professionally absurd data visualization
                        </p>

                        <div className="suggestion-cards">
                            <SuggestionCard 
                                icon="🍎" 
                                text="Generate a chart showing the distribution of different types of fruits."
                                onClick={handleSuggestionClick}
                            />
                            <SuggestionCard 
                                icon="📚" 
                                text="Create a bar chart depicting the number of books sold by genre."
                                onClick={handleSuggestionClick}
                            />
                            <SuggestionCard 
                                icon="📈" 
                                text="Export a professional-looking line chart of stock prices."
                                onClick={handleSuggestionClick}
                            />
                        </div>
                    </div>

                    <InputForm
                        ref={promptInputRef}
                        onGenerate={handleGenerate}
                        onRegenerate={handleRegenerate}
                        isLoading={isLoading}
                        hasChart={hasChart}
                        error={error}
                        prompt={prompt}
                        setPrompt={setPrompt}
                    />

                    {(chartData || isLoading) && (
                        <ChartDisplay
                            chartData={chartData}
                            isLoading={isLoading}
                            onExport={handleExport}
                            onChartUpdate={handleChartUpdate}
                        />
                    )}
                </div>
            </main>
        </div>
    );
};

function App() {
    return (
        <ToastProvider>
            <AppContent />
        </ToastProvider>
    );
}

export default App;