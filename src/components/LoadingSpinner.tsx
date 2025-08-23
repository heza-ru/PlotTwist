import React from 'react';
import ShimmerLoader from './ShimmerLoader';
import './LoadingSpinner.css';

interface LoadingSpinnerProps {
  size?: 'small' | 'medium' | 'large';
  text?: string;
  progress?: number;
  showProgress?: boolean;
  variant?: 'default' | 'chart' | 'export' | 'shimmer' | 'dots' | 'pulse';
  shimmerType?: 'chart' | 'form' | 'card' | 'text';
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'medium',
  text,
  progress,
  showProgress = false,
  variant = 'default',
  shimmerType = 'card'
}) => {
  // If shimmer variant, use ShimmerLoader component
  if (variant === 'shimmer') {
    return (
      <div className={`loading-container ${size}`}>
        <ShimmerLoader variant={shimmerType} />
        {text && <p className="loading-text shimmer-text">{text}</p>}
      </div>
    );
  }

  // Enhanced loading variants
  if (variant === 'dots') {
    return (
      <div className={`loading-container ${size}`}>
        <div className="loading-dots">
          <div className="dot"></div>
          <div className="dot"></div>
          <div className="dot"></div>
        </div>
        {text && <p className="loading-text">{text}</p>}
      </div>
    );
  }

  if (variant === 'pulse') {
    return (
      <div className={`loading-container ${size}`}>
        <div className="loading-pulse">
          <div className="pulse-ring"></div>
          <div className="pulse-ring"></div>
          <div className="pulse-ring"></div>
        </div>
        {text && <p className="loading-text">{text}</p>}
      </div>
    );
  }

  // Original enhanced spinner
  const getIconForVariant = () => {
    switch (variant) {
      case 'chart': return '📊';
      case 'export': return '💾';
      default: return '✨';
    }
  };

  return (
    <div className={`loading-spinner-container ${size}`}>
      <div className="loading-content">
        <div className="spinner-wrapper">
          <div className="loading-spinner-enhanced" />
          <div className="spinner-icon">{getIconForVariant()}</div>
        </div>
        
        {text && (
          <div className="loading-text-wrapper">
            <p className="loading-text">{text}</p>
            {showProgress && typeof progress === 'number' && (
              <div className="progress-container">
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
                  />
                </div>
                <span className="progress-text">{Math.round(progress)}%</span>
              </div>
            )}
          </div>
        )}
      </div>
      
      <div className="loading-particles">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className={`particle particle-${i + 1}`} />
        ))}
      </div>
    </div>
  );
};

export default LoadingSpinner;