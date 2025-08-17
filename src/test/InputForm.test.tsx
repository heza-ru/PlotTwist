import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import InputForm from '../components/InputForm';

describe('InputForm - Core Functionality', () => {
    const mockOnGenerate = vi.fn();
    const mockOnRegenerate = vi.fn();

    const defaultProps = {
        onGenerate: mockOnGenerate,
        onRegenerate: mockOnRegenerate,
        isLoading: false,
        hasChart: false,
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders the form with basic elements', () => {
        render(<InputForm {...defaultProps} />);

        // Check for textarea
        const textarea = screen.getByRole('textbox');
        expect(textarea).toBeInTheDocument();

        // Check for generate button
        const generateButton = screen.getByRole('button', { name: /generate chart/i });
        expect(generateButton).toBeInTheDocument();

        // Check for chart type selector
        const select = screen.getByRole('combobox');
        expect(select).toBeInTheDocument();
    });

    it('shows regenerate button when hasChart is true', () => {
        render(<InputForm {...defaultProps} hasChart={true} />);

        const regenerateButton = screen.getByRole('button', { name: /regenerate/i });
        expect(regenerateButton).toBeInTheDocument();
    });

    it('validates prompt length on form submission', async () => {
        const user = userEvent.setup();
        render(<InputForm {...defaultProps} />);

        const textarea = screen.getByRole('textbox');
        const button = screen.getByRole('button', { name: /generate chart/i });

        // Type short text and submit
        await user.type(textarea, 'Hi');
        await user.click(button);

        // Should show validation error
        await waitFor(() => {
            expect(screen.getByText(/prompt must be at least 5 characters long/i)).toBeInTheDocument();
        });

        expect(mockOnGenerate).not.toHaveBeenCalled();
    });

    it('calls onGenerate with valid input', async () => {
        const user = userEvent.setup();
        render(<InputForm {...defaultProps} />);

        const textarea = screen.getByRole('textbox');
        const button = screen.getByRole('button', { name: /generate chart/i });
        const select = screen.getByRole('combobox');

        // Type valid text
        await user.type(textarea, 'Valid prompt text');
        await user.selectOptions(select, 'bar');
        await user.click(button);

        await waitFor(() => {
            expect(mockOnGenerate).toHaveBeenCalledWith('Valid prompt text', 'bar');
        });
    });

    it('calls onRegenerate when regenerate button is clicked', async () => {
        const user = userEvent.setup();
        render(<InputForm {...defaultProps} hasChart={true} />);

        const regenerateButton = screen.getByRole('button', { name: /regenerate/i });
        await user.click(regenerateButton);

        expect(mockOnRegenerate).toHaveBeenCalled();
    });

    it('disables form elements when loading', () => {
        render(<InputForm {...defaultProps} isLoading={true} />);

        const textarea = screen.getByRole('textbox');
        const select = screen.getByRole('combobox');

        expect(textarea).toBeDisabled();
        expect(select).toBeDisabled();
        expect(screen.getByText(/generating/i)).toBeInTheDocument();
    });

    it('displays error message when provided', () => {
        const errorMessage = 'Test error message';
        render(<InputForm {...defaultProps} error={errorMessage} />);

        expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });

    it('updates character count as user types', async () => {
        const user = userEvent.setup();
        render(<InputForm {...defaultProps} />);

        const textarea = screen.getByRole('textbox');
        await user.type(textarea, 'Hello');

        await waitFor(() => {
            expect(screen.getByText(/5\/500/)).toBeInTheDocument();
        });
    });

    it('prevents submission when prompt is empty', () => {
        render(<InputForm {...defaultProps} />);

        const button = screen.getByRole('button', { name: /generate chart/i });
        expect(button).toBeDisabled();
    });
});