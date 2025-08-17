import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import LoadingSpinner from '../components/LoadingSpinner';

describe('LoadingSpinner', () => {
    it('should render with default props', () => {
        render(<LoadingSpinner />);
        expect(document.querySelector('.loading-spinner')).toBeInTheDocument();
        expect(document.querySelector('.loading-spinner--medium')).toBeInTheDocument();
    });

    it('should render with different sizes', () => {
        const { rerender } = render(<LoadingSpinner size="small" />);
        expect(document.querySelector('.loading-spinner--small')).toBeInTheDocument();

        rerender(<LoadingSpinner size="large" />);
        expect(document.querySelector('.loading-spinner--large')).toBeInTheDocument();
    });

    it('should render message when provided', () => {
        render(<LoadingSpinner message="Loading data..." />);
        expect(screen.getByText('Loading data...')).toBeInTheDocument();
    });

    it('should not render message when not provided', () => {
        render(<LoadingSpinner />);
        expect(document.querySelector('.loading-spinner__message')).not.toBeInTheDocument();
    });

    it('should render progress bar when showProgress is true', () => {
        render(<LoadingSpinner progress={50} showProgress={true} />);
        expect(document.querySelector('.loading-spinner__progress')).toBeInTheDocument();
        expect(document.querySelector('.loading-spinner__progress-bar')).toBeInTheDocument();
        expect(screen.getByText('50%')).toBeInTheDocument();
    });

    it('should not render progress bar when showProgress is false', () => {
        render(<LoadingSpinner progress={50} showProgress={false} />);
        expect(document.querySelector('.loading-spinner__progress')).not.toBeInTheDocument();
    });

    it('should clamp progress values to 0-100 range', () => {
        const { rerender } = render(<LoadingSpinner progress={-10} showProgress={true} />);
        expect(screen.getByText('0%')).toBeInTheDocument();

        rerender(<LoadingSpinner progress={150} showProgress={true} />);
        expect(screen.getByText('100%')).toBeInTheDocument();
    });

    it('should apply custom className', () => {
        render(<LoadingSpinner className="custom-spinner" />);
        expect(document.querySelector('.custom-spinner')).toBeInTheDocument();
    });

    it('should render progress fill with correct width', () => {
        render(<LoadingSpinner progress={75} showProgress={true} />);
        const progressFill = document.querySelector('.loading-spinner__progress-fill') as HTMLElement;
        expect(progressFill.style.width).toBe('75%');
    });

    it('should handle undefined progress gracefully', () => {
        render(<LoadingSpinner progress={undefined} showProgress={true} />);
        // Should not crash and should not show progress text
        expect(document.querySelector('.loading-spinner__progress')).not.toBeInTheDocument();
    });

    it('should round progress values for display', () => {
        render(<LoadingSpinner progress={33.7} showProgress={true} />);
        expect(screen.getByText('34%')).toBeInTheDocument();
    });
});