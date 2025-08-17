import React, { useEffect, useState } from 'react';
import './SuccessFeedback.css';

export interface SuccessFeedbackProps {
    message: string;
    duration?: number;
    onDismiss?: () => void;
    type?: 'success' | 'info';
    autoHide?: boolean;
}

const SuccessFeedback: React.FC<SuccessFeedbackProps> = ({
    message,
    duration = 4000,
    onDismiss,
    type = 'success',
    autoHide = true
}) => {
    const [isVisible, setIsVisible] = useState(true);
    const [isDismissed, setIsDismissed] = useState(false);

    useEffect(() => {
        if (autoHide && duration > 0) {
            const timer = setTimeout(() => {
                if (!isDismissed) {
                    setIsVisible(false);
                    setTimeout(() => {
                        if (!isDismissed) {
                            onDismiss?.();
                        }
                    }, 300); // Wait for fade out animation
                }
            }, duration);

            return () => clearTimeout(timer);
        }
    }, [duration, autoHide, onDismiss, isDismissed]);

    const handleDismiss = () => {
        if (!isDismissed) {
            setIsDismissed(true);
            setIsVisible(false);
            setTimeout(() => {
                onDismiss?.();
            }, 300);
        }
    };

    const getIcon = () => {
        switch (type) {
            case 'success':
                return '✅';
            case 'info':
                return 'ℹ️';
            default:
                return '✅';
        }
    };

    const getTypeClass = () => {
        switch (type) {
            case 'success':
                return 'success-feedback--success';
            case 'info':
                return 'success-feedback--info';
            default:
                return 'success-feedback--success';
        }
    };

    if (!message) {
        return null;
    }

    return (
        <div className={`success-feedback ${getTypeClass()} ${isVisible ? 'success-feedback--visible' : 'success-feedback--hidden'}`}>
            <div className="success-feedback__content">
                <span className="success-feedback__icon">{getIcon()}</span>
                <span className="success-feedback__message">{message}</span>
                <button
                    className="success-feedback__dismiss"
                    onClick={handleDismiss}
                    aria-label="Dismiss notification"
                >
                    ✕
                </button>
            </div>
        </div>
    );
};

export default SuccessFeedback;