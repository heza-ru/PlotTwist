import React from 'react';
import './ShimmerLoader.css';

interface ShimmerLoaderProps {
  variant?: 'chart' | 'form' | 'card' | 'text';
  width?: string;
  height?: string;
  className?: string;
}

const ShimmerLoader: React.FC<ShimmerLoaderProps> = ({
  variant = 'card',
  width,
  height,
  className = ''
}) => {
  const getShimmerContent = () => {
    switch (variant) {
      case 'chart':
        return (
          <div className="shimmer-chart">
            <div className="shimmer-chart-header">
              <div className="shimmer-line shimmer-title"></div>
              <div className="shimmer-line shimmer-subtitle"></div>
            </div>
            <div className="shimmer-chart-body">
              <div className="shimmer-chart-bars">
                {Array.from({ length: 8 }, (_, i) => (
                  <div 
                    key={i} 
                    className="shimmer-bar" 
                    style={{ height: `${Math.random() * 60 + 20}%` }}
                  ></div>
                ))}
              </div>
            </div>
            <div className="shimmer-chart-footer">
              <div className="shimmer-line shimmer-legend"></div>
            </div>
          </div>
        );
        
      case 'form':
        return (
          <div className="shimmer-form">
            <div className="shimmer-line shimmer-label"></div>
            <div className="shimmer-input"></div>
            <div className="shimmer-buttons">
              <div className="shimmer-button shimmer-primary"></div>
              <div className="shimmer-button shimmer-secondary"></div>
            </div>
          </div>
        );
        
      case 'text':
        return (
          <div className="shimmer-text">
            <div className="shimmer-line shimmer-text-long"></div>
            <div className="shimmer-line shimmer-text-medium"></div>
            <div className="shimmer-line shimmer-text-short"></div>
          </div>
        );
        
      default: // card
        return (
          <div className="shimmer-card">
            <div className="shimmer-line shimmer-title"></div>
            <div className="shimmer-content">
              <div className="shimmer-line shimmer-text-long"></div>
              <div className="shimmer-line shimmer-text-medium"></div>
            </div>
          </div>
        );
    }
  };

  return (
    <div 
      className={`shimmer-loader ${className}`}
      style={{ width, height }}
    >
      <div className="shimmer-container">
        {getShimmerContent()}
        <div className="shimmer-overlay"></div>
      </div>
    </div>
  );
};

export default ShimmerLoader;