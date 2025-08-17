import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

describe('Chart Generation Integration', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('integrates InputForm with chart generation workflow', async () => {
        const user = userEvent.setup();
        render(<App />);

        // Find the input form elements
        const textarea = screen.getByRole('textbox');
        const generateButton = screen.getByRole('button', { name: /generate chart/i });

        // Enter a prompt
        await user.type(textarea, 'unicorn startups vs coffee consumption');

        // Button should be enabled with valid input
        expect(generateButton).not.toBeDisabled();

        await user.click(generateButton);

        // Should show loading state
        await waitFor(() => {
            expect(screen.getByText(/generating/i)).toBeInTheDocument();
        });

        // Should eventually show a chart (look for chart canvas or metadata)
        await waitFor(() => {
            const chartCanvas = screen.getByRole('img');
            expect(chartCanvas).toBeInTheDocument();
        }, { timeout: 5000 });

        // Should show regenerate button after chart is generated
        expect(screen.getByRole('button', { name: /regenerate/i })).toBeInTheDocument();

        // Should show export buttons
        expect(screen.getByRole('button', { name: /png/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /svg/i })).toBeInTheDocument();
    });

    it('validates prompt input correctly', async () => {
        const user = userEvent.setup();
        render(<App />);

        const textarea = screen.getByRole('textbox');
        const generateButton = screen.getByRole('button', { name: /generate chart/i });

        // Initially button should be disabled
        expect(generateButton).toBeDisabled();

        // Try with too short prompt
        await user.type(textarea, 'Hi');
        await user.click(generateButton);

        // Should show validation error
        await waitFor(() => {
            expect(screen.getByText(/prompt must be at least 5 characters long/i)).toBeInTheDocument();
        });

        // Clear and try with valid prompt
        await user.clear(textarea);
        await user.type(textarea, 'valid prompt for testing');

        // Button should now be enabled
        expect(generateButton).not.toBeDisabled();
    });

    it('handles chart regeneration', async () => {
        const user = userEvent.setup();
        render(<App />);

        // Generate initial chart
        const textarea = screen.getByRole('textbox');
        const generateButton = screen.getByRole('button', { name: /generate chart/i });

        await user.type(textarea, 'test prompt for regeneration');
        await user.click(generateButton);

        // Wait for chart to be generated
        await waitFor(() => {
            expect(screen.getByRole('img')).toBeInTheDocument();
        }, { timeout: 5000 });

        // Click regenerate
        const regenerateButton = screen.getByRole('button', { name: /regenerate/i });
        await user.click(regenerateButton);

        // Should show loading state again
        await waitFor(() => {
            expect(screen.getByText(/generating/i)).toBeInTheDocument();
        });

        // Should show chart again after regeneration
        await waitFor(() => {
            expect(screen.getByRole('img')).toBeInTheDocument();
        }, { timeout: 5000 });
    });

    it('supports different chart types', async () => {
        const user = userEvent.setup();
        render(<App />);

        const textarea = screen.getByRole('textbox');
        const chartTypeSelect = screen.getByRole('combobox');
        const generateButton = screen.getByRole('button', { name: /generate chart/i });

        // Test with pie chart selection
        await user.type(textarea, 'test prompt with pie chart');
        await user.selectOptions(chartTypeSelect, 'pie');
        await user.click(generateButton);

        // Wait for chart generation
        await waitFor(() => {
            expect(screen.getByRole('img')).toBeInTheDocument();
        }, { timeout: 5000 });

        // Should show chart type in metadata
        expect(screen.getByText(/pie chart/i)).toBeInTheDocument();
    });
});