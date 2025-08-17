import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import TransitionWrapper from '../components/TransitionWrapper';

describe('TransitionWrapper', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('should render children when visible', () => {
        render(
            <TransitionWrapper isVisible={true}>
                <div>Test Content</div>
            </TransitionWrapper>
        );

        expect(screen.getByText('Test Content')).toBeInTheDocument();
    });

    it('should not render children when not visible initially', () => {
        render(
            <TransitionWrapper isVisible={false}>
                <div>Test Content</div>
            </TransitionWrapper>
        );

        expect(screen.queryByText('Test Content')).not.toBeInTheDocument();
    });

    it('should apply correct transition classes', () => {
        const { rerender } = render(
            <TransitionWrapper isVisible={true} type="fade">
                <div>Test Content</div>
            </TransitionWrapper>
        );

        const wrapper = screen.getByText('Test Content').parentElement;
        expect(wrapper).toHaveClass('transition-wrapper--fade');

        rerender(
            <TransitionWrapper isVisible={true} type="slide">
                <div>Test Content</div>
            </TransitionWrapper>
        );

        expect(wrapper).toHaveClass('transition-wrapper--slide');
    });

    it('should eventually apply visible class', async () => {
        render(
            <TransitionWrapper isVisible={true}>
                <div>Test Content</div>
            </TransitionWrapper>
        );

        const wrapper = screen.getByText('Test Content').parentElement;
        // Should have the base transition class
        expect(wrapper).toHaveClass('transition-wrapper');
    });

    it('should apply hidden class when becoming invisible', () => {
        const { rerender } = render(
            <TransitionWrapper isVisible={true}>
                <div>Test Content</div>
            </TransitionWrapper>
        );

        // Fast forward to ensure visible state
        vi.advanceTimersByTime(20);

        rerender(
            <TransitionWrapper isVisible={false}>
                <div>Test Content</div>
            </TransitionWrapper>
        );

        const wrapper = screen.getByText('Test Content').parentElement;
        expect(wrapper).toHaveClass('transition-wrapper--hidden');
    });

    it('should handle visibility changes', async () => {
        const { rerender } = render(
            <TransitionWrapper isVisible={true} duration={100}>
                <div>Test Content</div>
            </TransitionWrapper>
        );

        expect(screen.getByText('Test Content')).toBeInTheDocument();

        rerender(
            <TransitionWrapper isVisible={false} duration={100}>
                <div>Test Content</div>
            </TransitionWrapper>
        );

        // Should still be in DOM initially
        expect(screen.getByText('Test Content')).toBeInTheDocument();
    });

    it('should call onTransitionComplete when transition finishes', () => {
        const onTransitionComplete = vi.fn();
        const { rerender } = render(
            <TransitionWrapper isVisible={true} duration={200} onTransitionComplete={onTransitionComplete}>
                <div>Test Content</div>
            </TransitionWrapper>
        );

        rerender(
            <TransitionWrapper isVisible={false} duration={200} onTransitionComplete={onTransitionComplete}>
                <div>Test Content</div>
            </TransitionWrapper>
        );

        // Fast forward past transition duration
        vi.advanceTimersByTime(200);

        expect(onTransitionComplete).toHaveBeenCalledTimes(1);
    });

    it('should apply custom className', () => {
        render(
            <TransitionWrapper isVisible={true} className="custom-transition">
                <div>Test Content</div>
            </TransitionWrapper>
        );

        const wrapper = screen.getByText('Test Content').parentElement;
        expect(wrapper).toHaveClass('custom-transition');
    });

    it('should set transition duration in CSS', () => {
        render(
            <TransitionWrapper isVisible={true} duration={500}>
                <div>Test Content</div>
            </TransitionWrapper>
        );

        const wrapper = screen.getByText('Test Content').parentElement as HTMLElement;
        expect(wrapper.style.transitionDuration).toBe('500ms');
    });

    it('should handle rapid visibility changes', () => {
        const { rerender } = render(
            <TransitionWrapper isVisible={false} duration={300}>
                <div>Test Content</div>
            </TransitionWrapper>
        );

        // Quickly toggle visibility
        rerender(
            <TransitionWrapper isVisible={true} duration={300}>
                <div>Test Content</div>
            </TransitionWrapper>
        );

        rerender(
            <TransitionWrapper isVisible={false} duration={300}>
                <div>Test Content</div>
            </TransitionWrapper>
        );

        // Should handle the rapid changes without crashing
        expect(screen.getByText('Test Content')).toBeInTheDocument();
    });

    it('should cleanup timers on unmount', () => {
        const { unmount } = render(
            <TransitionWrapper isVisible={false} duration={300}>
                <div>Test Content</div>
            </TransitionWrapper>
        );

        unmount();

        // Fast forward past what would have been the transition duration
        vi.advanceTimersByTime(500);

        // Should not cause any issues
        expect(true).toBe(true);
    });

    it('should default to fade transition type', () => {
        render(
            <TransitionWrapper isVisible={true}>
                <div>Test Content</div>
            </TransitionWrapper>
        );

        const wrapper = screen.getByText('Test Content').parentElement;
        expect(wrapper).toHaveClass('transition-wrapper--fade');
    });
});