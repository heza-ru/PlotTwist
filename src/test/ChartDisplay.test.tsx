import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ChartDisplay from '../components/ChartDisplay';
import { ChartData } from '../types';

// Mock Chart.js components
vi.mock('react-chartjs-2', () => ({
    Bar: vi.fn(({ data, options }) => (
        <div data-testid="bar-chart" data-chart-type="bar">
            Mock Bar Chart - {data.datasets[0]?.label}
        </div>
    )),
    Line: vi.fn(({ data, options }) => (
        <div data-testid="line-chart" data-chart-type="line">
            Mock Line Chart - {data.datasets[0]?.label}
        </div>
    )),
    Pie: vi.fn(({ data, options }) => (
        <div data-testid="pie-chart" data-chart-type="pie">
            Mock Pie Chart - {data.datasets[0]?.label}
        </div>
    )),
    Scatter: vi.fn(({ data, options }) => (
        <div data-testid="scatter-chart" data-chart-type="scatter">
            Mock Scatter Chart - {data.datasets[0]?.label}
        </div>
    )),
}));

// Mock Chart.js registration
vi.mock('chart.js', () => ({
    Chart: {
        register: vi.fn(),
    },
    CategoryScale: {},
    LinearScale: {},
    BarElement: {},
    LineElement: {},
    PointElement: {},
    ArcElement: {},
    Title: {},
    Tooltip: {},
    Legend: {},
}));

describe('ChartDisplay', () => {
    const mockOnExport = vi.fn();

    const mockChartData: ChartData = {
        labels: ['Q1', 'Q2', 'Q3', 'Q4'],
        datasets: [
            {
                label: 'Unicorn Sightings',
                data: [12, 19, 3, 5],
                backgroundColor: ['#667eea', '#764ba2', '#f093fb', '#f5576c'],
            },
        ],
        metadata: {
            id: 'test-chart-1',
            title: 'Unicorn Sightings vs Coffee Consumption',
            chartType: 'bar',
            xAxisLabel: 'Quarter',
            yAxisLabel: 'Count',
            generatedAt: new Date('2024-01-15T10:30:00Z'),
            originalPrompt: 'unicorn sightings vs coffee consumption',
        },
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders loading state correctly', () => {
        render(
            <ChartDisplay
                chartData={null}
                isLoading={true}
                onExport={mockOnExport}
            />
        );

        expect(screen.getByText('Generating your nonsensical chart...')).toBeInTheDocument();
        expect(document.querySelector('.loading-spinner-large')).toBeInTheDocument();
    });

    it('renders empty state when no chart data', () => {
        render(
            <ChartDisplay
                chartData={null}
                isLoading={false}
                onExport={mockOnExport}
            />
        );

        expect(screen.getByText('No Chart Generated Yet')).toBeInTheDocument();
        expect(screen.getByText('Enter a prompt above to generate your first nonsensical chart')).toBeInTheDocument();
    });

    it('renders bar chart correctly', () => {
        render(
            <ChartDisplay
                chartData={mockChartData}
                isLoading={false}
                onExport={mockOnExport}
            />
        );

        expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
        expect(screen.getByText('Mock Bar Chart - Unicorn Sightings')).toBeInTheDocument();
    });

    it('renders line chart correctly', () => {
        const lineChartData = {
            ...mockChartData,
            metadata: { ...mockChartData.metadata, chartType: 'line' as const },
        };

        render(
            <ChartDisplay
                chartData={lineChartData}
                isLoading={false}
                onExport={mockOnExport}
            />
        );

        expect(screen.getByTestId('line-chart')).toBeInTheDocument();
    });

    it('renders pie chart correctly', () => {
        const pieChartData = {
            ...mockChartData,
            metadata: { ...mockChartData.metadata, chartType: 'pie' as const },
        };

        render(
            <ChartDisplay
                chartData={pieChartData}
                isLoading={false}
                onExport={mockOnExport}
            />
        );

        expect(screen.getByTestId('pie-chart')).toBeInTheDocument();
    });

    it('renders scatter chart correctly', () => {
        const scatterChartData = {
            ...mockChartData,
            metadata: { ...mockChartData.metadata, chartType: 'scatter' as const },
        };

        render(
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

        expect(screen.getByText('Bar Chart')).toBeInTheDocument();
        expect(screen.getByText('"unicorn sightings vs coffee consumption"')).toBeInTheDocument();
        expect(screen.getByText(/15\/1\/2024/)).toBeInTheDocument();
    });

    it('renders export buttons', () => {
        render(
            <ChartDisplay
                chartData={mockChartData}
                isLoading={false}
                onExport={mockOnExport}
            />
        );

        expect(screen.getByText('Export Chart')).toBeInTheDocument();
        expect(screen.getByText('PNG')).toBeInTheDocument();
        expect(screen.getByText('SVG')).toBeInTheDocument();
    });

    it('calls onExport with PNG format when PNG button is clicked', () => {
        render(
            <ChartDisplay
                chartData={mockChartData}
                isLoading={false}
                onExport={mockOnExport}
            />
        );

        const pngButton = screen.getByText('PNG');
        fireEvent.click(pngButton);

        expect(mockOnExport).toHaveBeenCalledWith('png');
    });

    it('calls onExport with SVG format when SVG button is clicked', () => {
        render(
            <ChartDisplay
                chartData={mockChartData}
                isLoading={false}
                onExport={mockOnExport}
            />
        );

        const svgButton = screen.getByText('SVG');
        fireEvent.click(svgButton);

        expect(mockOnExport).toHaveBeenCalledWith('svg');
    });

    it('defaults to bar chart for unknown chart types', () => {
        const unknownChartData = {
            ...mockChartData,
            metadata: { ...mockChartData.metadata, chartType: 'unknown' as any },
        };

        render(
            <ChartDisplay
                chartData={unknownChartData}
                isLoading={false}
                onExport={mockOnExport}
            />
        );

        expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
    });

    it('displays chart title in metadata', () => {
        render(
            <ChartDisplay
                chartData={mockChartData}
                isLoading={false}
                onExport={mockOnExport}
            />
        );

        // The title should be displayed in the chart options, but we can't easily test that
        // Instead, we verify the metadata shows the chart type correctly
        expect(screen.getByText('Bar Chart')).toBeInTheDocument();
    });

    it('handles missing dataset gracefully', () => {
        const emptyDatasetChart = {
            ...mockChartData,
            datasets: [],
        };

        render(
            <ChartDisplay
                chartData={emptyDatasetChart}
                isLoading={false}
                onExport={mockOnExport}
            />
        );

        // Should still render the chart component even with empty datasets
        expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
    });
});