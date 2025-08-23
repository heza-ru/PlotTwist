import React, { useState, useCallback, useMemo, useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import './InputForm.css';

interface InputFormProps {
    onGenerate: (prompt: string, chartType?: string, autoMode?: boolean) => void;
    onRegenerate: (chartType?: string, autoMode?: boolean) => void;
    isLoading: boolean;
    hasChart: boolean;
    error?: string;
    prompt: string;
    setPrompt: (prompt: string) => void;
}

export interface InputFormRef {
    focus: () => void;
    clear: () => void;
    getTextarea: () => HTMLTextAreaElement | null;
}

const CHART_TYPES = [
    { value: 'bar', label: 'Bar', image: '/Bar.57e63275.png' },
    { value: 'line', label: 'Line', image: '/Line.d6405f58.png' },
    { value: 'pie', label: 'Pie', image: '/Pie.8bc1c5e7.png' },
    { value: 'scatter', label: 'Scatter', image: '/Scatter.2bf9f004.png' },
    { value: 'radar', label: 'Radar', image: '/Radar.80929179.png' },
    { value: 'bubble', label: 'Bubble', image: '/Bubble.641eeb49.png' },
    { value: 'area', label: 'Area', image: '/Area.d203104d.png' },
    { value: 'heatmap', label: 'Heatmap', image: '/Heatmap.29e6f467.png' },
    { value: 'wordcloud', label: 'Word Cloud', image: '/Wordcloud.b57e4cf7.png' },
    { value: 'sankey', label: 'Sankey', image: '/Sankey.6a8c02e0.png' },
    { value: 'themeriver', label: 'Theme River', image: '/ThemeRiver.65dcff3a.png' },
    { value: 'stacked-bar', label: 'Stacked Bar', image: '/Stackedbar.ed402a84.png' },
    { value: 'sunburst', label: 'Sunburst', image: '/Sunburst.b3994762.png' },
    { value: 'funnel', label: 'Funnel', image: '/Funnel.b6042afd.png' },
    { value: 'treemap', label: 'Treemap', image: '/Treemap.4fd121ef.png' },
    { value: 'candlestick', label: 'Candlestick', image: '/Candlestick.856aaa54.png' },
    { value: 'flow', label: 'Flow Chart', image: '/Flow.fde77a06.png' },
    { value: 'gantt', label: 'Gantt', image: '/Gantt.76fb9efc.png' }
];

const InputForm = React.memo(forwardRef<InputFormRef, InputFormProps>(({
    onGenerate,
    onRegenerate,
    isLoading,
    hasChart,
    error,
    prompt,
    setPrompt
}, ref) => {
    const [chartType, setChartType] = useState('');
    const [isAutoMode, setIsAutoMode] = useState(true);
    const [validationError, setValidationError] = useState('');
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // Expose methods through ref
    useImperativeHandle(ref, () => ({
        focus: () => textareaRef.current?.focus(),
        clear: () => {
            setPrompt('');
            textareaRef.current?.focus();
        },
        getTextarea: () => textareaRef.current
    }), [setPrompt]);

    // Auto-resize textarea
    const autoResize = useCallback(() => {
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = 'auto';
            textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
        }
    }, []);

    useEffect(() => {
        autoResize();
    }, [prompt, autoResize]);

    const validatePrompt = useCallback((value: string): boolean => {
        if (value.trim().length < 3) {
            setValidationError('Please write at least 3 characters');
            return false;
        }
        setValidationError('');
        return true;
    }, []);

    const handleSubmit = useCallback((e: React.FormEvent) => {
        e.preventDefault();
        if (validatePrompt(prompt)) {
            if (!isAutoMode && !chartType) {
                setValidationError('Please select a chart type or enable auto selection');
                return;
            }
            const selectedChartType = isAutoMode ? undefined : chartType;
            onGenerate(prompt, selectedChartType, isAutoMode);
        }
    }, [isAutoMode, chartType, prompt, onGenerate, validatePrompt]);

    const handlePromptChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const value = e.target.value;
        setPrompt(value);
        if (validationError && value.trim().length >= 3) {
            setValidationError('');
        }
        autoResize();
    }, [setPrompt, validationError, autoResize]);

    const handleAutoModeToggle = useCallback(() => {
        setIsAutoMode(!isAutoMode);
        if (validationError.includes('select a chart type')) {
            setValidationError('');
        }
    }, [isAutoMode, validationError]);

    const handleChartTypeSelect = useCallback((selectedType: string) => {
        setChartType(chartType === selectedType ? '' : selectedType);
        if (validationError.includes('select a chart type')) {
            setValidationError('');
        }
    }, [chartType, validationError]);

    return (
        <div className="input-form">
            <form onSubmit={handleSubmit} className="form-container">
                {/* Main Input Section */}
                <div className="input-section">
                    <div className="input-header">
                        <h2 className="input-title">What would you like to visualize?</h2>
                        <p className="input-description">Describe your data or ask for a chart type</p>
                    </div>
                    
                    <div className="textarea-container">
                        <textarea
                            ref={textareaRef}
                            value={prompt}
                            onChange={handlePromptChange}
                            placeholder="e.g., Show me sales data by quarter, or compare different fruit nutrition values..."
                            className={`prompt-textarea ${validationError ? 'error' : ''}`}
                            disabled={isLoading}
                            rows={3}
                        />
                        <div className="char-count">
                            {prompt.length}/500
                        </div>
                    </div>
                    
                    {(validationError || error) && (
                        <div className="error-message">
                            {validationError || error}
                        </div>
                    )}
                </div>

                {/* Chart Type Selection */}
                <div className="chart-section">
                    <div className="auto-mode-toggle">
                        <label className="toggle-label">
                            <input
                                type="checkbox"
                                checked={isAutoMode}
                                onChange={handleAutoModeToggle}
                                disabled={isLoading}
                            />
                            <span className="toggle-switch"></span>
                            <span className="toggle-text">Auto-select chart type</span>
                        </label>
                    </div>
                    
                    {!isAutoMode && (
                        <div className="chart-types">
                            <div className="chart-selection-label">Choose Chart Type</div>
                            <div className="chart-type-grid">
                                {CHART_TYPES.map((type) => (
                                    <button
                                        key={type.value}
                                        type="button"
                                        className={`chart-type-option ${chartType === type.value ? 'selected' : ''}`}
                                        onClick={() => handleChartTypeSelect(type.value)}
                                        disabled={isLoading}
                                    >
                                        <div className="chart-icon">
                                            <img 
                                                src={type.image} 
                                                alt={`${type.label} chart`}
                                                onError={(e) => {
                                                    const target = e.target as HTMLImageElement;
                                                    target.style.display = 'none';
                                                    const fallback = target.parentElement?.querySelector('.chart-fallback');
                                                    if (fallback) {
                                                        (fallback as HTMLElement).style.display = 'block';
                                                    }
                                                }}
                                            />
                                            <div className="chart-fallback" style={{display: 'none'}}>
                                                {type.label.charAt(0)}
                                            </div>
                                        </div>
                                        <div className="chart-info">
                                            <span className="chart-label">{type.label}</span>
                                            <span className="chart-type">{type.value}</span>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Action Buttons */}
                <div className="action-section">
                    <button
                        type="submit"
                        className="generate-btn primary"
                        disabled={isLoading || !prompt.trim()}
                    >
                        {isLoading ? (
                            <>
                                <span className="loading-spinner"></span>
                                Generating...
                            </>
                        ) : (
                            <>
                                ✨ Generate Chart
                            </>
                        )}
                    </button>
                    
                    {hasChart && (
                        <button
                            type="button"
                            className="regenerate-btn secondary"
                            onClick={() => onRegenerate(isAutoMode ? undefined : chartType, isAutoMode)}
                            disabled={isLoading}
                        >
                            🔄 Regenerate
                        </button>
                    )}
                </div>
            </form>
        </div>
    );
}));

export default InputForm;
