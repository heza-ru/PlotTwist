import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

// Mock the services to simulate errors
vi.mock('../services/PromptProcessor', () => ({
    PromptProcessor: vi.fn().mockImplementation(() => ({
        extractKeywords: vi.fn(),
        inferChartType: vi.fn()
    }))
}));

vi.mock('../services/DataFabricator', () => ({
    DataFabricator: vi.fn().mockImplementation(() => ({
        generateRandomData: vi.fn()
    }))
}));

vi.mock('../services/ChartExporter', () => ({
    ChartExporter: vi.fn().mockImplementation(() => ({
        prepareChartForExport: vi.fn(),
        getOptimalDimensions: vi.fn(),
        exportChart: vi.fn()
    }))
}));

describe('Error Handling Integration', () => {
    let mockPromptProcessor: any;
    let mockDataFabricator: any;
    let mockChartExporter: any;

    beforeEach(() => {
        // Reset all mocks
        vi.clearAllMocks();

        // Get the mocked instances
        const { PromptProcessor } = require('../services/PromptProcessor');
        const { DataFabricator } = require('../services/DataFabricator');
        const { ChartExporter } = require('../services/ChartExporter');

        mockPromptProcessor = new PromptProcessor();
        mockDataFabricator = new DataFabricator();
        mockChartExporter = new ChartExporter();
    });

    describe('Input Validation Errors', () => {
        it('should show validation error for empty prompt', async () => {
            const user = userEvent.setup();
            render(<App />);

            const generateButton = screen.getByText('Generate Chart');
            await user.click(generateButton);

            expect(screen.getByText('Prompt cannot be empty')).toBeInTheDocument();
        });

        it('should show validation error for short prompt', async () => {
            const user = userEvent.setup();
            render(<App />);

            const textarea = screen.getByPlaceholderText(/Enter any prompt/);
            await user.type(textarea, 'Hi');

            expect(screen.getByText('Prompt must be at least 5 characters long')).toBeInTheDocument();
        });

        it('should show validation error for long prompt', async () => {
            const user = userEvent.setup();
            render(<App />);

            const longPrompt = 'a'.repeat(501);
            const textarea = screen.getByPlaceholderText(/Enter any prompt/);
            await user.type(textarea, longPrompt);

            expect(screen.getByText('Prompt must be no more than 500 characters long')).toBeInTheDocument();
        });

        it('should show validation error for dangerous content', async () => {
            const user = userEvent.setup();
            render(<App />);

            const textarea = screen.getByPlaceholderText(/Enter any prompt/);
            await user.type(textarea, '<script>alert("xss")</script>');

            expect(screen.getByText('Script tags are not allowed')).toBeInTheDocument();
        });

        it('should show warnings for quality issues', async () => {
            const user = userEvent.setup();
            render(<App />);

            const textarea = screen.getByPlaceholderText(/Enter any prompt/);
            await user.type(textarea, 'short');

            expect(screen.getByText('Very short prompts may produce less interesting charts')).toBeInTheDocument();
        });
    });

    describe('Chart Generation Errors', () => {
        it('should handle prompt processing errors', async () => {
            const user = userEvent.setup();
            mockPromptProcessor.extractKeywords.mockImplementation(() => {
                throw new Error('Invalid prompt: Unable to extract keywords');
            });

            render(<App />);

            const textarea = screen.getByPlaceholderText(/Enter any prompt/);
            await user.type(textarea, 'valid prompt for testing');

            const generateButton = screen.getByText('Generate Chart');
            await user.click(generateButton);

            await waitFor(() => {
                expect(screen.getByText('Please check your prompt and try again.')).toBeInTheDocument();
            });
        });

        it('should handle data fabrication errors', async () => {
            const user = userEvent.setup();
            mockPromptProcessor.extractKeywords.mockReturnValue({
                entities: ['test'],
                metrics: ['count'],
                timeReferences: [],
                relationships: []
            });
            mockPromptProcessor.inferChartType.mockReturnValue('bar');
            mockDataFabricator.generateRandomData.mockImplementation(() => {
                throw new Error('Data generation failed');
            });

            render(<App />);

            const textarea = screen.getByPlaceholderText(/Enter any prompt/);
            await user.type(textarea, 'valid prompt for testing');

            const generateButton = screen.getByText('Generate Chart');
            await user.click(generateButton);

            await waitFor(() => {
                expect(screen.getByText('Data generation failed')).toBeInTheDocument();
            });
        });

        it('should handle keyword extraction errors', async () => {
            const user = userEvent.setup();
            mockPromptProcessor.extractKeywords.mockImplementation(() => {
                throw new Error('keyword extraction failed');
            });

            render(<App />);

            const textarea = screen.getByPlaceholderText(/Enter any prompt/);
            await user.type(textarea, 'valid prompt for testing');

            const generateButton = screen.getByText('Generate Chart');
            await user.click(generateButton);

            await waitFor(() => {
                expect(screen.getByText('Unable to extract meaningful keywords from your prompt. Try being more specific.')).toBeInTheDocument();
            });
        });
    });

    describe('Chart Export Errors', () => {
        beforeEach(async () => {
            const user = userEvent.setup();

            // Set up successful chart generation first
            mockPromptProcessor.extractKeywords.mockReturnValue({
                entities: ['test'],
                metrics: ['count'],
                timeReferences: [],
                relationships: []
            });
            mockPromptProcessor.inferChartType.mockReturnValue('bar');
            mockDataFabricator.generateRandomData.mockReturnValue({
                labels: ['A', 'B', 'C'],
                datasets: [{
                    label: 'Test Data',
                    data: [1, 2, 3],
                    backgroundColor: ['#ff0000', '#00ff00', '#0000ff']
                }],
                metadata: {
                    id: 'test-id',
                    title: 'Test Chart',
                    chartType: 'bar',
                    xAxisLabel: 'Categories',
                    yAxisLabel: 'Values',
                    generatedAt: new Date(),
                    originalPrompt: 'test prompt'
                }
            });

            render(<App />);

            const textarea = screen.getByPlaceholderText(/Enter any prompt/);
            await user.type(textarea, 'test prompt for chart generation');

            const generateButton = screen.getByText('Generate Chart');
            await user.click(generateButton);

            await waitFor(() => {
                expect(screen.getByText('PNG')).toBeInTheDocument();
            });
        });

        it('should handle export when no chart element found', async () => {
            const user = userEvent.setup();
            mockChartExporter.exportChart.mockImplementation(() => {
                throw new Error('Chart element not found');
            });

            const pngButton = screen.getByText('PNG');
            await user.click(pngButton);

            await waitFor(() => {
                expect(screen.getByText('Chart not ready for export. Please wait for the chart to fully load.')).toBeInTheDocument();
            });
        });

        it('should handle permission errors during export', async () => {
            const user = userEvent.setup();
            mockChartExporter.getOptimalDimensions.mockReturnValue({ width: 800, height: 600 });
            mockChartExporter.exportChart.mockImplementation(() => {
                throw new Error('permission denied');
            });

            const pngButton = screen.getByText('PNG');
            await user.click(pngButton);

            await waitFor(() => {
                expect(screen.getByText('Permission denied. Please check your browser settings.')).toBeInTheDocument();
            });
        });

        it('should handle general export failures', async () => {
            const user = userEvent.setup();
            mockChartExporter.getOptimalDimensions.mockReturnValue({ width: 800, height: 600 });
            mockChartExporter.exportChart.mockResolvedValue({
                success: false,
                error: 'Export operation failed'
            });

            const pngButton = screen.getByText('PNG');
            await user.click(pngButton);

            await waitFor(() => {
                expect(screen.getByText('Export operation failed')).toBeInTheDocument();
            });
        });
    });

    describe('Rate Limiting', () => {
        it('should show rate limit error after too many requests', async () => {
            const user = userEvent.setup();

            // Mock successful generation
            mockPromptProcessor.extractKeywords.mockReturnValue({
                entities: ['test'],
                metrics: ['count'],
                timeReferences: [],
                relationships: []
            });
            mockPromptProcessor.inferChartType.mockReturnValue('bar');
            mockDataFabricator.generateRandomData.mockReturnValue({
                labels: ['A', 'B', 'C'],
                datasets: [{
                    label: 'Test Data',
                    data: [1, 2, 3]
                }],
                metadata: {
                    id: 'test-id',
                    title: 'Test Chart',
                    chartType: 'bar',
                    xAxisLabel: 'Categories',
                    yAxisLabel: 'Values',
                    generatedAt: new Date(),
                    originalPrompt: 'test prompt'
                }
            });

            render(<App />);

            const textarea = screen.getByPlaceholderText(/Enter any prompt/);
            await user.type(textarea, 'test prompt for rate limiting');

            // Make multiple rapid requests to trigger rate limiting
            const generateButton = screen.getByText('Generate Chart');

            // The rate limiter is set to 20 requests per 5 minutes in production
            // For testing, we'll simulate hitting the limit
            for (let i = 0; i < 25; i++) {
                await user.click(generateButton);
                await waitFor(() => {
                    // Wait for any loading to complete
                    expect(generateButton).not.toBeDisabled();
                }, { timeout: 1000 });
            }

            // Should eventually show rate limit error
            await waitFor(() => {
                expect(screen.getByText(/Too many requests/)).toBeInTheDocument();
            }, { timeout: 5000 });
        });
    });

    describe('Success Feedback', () => {
        it('should show success message after successful chart generation', async () => {
            const user = userEvent.setup();

            mockPromptProcessor.extractKeywords.mockReturnValue({
                entities: ['test'],
                metrics: ['count'],
                timeReferences: [],
                relationships: []
            });
            mockPromptProcessor.inferChartType.mockReturnValue('bar');
            mockDataFabricator.generateRandomData.mockReturnValue({
                labels: ['A', 'B', 'C'],
                datasets: [{
                    label: 'Test Data',
                    data: [1, 2, 3]
                }],
                metadata: {
                    id: 'test-id',
                    title: 'Test Chart',
                    chartType: 'bar',
                    xAxisLabel: 'Categories',
                    yAxisLabel: 'Values',
                    generatedAt: new Date(),
                    originalPrompt: 'test prompt'
                }
            });

            render(<App />);

            const textarea = screen.getByPlaceholderText(/Enter any prompt/);
            await user.type(textarea, 'test prompt for success feedback');

            const generateButton = screen.getByText('Generate Chart');
            await user.click(generateButton);

            await waitFor(() => {
                expect(screen.getByText('Successfully generated bar chart from your prompt!')).toBeInTheDocument();
            });
        });

        it('should show success message after successful export', async () => {
            const user = userEvent.setup();

            // Set up successful chart generation
            mockPromptProcessor.extractKeywords.mockReturnValue({
                entities: ['test'],
                metrics: ['count'],
                timeReferences: [],
                relationships: []
            });
            mockPromptProcessor.inferChartType.mockReturnValue('bar');
            mockDataFabricator.generateRandomData.mockReturnValue({
                labels: ['A', 'B', 'C'],
                datasets: [{
                    label: 'Test Data',
                    data: [1, 2, 3]
                }],
                metadata: {
                    id: 'test-id',
                    title: 'Test Chart',
                    chartType: 'bar',
                    xAxisLabel: 'Categories',
                    yAxisLabel: 'Values',
                    generatedAt: new Date(),
                    originalPrompt: 'test prompt'
                }
            });

            // Set up successful export
            mockChartExporter.getOptimalDimensions.mockReturnValue({ width: 800, height: 600 });
            mockChartExporter.exportChart.mockResolvedValue({
                success: true,
                filename: 'test-chart.png'
            });

            render(<App />);

            const textarea = screen.getByPlaceholderText(/Enter any prompt/);
            await user.type(textarea, 'test prompt');

            const generateButton = screen.getByText('Generate Chart');
            await user.click(generateButton);

            await waitFor(() => {
                expect(screen.getByText('PNG')).toBeInTheDocument();
            });

            const pngButton = screen.getByText('PNG');
            await user.click(pngButton);

            await waitFor(() => {
                expect(screen.getByText('Chart exported successfully as test-chart.png!')).toBeInTheDocument();
            });
        });
    });
});