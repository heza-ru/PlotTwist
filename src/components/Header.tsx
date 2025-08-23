import React from 'react';
import './Header.css';

const Header: React.FC = () => {
    return (
        <header className="header">
            <div className="header-container">
                <div className="brand">
                    <div className="brand-icon">📊</div>
                    <div className="brand-content">
                        <h1 className="brand-title">PlotTwist</h1>
                        <span className="brand-tagline">AI-Powered Chart Generation</span>
                    </div>
                </div>
                
                <nav className="nav">
                    <div className="nav-item">
                        <span className="status-indicator"></span>
                        <span className="status-text">Enhanced Mode</span>
                    </div>
                </nav>
            </div>
        </header>
    );
};

export default Header;