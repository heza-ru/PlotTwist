import React, { useState } from 'react';
import './InputForm.css';

interface InputFormProps {
    onGenerate: (prompt: string, chartType?: string) => void;
    onRegenerate: () => void;
    isLoading: boolean;
    hasChart: boolean;
    error?: string;
}

const CHART_TYPES = [
    { value: '', label: 'Auto-detect' },
    { value: 'bar', label: 'Bar Chart' },
    { value: 'line', label: 'Line Chart' },
    { value: 'pie', label: 'Pie Chart' },
    { value: 'scatter', label: 'Scatter Plot' },
    { value: 'histogram', label: 'Histogram' }
];

const InputForm: React.FC<InputFormProps> = ({
    onGenerate,
    onRegenerate,
    isLoading,
    hasChart,
    error
}) => {
    const [prompt, setPrompt] = useState('');
    const [chartType, setChartType] = useState('');
    const [validationError, setValidationError] = useState('');

    const validatePrompt = (value: string): boolean => {
        if (value.length < 5) {
            setValidationError('Prompt must be at least 5 characters long');
            return false;
        }
        if (value.length > 500) {
            setValidationError('Prompt must be less than 500 characters');
            return false;
        }
        setValidationError('');
        return true;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (validatePrompt(prompt)) {
            onGenerate(prompt, chartType || undefined);
        }
    };

    const handlePromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const value = e.target.value;
        setPrompt(value);
        if (validationError && value.length >= 5 && value.length <= 500) {
            setValidationError('');
        }
    };

    return (
        <div className="input-form">
            <form onSubmit={handleSubmit} className="form-container">
                <div className="input-section">
                    <div className="input-wrapper">
                        <textarea
                            value={prompt}
                            onChange={handlePromptChange}
                            placeholder="Enter any prompt to generate a chart... (e.g., 'unicorn startups vs coffee consumption')"
                            className={`prompt-input ${validationError || error ? 'error' : ''}`}
                            disabled={isLoading}
                            rows={3}
                        />
                        <div className="input-actions">
                            <button
                                type="submit"
                                className="generate-button primary"
                                disabled={isLoading || !prompt.trim()}
                            >
                                {isLoading ? (
                                    <>
                                        <span className="loading-spinner"></span>
                                        Generating...
                                    </>
                                ) : (
                                    <>
                                        <span className="button-icon">✨</span>
                                        Generate Chart
                                    </>
                                )}
                            </button>

                            {hasChart && (
                                <button
                                    type="button"
                                    onClick={onRegenerate}
                                    className="regenerate-button secondary"
                                    disabled={isLoading}
                                >
                                    <span className="button-icon">🔄</span>
                                    Regenerate
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="form-options">
                        <div className="chart-type-selector">
                            <label htmlFor="chartType" className="selector-label">
                                Chart Type:
                            </label>
                            <select
                                id="chartType"
                                value={chartType}
                                onChange={(e) => setChartType(e.target.value)}
                                className="chart-type-select"
                                disabled={isLoading}
                            >
                                {CHART_TYPES.map((type) => (
                                    <option key={type.value} value={type.value}>
                                        {type.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="character-count">
                            <span className={`count ${prompt.length > 450 ? 'warning' : prompt.length > 400 ? 'caution' : ''}`}>
                                {prompt.length}/500
                            </span>
                        </div>
                    </div>
                </div>

                {(validationError || error) && (
                    <div className="error-message">
                        <span className="error-icon">⚠️</span>
                        {validationError || error}
                    </div>
                )}
            </form>
        </div>
    );
};

export default InputForm;