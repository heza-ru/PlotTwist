import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ErrorDisplay from '../components/ErrorDisplay';

describe('ErrorDisplay', () => {
    it('should render single error message', () => {
        render(<ErrorDisplay error="Test error message" />);
        expect(screen.getByText('Test error message')).toBeInTheDocument();
    });

    it('should render multiple error messages', () => {
        const errors = ['Error 1', 'Error 2', 'Error 3'];
        render(<ErrorDisplay errors={errors} />);

        errors.forEach(error => {
            expect(screen.getByText(error)).toBeInTheDocument();
        });
    });

    it('should render both single error and array errors', () => {
        render(<ErrorDisplay error="Main error" errors={['Additional error']} />);
        expect(screen.getByText('Main error')).toBeInTheDocument();
        expect(screen.getByText('Additional error')).toBeInTheDocument();
    });

    it('should not render when no errors provided', () => {
        const { container } = render(<ErrorDisplay />);
        expect(container.firstChild).toBeNull();
    });

    it('should render with different types', () => {
        const { rerender } = render(<ErrorDisplay error="Test" type="error" />);
        expect(screen.getByText('⚠️')).toBeInTheDocument();

        rerender(<ErrorDisplay error="Test" type="warning" />);
        expect(screen.getByText('⚡')).toBeInTheDocument();

        rerender(<ErrorDisplay error="Test" type="info" />);
        expect(screen.getByText('ℹ️')).toBeInTheDocument();
    });

    it('should apply correct CSS classes for different types', () => {
        const { rerender, container } = render(<ErrorDisplay error="Test" type="error" />);
        expect(container.firstChild).toHaveClass('error-display--error');

        rerender(<ErrorDisplay error="Test" type="warning" />);
        expect(container.firstChild).toHaveClass('error-display--warning');

        rerender(<ErrorDisplay error="Test" type="info" />);
        expect(container.firstChild).toHaveClass('error-display--info');
    });

    it('should render dismiss button when dismissible', () => {
        const onDismiss = vi.fn();
        render(<ErrorDisplay error="Test" dismissible onDismiss={onDismiss} />);

        const dismissButton = screen.getByLabelText('Dismiss error');
        expect(dismissButton).toBeInTheDocument();
    });

    it('should call onDismiss when dismiss button clicked', () => {
        const onDismiss = vi.fn();
        render(<ErrorDisplay error="Test" dismissible onDismiss={onDismiss} />);

        const dismissButton = screen.getByLabelText('Dismiss error');
        fireEvent.click(dismissButton);

        expect(onDismiss).toHaveBeenCalledTimes(1);
    });

    it('should not render dismiss button when not dismissible', () => {
        render(<ErrorDisplay error="Test" dismissible={false} />);
        expect(screen.queryByLabelText('Dismiss error')).not.toBeInTheDocument();
    });

    it('should apply custom className', () => {
        const { container } = render(<ErrorDisplay error="Test" className="custom-class" />);
        expect(container.firstChild).toHaveClass('custom-class');
    });

    it('should handle empty error arrays', () => {
        const { container } = render(<ErrorDisplay errors={[]} />);
        expect(container.firstChild).toBeNull();
    });

    it('should filter out empty error messages', () => {
        render(<ErrorDisplay errors={['Valid error', '', 'Another valid error']} />);
        expect(screen.getByText('Valid error')).toBeInTheDocument();
        expect(screen.getByText('Another valid error')).toBeInTheDocument();
        // Should only render 2 messages, not 3
        const messages = screen.getAllByText(/Valid error|Another valid error/);
        expect(messages).toHaveLength(2);
    });
});