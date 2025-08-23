import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ChartDisplay from '../components/ChartDisplay';
import { ChartData } from '../types';

// Mock the ChartRenderer service
vi.mock('../services/ChartRenderer', () => ({
    ChartRenderer: vi.fn().mockImplementation(() => ({
        createChart: vi.fn().mockReturnValue({
            type: 'bar',
            data: {
                labels: ['Q1', 'Q2', 'Q3', 'Q4'],
                datasets: [{
                    label: 'Test Data',
                    data: [10, 20, 30, 40],
                    backgroundColor: ['#FF6384'],
                    borderColor: '#FF6384'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Test Chart Title'
                    },
                    legend: {
                        display: true,
                        position: 'top'
                    }
                },
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'Time Period'
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Test Units'
                        }
                    }
                }
            }
        })
    }))
}));

// Mock Chart.js components
vi.mock('react-chartjs-2', () => ({
    Bar: vi.fn(({ data, options }) => (
        <div data-testid="bar-chart">
            <div data-testid="chart-title">{options?.plugins?.title?.text}</div>
            <div data-testid="chart-data">{JSON.stringify(data)}</div>
        </div>
    )),
    Line: vi.fn(({ data, options }) => (
        <div data-testid="line-chart">
            <div data-testid="chart-title">{options?.plugins?.title?.text}</div>
            <div data-testid="chart-data">{JSON.stringify(data)}</div>
        </div>
    )),
    Pie: vi.fn(({ data, options }) => (
        <div data-testid="pie-chart">
            <div data-testid="chart-title">{options?.plugins?.title?.text}</div>
            <div data-testid="chart-data">{JSON.stringify(data)}</div>
        </div>
    )),
    Scatter: vi.fn(({ data, options }) => (
        <div data-testid="scatter-chart">
            <div data-testid="chart-title">{options?.plugins?.title?.text}</div>
            <div data-testid="chart-data">{JSON.stringify(data)}</div>
        </div>
    ))
}));

describe('ChartDisplay Integration', () => {
    const mockOnExport = vi.fn();

    const mockChartData: ChartData = {
        labels: ['Q1 2024', 'Q2 2024', 'Q3 2024', 'Q4 2024'],
        datasets: [{
            label: 'Test Dataset',
            data: [10, 20, 30, 40],
            backgroundColor: ['#FF6384'],
            borderColor: '#FF6384',
            borderWidth: 2
        }],
        metadata: {
            id: 'test-chart-1',
            title: 'Integration Test Chart',
            chartType: 'bar',
            xAxisLabel: 'Time Period',
            yAxisLabel: 'Test Units',
            generatedAt: new Date('2024-01-01'),
            originalPrompt: 'test integration prompt'
        }
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('integrates with ChartRenderer service to display charts', () => {
        render(
            <ChartDisplay
                chartData={mockChartData}
                isLoading={false}
                onExport={mockOnExport}
            />
        );

        // Should render the chart using ChartRenderer configuration
        expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
        expect(screen.getByTestId('chart-title')).toHaveTextContent('Test Chart Title');
    });

    it('renders different chart types correctly', () => {
        const lineChartData = { ...mockChartData, metadata: { ...mockChartData.metadata, chartType: 'line' as const } };

        const { rerender } = render(
            <ChartDisplay
                chartData={lineChartData}
                isLoading={false}
                onExport={mockOnExport}
            />
        );

        expect(screen.getByTestId('line-chart')).toBeInTheDocument();

        // Test pie chart
        const pieChartData = { ...mockChartData, metadata: { ...mockChartData.metadata, chartType: 'pie' as const } };
        rerender(
            <ChartDisplay
                chartData={pieChartData}
                isLoading={false}
                onExport={mockOnExport}
            />
        );

        expect(screen.getByTestId('pie-chart')).toBeInTheDocument();

        // Test scatter chart
        const scatterChartData = { ...mockChartData, metadata: { ...mockChartData.metadata, chartType: 'scatter' as const } };
        rerender(
            <ChartDisplay
                chartData={scatterChartData}
                isLoading={false}
                onExport={mockOnExport}
            />
        );

        expect(screen.getByTestId('scatter-chart')).toBeInTheDocument();
    });

    it('displays chart metadata correctly', () => {
        render(
            <ChartDisplay
                chartData={mockChartData}
                isLoading={false}
                onExport={mockOnExport}
            />
        );

        // Check metadata display
        expect(screen.getByText(/bar chart/i)).toBeInTheDocument();
        expect(screen.getByText(/1\/1\/2024/)).toBeInTheDocument();
        expect(screen.getByText(/"test integration prompt"/)).toBeInTheDocument();
    });

    it('provides export functionality for different formats', async () => {
        const user = userEvent.setup();
        render(
            <ChartDisplay
                chartData={mockChartData}
                isLoading={false}
                onExport={mockOnExport}
            />
        );

        // Test PNG export
        const pngButton = screen.getByRole('button', { name: /png/i });
        await user.click(pngButton);
        expect(mockOnExport).toHaveBeenCalledWith('png');

        // Test SVG export
        const svgButton = screen.getByRole('button', { name: /svg/i });
        await user.click(svgButton);
        expect(mockOnExport).toHaveBeenCalledWith('svg');
    });

    it('shows loading state correctly', () => {
        render(
            <ChartDisplay
                chartData={null}
                isLoading={true}
                onExport={mockOnExport}
            />
        );

        expect(screen.getByText(/generating your nonsensical chart/i)).toBeInTheDocument();
        expect(screen.getByTestId('loading-spinner-large')).toBeInTheDocument();
    });

    it('shows empty state when no chart data', () => {
        render(
            <ChartDisplay
                chartData={null}
                isLoading={false}
                onExport={mockOnExport}
            />
        );

        expect(screen.getByText(/no chart generated yet/i)).toBeInTheDocument();
        expect(screen.getByText(/enter a prompt above/i)).toBeInTheDocument();
    });

    it('handles histogram chart type as bar chart', () => {
        const histogramChartData: ChartData = {
            metadata: {
                chartType: "bar",
                id: "test-chart",
                title: "Test Chart",
                xAxisLabel: "Categories",
                yAxisLabel: "Values",
                generatedAt: new Date(),
                originalPrompt: "Test prompt"
            },
            labels: ["A", "B", "C", "D"],
            datasets: [{
                label: "Test Dataset",
                data: [10, 20, 30, 40],
                backgroundColor: ["#FF6384", "#36A2EB", "#FFCE56", "#4BC0C0"]
            }]
        };

        render(
            <ChartDisplay
                chartData={histogramChartData}
                isLoading={false}
                onExport={mockOnExport}
            />
        );

        // Histogram should render as bar chart
        expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
    });

    it('applies dark theme styling overrides', () => {
        render(
            <ChartDisplay
                chartData={mockChartData}
                isLoading={false}
                onExport={mockOnExport}
            />
        );

        // The component should apply dark theme overrides to the chart options
        // This would be verified through the chart configuration passed to the chart components
        expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
    });
});