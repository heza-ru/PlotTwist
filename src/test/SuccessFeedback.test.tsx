import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import SuccessFeedback from '../components/SuccessFeedback';

describe('SuccessFeedback', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('should render success message', () => {
        render(<SuccessFeedback message="Success!" />);
        expect(screen.getByText('Success!')).toBeInTheDocument();
    });

    it('should not render when no message provided', () => {
        const { container } = render(<SuccessFeedback message="" />);
        expect(container.firstChild).toBeNull();
    });

    it('should render with success type by default', () => {
        render(<SuccessFeedback message="Test" />);
        expect(screen.getByText('✅')).toBeInTheDocument();
    });

    it('should render with info type', () => {
        render(<SuccessFeedback message="Test" type="info" />);
        expect(screen.getByText('ℹ️')).toBeInTheDocument();
    });

    it('should apply correct CSS classes for different types', () => {
        const { rerender, container } = render(<SuccessFeedback message="Test" type="success" />);
        expect(container.firstChild).toHaveClass('success-feedback--success');

        rerender(<SuccessFeedback message="Test" type="info" />);
        expect(container.firstChild).toHaveClass('success-feedback--info');
    });

    it('should render dismiss button', () => {
        render(<SuccessFeedback message="Test" />);
        const dismissButton = screen.getByLabelText('Dismiss notification');
        expect(dismissButton).toBeInTheDocument();
    });

    it('should call onDismiss when dismiss button clicked', () => {
        const onDismiss = vi.fn();
        render(<SuccessFeedback message="Test" onDismiss={onDismiss} />);

        const dismissButton = screen.getByLabelText('Dismiss notification');
        fireEvent.click(dismissButton);

        // Should start fade out animation
        expect(screen.getByText('Test').closest('.success-feedback')).toHaveClass('success-feedback--hidden');

        // Fast forward through animation
        vi.advanceTimersByTime(300);

        expect(onDismiss).toHaveBeenCalledTimes(1);
    });

    it('should auto-hide after duration', async () => {
        const onDismiss = vi.fn();
        render(<SuccessFeedback message="Test" duration={1000} onDismiss={onDismiss} />);

        // Initially visible
        expect(screen.getByText('Test').closest('.success-feedback')).toHaveClass('success-feedback--visible');

        // Fast forward past duration and animation
        vi.advanceTimersByTime(1500);
        expect(onDismiss).toHaveBeenCalledTimes(1);
    });

    it('should not auto-hide when autoHide is false', () => {
        const onDismiss = vi.fn();
        render(<SuccessFeedback message="Test" duration={1000} autoHide={false} onDismiss={onDismiss} />);

        // Fast forward past duration
        vi.advanceTimersByTime(2000);

        // Should still be visible
        expect(screen.getByText('Test').closest('.success-feedback')).toHaveClass('success-feedback--visible');
        expect(onDismiss).not.toHaveBeenCalled();
    });

    it('should not auto-hide when duration is 0', () => {
        const onDismiss = vi.fn();
        render(<SuccessFeedback message="Test" duration={0} onDismiss={onDismiss} />);

        // Fast forward
        vi.advanceTimersByTime(5000);

        // Should still be visible
        expect(screen.getByText('Test').closest('.success-feedback')).toHaveClass('success-feedback--visible');
        expect(onDismiss).not.toHaveBeenCalled();
    });

    it('should handle manual dismiss during auto-hide countdown', () => {
        const onDismiss = vi.fn();
        render(<SuccessFeedback message="Test" duration={2000} onDismiss={onDismiss} />);

        // Fast forward partway through duration
        vi.advanceTimersByTime(1000);

        // Manually dismiss
        const dismissButton = screen.getByLabelText('Dismiss notification');
        fireEvent.click(dismissButton);

        // Should start fade out immediately
        expect(screen.getByText('Test').closest('.success-feedback')).toHaveClass('success-feedback--hidden');

        // Fast forward through animation
        vi.advanceTimersByTime(300);
        expect(onDismiss).toHaveBeenCalledTimes(1);

        // Fast forward past original duration - should not call onDismiss again
        vi.advanceTimersByTime(1000);
        expect(onDismiss).toHaveBeenCalledTimes(1);
    });

    it('should start visible', () => {
        render(<SuccessFeedback message="Test" />);
        expect(screen.getByText('Test').closest('.success-feedback')).toHaveClass('success-feedback--visible');
    });

    it('should cleanup timers on unmount', () => {
        const onDismiss = vi.fn();
        const { unmount } = render(<SuccessFeedback message="Test" duration={1000} onDismiss={onDismiss} />);

        // Unmount before duration expires
        vi.advanceTimersByTime(500);
        unmount();

        // Fast forward past original duration
        vi.advanceTimersByTime(1000);

        // onDismiss should not be called
        expect(onDismiss).not.toHaveBeenCalled();
    });
});