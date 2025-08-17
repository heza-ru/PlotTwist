import React from 'react';
import './ErrorDisplay.css';

export interface ErrorDisplayProps {
    error?: string;
    errors?: string[];
    type?: 'error' | 'warning' | 'info';
    dismissible?: boolean;
    onDismiss?: () => void;
    className?: string;
}

const ErrorDisplay: React.FC<ErrorDisplayProps> = ({
    error,
    errors = [],
    type = 'error',
    dismissible = false,
    onDismiss,
    className = ''
}) => {
    const allErrors = (error ? [error, ...errors] : errors).filter(e => e && e.trim().length > 0);

    if (allErrors.length === 0) {
        return null;
    }

    const getIcon = () => {
        switch (type) {
            case 'error':
                return '⚠️';
            case 'warning':
                return '⚡';
            case 'info':
                return 'ℹ️';
            default:
                return '⚠️';
        }
    };

    const getTypeClass = () => {
        switch (type) {
            case 'error':
                return 'error-display--error';
            case 'warning':
                return 'error-display--warning';
            case 'info':
                return 'error-display--info';
            default:
                return 'error-display--error';
        }
    };

    return (
        <div className={`error-display ${getTypeClass()} ${className}`}>
            <div className="error-display__content">
                <span className="error-display__icon">{getIcon()}</span>
                <div className="error-display__messages">
                    {allErrors.map((errorMsg, index) => (
                        <div key={index} className="error-display__message">
                            {errorMsg}
                        </div>
                    ))}
                </div>
                {dismissible && onDismiss && (
                    <button
                        className="error-display__dismiss"
                        onClick={onDismiss}
                        aria-label="Dismiss error"
                    >
                        ✕
                    </button>
                )}
            </div>
        </div>
    );
};

export default ErrorDisplay;