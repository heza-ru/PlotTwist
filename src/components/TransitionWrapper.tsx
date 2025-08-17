import React, { useState, useEffect, ReactNode } from 'react';
import './TransitionWrapper.css';

export interface TransitionWrapperProps {
    children: ReactNode;
    isVisible: boolean;
    duration?: number;
    type?: 'fade' | 'slide' | 'scale';
    className?: string;
    onTransitionComplete?: () => void;
}

const TransitionWrapper: React.FC<TransitionWrapperProps> = ({
    children,
    isVisible,
    duration = 300,
    type = 'fade',
    className = '',
    onTransitionComplete
}) => {
    const [shouldRender, setShouldRender] = useState(isVisible);
    const [isAnimating, setIsAnimating] = useState(false);

    useEffect(() => {
        if (isVisible) {
            setShouldRender(true);
            // Small delay to ensure DOM is ready for animation
            setTimeout(() => setIsAnimating(true), 10);
        } else {
            setIsAnimating(false);
            // Wait for animation to complete before removing from DOM
            const timer = setTimeout(() => {
                setShouldRender(false);
                onTransitionComplete?.();
            }, duration);

            return () => clearTimeout(timer);
        }
    }, [isVisible, duration, onTransitionComplete]);

    if (!shouldRender) {
        return null;
    }

    const getTransitionClass = () => {
        const baseClass = `transition-wrapper transition-wrapper--${type}`;
        const stateClass = isAnimating ? 'transition-wrapper--visible' : 'transition-wrapper--hidden';
        return `${baseClass} ${stateClass} ${className}`;
    };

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
};

export default TransitionWrapper;