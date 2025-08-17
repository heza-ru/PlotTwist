import React from 'react';
import './LoadingSpinner.css';

export interface LoadingSpinnerProps {
    size?: 'small' | 'medium' | 'large';
    message?: string;
    progress?: number; // 0-100
    showProgress?: boolean;
    className?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
    size = 'medium',
    message,
    progress,
    showProgress = false,
    className = ''
}) => {
    const getSizeClass = () => {
        switch (size) {
            case 'small':
                return 'loading-spinner--small';
            case 'large':
                return 'loading-spinner--large';
            default:
                return 'loading-spinner--medium';
        }
    };

    return (
        <div className={`loading-spinner ${getSizeClass()} ${className}`}>
            <div className="loading-spinner__circle">
                <div className="loading-spinner__inner"></div>
            </div>

            {message && (
                <div className="loading-spinner__message">{message}</div>
            )}

            {showProgress && typeof progress === 'number' && (
                <div className="loading-spinner__progress">
                    <div className="loading-spinner__progress-bar">
                        <div
                            className="loading-spinner__progress-fill"
                            style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
                        ></div>
                    </div>
                    <div className="loading-spinner__progress-text">
                        {Math.round(Math.max(0, Math.min(100, progress)))}%
                    </div>
                </div>
            )}
        </div>
    );
};

export default LoadingSpinner;