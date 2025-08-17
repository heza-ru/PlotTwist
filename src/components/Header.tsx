import React from 'react';
import './Header.css';

const Header: React.FC = () => {
    return (
        <header className="header">
            <div className="header-content">
                <div className="logo-section">
                    <div className="logo-icon">✨</div>
                    <h1 className="app-title">PlotTwist</h1>
                </div>
                <div className="tagline">
                    Transform any prompt into a professional-looking but absurd chart
                </div>
            </div>
        </header>
    );
};

export default Header;