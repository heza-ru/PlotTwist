import React, { useState, useCallback, useMemo } from 'react';
import { ChartData, ChartType } from '../types';
import { ThemingSystem, ColorPalette, ChartTheme } from '../services/ThemingSystem';
import './AdvancedOptions.css';

interface AdvancedOptionsProps {
  chartData: ChartData | null;
  onChartUpdate: (updatedData: ChartData) => void;
  onThemeChange: (themeId: string) => void;
  onClose: () => void;
  isVisible: boolean;
}

interface ChartCustomization {
  title: string;
  xAxisLabel: string;
  yAxisLabel: string;
  showLegend: boolean;
  showGrid: boolean;
  animationEnabled: boolean;
  borderWidth: number;
  pointRadius: number;
  themeId: string;
  paletteId: string;
  customColors: string[];
  fontSize: {
    title: number;
    legend: number;
    axis: number;
  };
}

const AdvancedOptions: React.FC<AdvancedOptionsProps> = ({
  chartData,
  onChartUpdate,
  onThemeChange,
  onClose,
  isVisible
}) => {
  const themingSystem = useMemo(() => new ThemingSystem(), []);
  const [activeTab, setActiveTab] = useState<'general' | 'appearance' | 'data' | 'colors'>('general');
  
  const [customization, setCustomization] = useState<ChartCustomization>(() => ({
    title: chartData?.metadata.title || '',
    xAxisLabel: chartData?.metadata.xAxisLabel || '',
    yAxisLabel: chartData?.metadata.yAxisLabel || '',
    showLegend: true,
    showGrid: true,
    animationEnabled: true,
    borderWidth: 2,
    pointRadius: 4,
    themeId: 'default',
    paletteId: 'default',
    customColors: [],
    fontSize: {
      title: 16,
      legend: 12,
      axis: 11
    }
  }));

  const palettes = useMemo(() => themingSystem.getPalettes(), [themingSystem]);
  const themes = useMemo(() => themingSystem.getThemes(), [themingSystem]);
  const currentPalette = useMemo(() => 
    themingSystem.getPalette(customization.paletteId), 
    [themingSystem, customization.paletteId]
  );

  const handleCustomizationChange = useCallback((field: keyof ChartCustomization, value: any) => {
    setCustomization(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleFontSizeChange = useCallback((field: keyof ChartCustomization['fontSize'], value: number) => {
    setCustomization(prev => ({
      ...prev,
      fontSize: { ...prev.fontSize, [field]: value }
    }));
  }, []);

  const handleColorChange = useCallback((index: number, color: string) => {
    setCustomization(prev => {
      const newColors = [...prev.customColors];
      newColors[index] = color;
      return { ...prev, customColors: newColors };
    });
  }, []);

  const addCustomColor = useCallback(() => {
    setCustomization(prev => ({
      ...prev,
      customColors: [...prev.customColors, '#FF6384']
    }));
  }, []);

  const removeCustomColor = useCallback((index: number) => {
    setCustomization(prev => ({
      ...prev,
      customColors: prev.customColors.filter((_, i) => i !== index)
    }));
  }, []);

  const applyChanges = useCallback(() => {
    if (!chartData) return;

    // Update chart metadata
    const updatedMetadata = {
      ...chartData.metadata,
      title: customization.title,
      xAxisLabel: customization.xAxisLabel,
      yAxisLabel: customization.yAxisLabel
    };

    // Update dataset styling with proper type handling
    const updatedDatasets = chartData.datasets.map((dataset, index) => {
      const colors = customization.customColors.length > 0 
        ? customization.customColors 
        : currentPalette?.colors.primary || ['#FF6384', '#36A2EB', '#FFCE56'];
      
      const backgroundColor = Array.isArray(dataset.backgroundColor) 
        ? colors.slice(0, dataset.data.length)
        : [colors[index % colors.length]];

      return {
        ...dataset,
        backgroundColor: backgroundColor as readonly string[],
        borderColor: colors[index % colors.length],
        borderWidth: customization.borderWidth,
        pointRadius: customization.pointRadius
      };
    });

    const updatedChartData: ChartData = {
      ...chartData,
      metadata: updatedMetadata,
      datasets: updatedDatasets
    };

    onChartUpdate(updatedChartData);
    onThemeChange(customization.themeId);
  }, [chartData, customization, currentPalette, onChartUpdate, onThemeChange]);

  const resetToDefaults = useCallback(() => {
    setCustomization({
      title: chartData?.metadata.title || '',
      xAxisLabel: chartData?.metadata.xAxisLabel || '',
      yAxisLabel: chartData?.metadata.yAxisLabel || '',
      showLegend: true,
      showGrid: true,
      animationEnabled: true,
      borderWidth: 2,
      pointRadius: 4,
      themeId: 'default',
      paletteId: 'default',
      customColors: [],
      fontSize: {
        title: 16,
        legend: 12,
        axis: 11
      }
    });
  }, [chartData]);

  const generateRandomColors = useCallback(() => {
    const randomColors = Array.from({ length: 6 }, () => 
      `#${Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0')}`
    );
    handleCustomizationChange('customColors', randomColors);
  }, [handleCustomizationChange]);

  if (!isVisible || !chartData) return null;

  return (
    <div className="advanced-options-overlay">
      <div className="advanced-options-panel">
        <div className="panel-header">
          <h3>Advanced Chart Options</h3>
          <button className="close-button" onClick={onClose}>×</button>
        </div>

        <div className="panel-tabs">
          <button 
            className={`tab ${activeTab === 'general' ? 'active' : ''}`}
            onClick={() => setActiveTab('general')}
          >
            General
          </button>
          <button 
            className={`tab ${activeTab === 'appearance' ? 'active' : ''}`}
            onClick={() => setActiveTab('appearance')}
          >
            Appearance
          </button>
          <button 
            className={`tab ${activeTab === 'colors' ? 'active' : ''}`}
            onClick={() => setActiveTab('colors')}
          >
            Colors
          </button>
          <button 
            className={`tab ${activeTab === 'data' ? 'active' : ''}`}
            onClick={() => setActiveTab('data')}
          >
            Data
          </button>
        </div>

        <div className="panel-content">
          {activeTab === 'general' && (
            <div className="tab-content">
              <div className="form-group">
                <label htmlFor="chart-title">Chart Title</label>
                <input
                  id="chart-title"
                  type="text"
                  value={customization.title}
                  onChange={(e) => handleCustomizationChange('title', e.target.value)}
                  placeholder="Enter chart title"
                />
              </div>

              <div className="form-group">
                <label htmlFor="x-axis-label">X-Axis Label</label>
                <input
                  id="x-axis-label"
                  type="text"
                  value={customization.xAxisLabel}
                  onChange={(e) => handleCustomizationChange('xAxisLabel', e.target.value)}
                  placeholder="X-axis label"
                />
              </div>

              <div className="form-group">
                <label htmlFor="y-axis-label">Y-Axis Label</label>
                <input
                  id="y-axis-label"
                  type="text"
                  value={customization.yAxisLabel}
                  onChange={(e) => handleCustomizationChange('yAxisLabel', e.target.value)}
                  placeholder="Y-axis label"
                />
              </div>

              <div className="form-group checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    checked={customization.showLegend}
                    onChange={(e) => handleCustomizationChange('showLegend', e.target.checked)}
                  />
                  Show Legend
                </label>
              </div>

              <div className="form-group checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    checked={customization.showGrid}
                    onChange={(e) => handleCustomizationChange('showGrid', e.target.checked)}
                  />
                  Show Grid Lines
                </label>
              </div>

              <div className="form-group checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    checked={customization.animationEnabled}
                    onChange={(e) => handleCustomizationChange('animationEnabled', e.target.checked)}
                  />
                  Enable Animations
                </label>
              </div>
            </div>
          )}

          {activeTab === 'appearance' && (
            <div className="tab-content">
              <div className="form-group">
                <label htmlFor="theme-select">Theme</label>
                <select
                  id="theme-select"
                  value={customization.themeId}
                  onChange={(e) => handleCustomizationChange('themeId', e.target.value)}
                >
                  {themes.map(theme => (
                    <option key={theme.id} value={theme.id}>{theme.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="border-width">Border Width</label>
                <input
                  id="border-width"
                  type="range"
                  min="1"
                  max="5"
                  value={customization.borderWidth}
                  onChange={(e) => handleCustomizationChange('borderWidth', parseInt(e.target.value))}
                />
                <span className="range-value">{customization.borderWidth}px</span>
              </div>

              <div className="form-group">
                <label htmlFor="point-radius">Point Radius</label>
                <input
                  id="point-radius"
                  type="range"
                  min="2"
                  max="10"
                  value={customization.pointRadius}
                  onChange={(e) => handleCustomizationChange('pointRadius', parseInt(e.target.value))}
                />
                <span className="range-value">{customization.pointRadius}px</span>
              </div>

              <div className="font-size-group">
                <h4>Font Sizes</h4>

                <div className="form-group">
                  <label htmlFor="title-font-size">Title Font Size</label>
                  <input
                    id="title-font-size"
                    type="range"
                    min="12"
                    max="24"
                    value={customization.fontSize.title}
                    onChange={(e) => handleFontSizeChange('title', parseInt(e.target.value))}
                  />
                  <span className="range-value">{customization.fontSize.title}px</span>
                </div>

                <div className="form-group">
                  <label htmlFor="legend-font-size">Legend Font Size</label>
                  <input
                    id="legend-font-size"
                    type="range"
                    min="10"
                    max="16"
                    value={customization.fontSize.legend}
                    onChange={(e) => handleFontSizeChange('legend', parseInt(e.target.value))}
                  />
                  <span className="range-value">{customization.fontSize.legend}px</span>
                </div>

                <div className="form-group">
                  <label htmlFor="axis-font-size">Axis Font Size</label>
                  <input
                    id="axis-font-size"
                    type="range"
                    min="9"
                    max="14"
                    value={customization.fontSize.axis}
                    onChange={(e) => handleFontSizeChange('axis', parseInt(e.target.value))}
                  />
                  <span className="range-value">{customization.fontSize.axis}px</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'colors' && (
            <div className="tab-content">
              <div className="form-group">
                <label htmlFor="palette-select">Color Palette</label>
                <select
                  id="palette-select"
                  value={customization.paletteId}
                  onChange={(e) => handleCustomizationChange('paletteId', e.target.value)}
                >
                  {palettes.map(palette => (
                    <option key={palette.id} value={palette.id}>{palette.name}</option>
                  ))}
                </select>
              </div>

              {currentPalette && (
                <div className="palette-preview">
                  <h4>Palette Preview</h4>
                  <div className="color-swatches">
                    {currentPalette.colors.primary.map((color, index) => (
                      <div
                        key={index}
                        className="color-swatch"
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    ))}
                  </div>
                </div>
              )}

              <div className="custom-colors-section">
                <div className="section-header">
                  <h4>Custom Colors</h4>
                  <div className="color-actions">
                    <button className="btn-secondary" onClick={addCustomColor}>
                      Add Color
                    </button>
                    <button className="btn-secondary" onClick={generateRandomColors}>
                      Random Colors
                    </button>
                  </div>
                </div>

                <div className="custom-colors-list">
                  {customization.customColors.map((color, index) => (
                    <div key={index} className="custom-color-item">
                      <input
                        type="color"
                        value={color}
                        onChange={(e) => handleColorChange(index, e.target.value)}
                      />
                      <input
                        type="text"
                        value={color}
                        onChange={(e) => handleColorChange(index, e.target.value)}
                        placeholder="#FF6384"
                      />
                      <button
                        className="remove-color-btn"
                        onClick={() => removeCustomColor(index)}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'data' && (
            <div className="tab-content">
              <div className="data-info">
                <h4>Chart Information</h4>
                <div className="info-item">
                  <span className="label">Chart Type:</span>
                  <span className="value">{chartData.metadata.chartType}</span>
                </div>
                <div className="info-item">
                  <span className="label">Data Points:</span>
                  <span className="value">{chartData.labels.length}</span>
                </div>
                <div className="info-item">
                  <span className="label">Datasets:</span>
                  <span className="value">{chartData.datasets.length}</span>
                </div>
                <div className="info-item">
                  <span className="label">Generated:</span>
                  <span className="value">
                    {chartData.metadata.generatedAt.toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="dataset-editor">
                <h4>Dataset Labels</h4>
                {chartData.datasets.map((dataset, index) => (
                  <div key={index} className="dataset-item">
                    <label>{`Dataset ${index + 1}:`}</label>
                    <input
                      type="text"
                      value={dataset.label}
                      readOnly
                      title="Dataset labels are generated based on your prompt"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="panel-actions">
          <button className="btn-secondary" onClick={resetToDefaults}>
            Reset to Defaults
          </button>
          <button className="btn-primary" onClick={applyChanges}>
            Apply Changes
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdvancedOptions;