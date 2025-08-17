import { useState } from 'react';
import InputForm from './components/InputForm';
import ChartDisplay from './components/ChartDisplay';
import { ChartData, ChartType, ExportFormat } from './types';
import { PromptProcessor } from './services/PromptProcessor';
import { DataFabricator } from './services/DataFabricator';
import { ChartExporter } from './services/ChartExporter';
import './App.css';

// Initialize services
const promptProcessor = new PromptProcessor();
const dataFabricator = new DataFabricator();
const chartExporter = new ChartExporter();

function App() {
    const [isLoading, setIsLoading] = useState(false);
    const [hasChart, setHasChart] = useState(false);
    const [error, setError] = useState<string>();
    const [chartData, setChartData] = useState<ChartData | null>(null);

    const handleGenerate = async (prompt: string, chartType?: string) => {
        setIsLoading(true);
        setError(undefined);

        try {
            console.log('Generating chart for:', prompt, 'Type:', chartType);

            // Extract keywords from the prompt
            const keywords = promptProcessor.extractKeywords(prompt);
            console.log('Extracted keywords:', keywords);

            // Determine chart type (use override if provided)
            const inferredChartType = chartType as ChartType || promptProcessor.inferChartType(keywords);
            console.log('Chart type:', inferredChartType);

            // Generate nonsensical data based on keywords and chart type
            const allKeywords = [
                ...keywords.entities,
                ...keywords.metrics,
                ...keywords.timeReferences,
                ...keywords.relationships
            ];

            const chartData = dataFabricator.generateRandomData(
                allKeywords,
                inferredChartType,
                inferredChartType === 'pie' ? 6 : 8
            );

            // Update chart metadata with original prompt
            chartData.metadata.originalPrompt = prompt;

            setChartData(chartData);
            setHasChart(true);
        } catch (err) {
            console.error('Chart generation error:', err);
            const errorMessage = err instanceof Error ? err.message : 'Failed to generate chart. Please try again.';
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const handleRegenerate = async () => {
        if (!chartData) return;

        setIsLoading(true);
        setError(undefined);

        try {
            console.log('Regenerating chart');

            // Re-extract keywords from the original prompt
            const keywords = promptProcessor.extractKeywords(chartData.metadata.originalPrompt);

            // Use the same chart type as before
            const chartType = chartData.metadata.chartType;

            // Generate new nonsensical data with different random values
            const allKeywords = [
                ...keywords.entities,
                ...keywords.metrics,
                ...keywords.timeReferences,
                ...keywords.relationships
            ];

            const newChartData = dataFabricator.generateRandomData(
                allKeywords,
                chartType,
                chartType === 'pie' ? 6 : 8
            );

            // Preserve original prompt
            newChartData.metadata.originalPrompt = chartData.metadata.originalPrompt;

            setChartData(newChartData);
        } catch (err) {
            console.error('Chart regeneration error:', err);
            const errorMessage = err instanceof Error ? err.message : 'Failed to regenerate chart. Please try again.';
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const handleExport = async (format: ExportFormat) => {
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
            chartExporter.prepareChartForExport(chartElement);

            // Get optimal dimensions for the chart type
            const dimensions = chartExporter.getOptimalDimensions(chartData.metadata.chartType);

            // Export the chart
            const result = await chartExporter.exportChart(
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
                // Show success feedback (could be replaced with a toast notification)
                setTimeout(() => {
                    alert(`Chart exported successfully as ${result.filename}!`);
                }, 100);
            } else {
                throw new Error(result.error || 'Export failed');
            }
        } catch (err) {
            console.error('Export failed:', err);
            const errorMessage = err instanceof Error ? err.message : 'Export failed. Please try again.';
            setError(errorMessage);
        }
    };

    return (
        <div className="App">
            <main className="main-content">
                <div className="content-container">
                    <div className="welcome-section">
                        <div className="app-icon">✨</div>
                        <p className="welcome-text">Welcome to PlotTwist</p>
                        <h1 className="main-title">How can I help?</h1>

                        <div className="suggestion-cards">
                            <div className="suggestion-card" onClick={() => document.querySelector('.prompt-input')?.focus()}>
                                <div className="card-icon">📊</div>
                                <span>Generate charts from any prompt</span>
                            </div>
                            <div className="suggestion-card" onClick={() => document.querySelector('.prompt-input')?.focus()}>
                                <div className="card-icon">🎲</div>
                                <span>Create nonsensical data visualizations</span>
                            </div>
                            <div className="suggestion-card" onClick={() => document.querySelector('.prompt-input')?.focus()}>
                                <div className="card-icon">🎨</div>
                                <span>Export professional-looking charts</span>
                            </div>
                        </div>
                    </div>

                    <InputForm
                        onGenerate={handleGenerate}
                        onRegenerate={handleRegenerate}
                        isLoading={isLoading}
                        hasChart={hasChart}
                        error={error}
                    />

                    {(chartData || isLoading) && (
                        <ChartDisplay
                            chartData={chartData}
                            isLoading={isLoading}
                            onExport={handleExport}
                        />
                    )}
                </div>
            </main>
        </div>
    );
}

export default App;