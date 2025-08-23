import React, { useState, useEffect, ReactNode, useRef, useCallback } from 'react';
import './TransitionWrapper.css';

export interface TransitionWrapperProps {
    children: ReactNode;
    isVisible: boolean;
    duration?: number;
    type?: 'fade' | 'slide' | 'scale';
    className?: string;
    onTransitionComplete?: () => void;
}

const TransitionWrapper: React.FC<TransitionWrapperProps> = React.memo(({
    children,
    isVisible,
    duration = 300,
    type = 'fade',
    className = '',
    onTransitionComplete
}) => {
    const [shouldRender, setShouldRender] = useState(isVisible);
    const [isAnimating, setIsAnimating] = useState(false);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);
    const animationTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const isMountedRef = useRef(true);

    // Cleanup function to clear all timeouts
    const cleanup = useCallback(() => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }
        if (animationTimeoutRef.current) {
            clearTimeout(animationTimeoutRef.current);
            animationTimeoutRef.current = null;
        }
    }, []);

    // Effect for handling visibility changes
    useEffect(() => {
        cleanup(); // Clear any existing timeouts
        
        if (isVisible) {
            setShouldRender(true);
            // Small delay to ensure DOM is ready for animation
            animationTimeoutRef.current = setTimeout(() => {
                if (isMountedRef.current) {
                    setIsAnimating(true);
                }
            }, 10);
        } else {
            setIsAnimating(false);
            // Wait for animation to complete before removing from DOM
            timeoutRef.current = setTimeout(() => {
                if (isMountedRef.current) {
                    setShouldRender(false);
                    onTransitionComplete?.();
                }
            }, duration);
        }

        // Cleanup on dependency change
        return cleanup;
    }, [isVisible, duration, onTransitionComplete, cleanup]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            isMountedRef.current = false;
            cleanup();
        };
    }, [cleanup]);

    const getTransitionClass = useCallback(() => {
        const baseClass = `transition-wrapper transition-wrapper--${type}`;
        const stateClass = isAnimating ? 'transition-wrapper--visible' : 'transition-wrapper--hidden';
        return `${baseClass} ${stateClass} ${className}`;
    }, [type, isAnimating, className]);

    if (!shouldRender) {
        return null;
    }

    return (
        <div
            className={getTransitionClass()}
            style={{
                transitionDuration: `${duration}ms`,
                '--transition-duration': `${duration}ms`
            } as React.CSSProperties}
        >
            {children}
        </div>
    );
});

TransitionWrapper.displayName = 'TransitionWrapper';

export default TransitionWrapper;