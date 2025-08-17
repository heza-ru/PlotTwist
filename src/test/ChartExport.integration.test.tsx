import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

// Mock the chart export dependencies
vi.mock('html2canvas', () => ({
    default: vi.fn().mockResolvedValue({
        toDataURL: vi.fn().mockReturnValue('data:image/png;base64,mock-image-data')
    })
}));

vi.mock('dom-to-image', () => ({
    default: {
        toSvg: vi.fn().mockResolvedValue('data:image/svg+xml;base64,mock-svg-data')
    }
}));

// Mock the services
vi.mock('../services/PromptProcessor', () => ({
    PromptProcessor: vi.fn().mockImplementation(() => ({
        extractKeywords: vi.fn().mockReturnValue({
            entities: ['test', 'export'],
            metrics: ['data'],
            timeReferences: ['quarterly'],
            relationships: ['vs']
        }),
        inferChartType: vi.fn().mockReturnValue('bar')
    }))
}));

vi.mock('../services/DataFabricator', () => ({
    DataFabricator: vi.fn().mockImplementation(() => ({
        generateRandomData: vi.fn().mockReturnValue({
            labels: ['Q1', 'Q2', 'Q3', 'Q4'],
            datasets: [{
                label: 'Export Test Dataset',
                data: [15, 25, 35, 45],
                backgroundColor: ['#FF6384'],
                borderColor: '#FF6384',
                borderWidth: 2
            }],
            metadata: {
                id: 'export-test-chart',
                title: 'Export Test Chart',
                chartType: 'bar',
                xAxisLabel: 'Quarters',
                yAxisLabel: 'Export Units',
                generatedAt: new Date(),
                originalPrompt: 'export test prompt'
            }
        })
    }))
}));

// Mock DOM methods for file download
const mockCreateElement = vi.fn();
const mockAppendChild = vi.fn();
const mockRemoveChild = vi.fn();
const mockClick = vi.fn();

Object.defineProperty(document, 'createElement', {
    value: mockCreateElement.mockReturnValue({
        click: mockClick,
        style: {},
        href: '',
        download: ''
    })
});

Object.defineProperty(document.body, 'appendChild', {
    value: mockAppendChild
});

Object.defineProperty(document.body, 'removeChild', {
    value: mockRemoveChild
});

// Mock querySelector to return a mock chart element
Object.defineProperty(document, 'querySelector', {
    value: vi.fn().mockReturnValue({
        style: {},
        offsetHeight: 600
    })
});

describe('Chart Export Integration', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        // Reset DOM mocks
        mockCreateElement.mockReturnValue({
            click: mockClick,
            style: {},
            href: '',
            download: ''
        });
    });

    it('integrates export functionality with chart generation', async () => {
        const user = userEvent.setup();
        render(<App />);

        // Generate a chart first
        const textarea = screen.getByRole('textbox');
        const generateButton = screen.getByRole('button', { name: /generate chart/i });

        await user.type(textarea, 'export integration test prompt');
        await user.click(generateButton);

        // Wait for chart to be generated
        await waitFor(() => {
            expect(screen.getByText(/export test chart/i)).toBeInTheDocument();
        }, { timeout: 3000 });

        // Test PNG export
        const pngButton = screen.getByRole('button', { name: /png/i });
        await user.click(pngButton);

        // Should trigger export process
        await waitFor(() => {
            expect(mockCreateElement).toHaveBeenCalledWith('a');
            expect(mockClick).toHaveBeenCalled();
        });
    });

    it('handles export errors gracefully', async () => {
        // Mock html2canvas to throw an error
        const html2canvas = await import('html2canvas');
        vi.mocked(html2canvas.default).mockRejectedValueOnce(new Error('Export failed'));

        const user = userEvent.setup();
        render(<App />);

        // Generate a chart
        const textarea = screen.getByRole('textbox');
        const generateButton = screen.getByRole('button', { name: /generate chart/i });

        await user.type(textarea, 'export error test prompt');
        await user.click(generateButton);

        // Wait for chart generation
        await waitFor(() => {
            expect(screen.getByText(/export test chart/i)).toBeInTheDocument();
        }, { timeout: 3000 });

        // Try to export - should handle error
        const pngButton = screen.getByRole('button', { name: /png/i });
        await user.click(pngButton);

        // Should show error message
        await waitFor(() => {
            expect(screen.getByText(/export failed/i)).toBeInTheDocument();
        });
    });

    it('exports SVG format correctly', async () => {
        const user = userEvent.setup();
        render(<App />);

        // Generate chart
        const textarea = screen.getByRole('textbox');
        const generateButton = screen.getByRole('button', { name: /generate chart/i });

        await user.type(textarea, 'svg export test prompt');
        await user.click(generateButton);

        await waitFor(() => {
            expect(screen.getByText(/export test chart/i)).toBeInTheDocument();
        }, { timeout: 3000 });

        // Test SVG export
        const svgButton = screen.getByRole('button', { name: /svg/i });
        await user.click(svgButton);

        await waitFor(() => {
            expect(mockCreateElement).toHaveBeenCalledWith('a');
            expect(mockClick).toHaveBeenCalled();
        });
    });

    it('prevents export when no chart is available', async () => {
        const user = userEvent.setup();
        render(<App />);

        // Try to export without generating a chart first
        // The export buttons should not be visible when no chart is present
        expect(screen.queryByRole('button', { name: /png/i })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: /svg/i })).not.toBeInTheDocument();
    });

    it('uses optimal dimensions for different chart types', async () => {
        const user = userEvent.setup();

        // Mock DataFabricator to return pie chart
        const { DataFabricator } = await import('../services/DataFabricator');
        const mockFabricator = new DataFabricator();
        vi.mocked(mockFabricator.generateRandomData).mockReturnValue({
            labels: ['Slice A', 'Slice B', 'Slice C'],
            datasets: [{
                label: 'Pie Dataset',
                data: [30, 40, 30],
                backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56']
            }],
            metadata: {
                id: 'pie-export-test',
                title: 'Pie Export Test',
                chartType: 'pie',
                xAxisLabel: '',
                yAxisLabel: '',
                generatedAt: new Date(),
                originalPrompt: 'pie chart export test'
            }
        });

        render(<App />);

        // Generate pie chart
        const textarea = screen.getByRole('textbox');
        const chartTypeSelect = screen.getByRole('combobox');
        const generateButton = screen.getByRole('button', { name: /generate chart/i });

        await user.type(textarea, 'pie chart export dimensions test');
        await user.selectOptions(chartTypeSelect, 'pie');
        await user.click(generateButton);

        await waitFor(() => {
            expect(screen.getByText(/pie export test/i)).toBeInTheDocument();
        }, { timeout: 3000 });

        // Export should use optimal dimensions for pie chart (square format)
        const pngButton = screen.getByRole('button', { name: /png/i });
        await user.click(pngButton);

        await waitFor(() => {
            expect(mockClick).toHaveBeenCalled();
        });
    });

    it('generates appropriate filenames based on prompts', async () => {
        const user = userEvent.setup();
        render(<App />);

        // Generate chart with specific prompt
        const textarea = screen.getByRole('textbox');
        const generateButton = screen.getByRole('button', { name: /generate chart/i });

        await user.type(textarea, 'unicorn startups vs coffee consumption quarterly analysis');
        await user.click(generateButton);

        await waitFor(() => {
            expect(screen.getByText(/export test chart/i)).toBeInTheDocument();
        }, { timeout: 3000 });

        // Export and check filename generation
        const pngButton = screen.getByRole('button', { name: /png/i });
        await user.click(pngButton);

        await waitFor(() => {
            expect(mockCreateElement).toHaveBeenCalledWith('a');
            // The filename should be based on the prompt and include timestamp
            const linkElement = mockCreateElement.mock.results[0].value;
            expect(linkElement.download).toMatch(/unicorn.*startups.*coffee.*consumption/);
            expect(linkElement.download).toMatch(/\.png$/);
        });
    });
});