import { ChartData, ChartType, ChartMetadata, Dataset } from '../types';
import WordLibrary from './WordLibrary';

export class PerspectiveDataGenerator {
    private wordLibrary: WordLibrary;

    constructor() {
        this.wordLibrary = WordLibrary.getInstance();
    }

    /**
     * Generate comprehensive data for Perspective charts with multiple dimensions
     */
    generatePerspectiveData(
        prompt: string,
        chartType: ChartType,
        dataPoints: number = 12,
        complexity: 'simple' | 'medium' | 'complex' = 'medium'
    ): ChartData {
        const keywords = this.extractKeywordsFromPrompt(prompt);
        const metadata = this.createMetadata(prompt, chartType);
        
        let labels: string[];
        let datasets: Dataset[];

        switch (chartType) {
            case 'bar':
            case 'line':
            case 'area':
                ({ labels, datasets } = this.generateTimeSeriesData(keywords, dataPoints, complexity));
                break;
            case 'pie':
            case 'doughnut':
                ({ labels, datasets } = this.generateCategoricalData(keywords, dataPoints, complexity));
                break;
            case 'scatter':
                ({ labels, datasets } = this.generateScatterData(keywords, dataPoints, complexity));
                break;
            case 'radar':
                ({ labels, datasets } = this.generateRadarData(keywords, dataPoints, complexity));
                break;
            case 'bubble':
                ({ labels, datasets } = this.generateBubbleData(keywords, dataPoints, complexity));
                break;
            case 'heatmap':
                ({ labels, datasets } = this.generateHeatmapData(keywords, dataPoints, complexity));
                break;
            case 'stacked-bar':
                ({ labels, datasets } = this.generateStackedData(keywords, dataPoints, complexity));
                break;
            case 'themeriver':
                ({ labels, datasets } = this.generateThemeRiverData(keywords, dataPoints, complexity));
                break;
            case 'funnel':
                ({ labels, datasets } = this.generateFunnelData(keywords, dataPoints, complexity));
                break;
            case 'treemap':
                ({ labels, datasets } = this.generateTreemapData(keywords, dataPoints, complexity));
                break;
            case 'sunburst':
                ({ labels, datasets } = this.generateSunburstData(keywords, dataPoints, complexity));
                break;
            case 'sankey':
                ({ labels, datasets } = this.generateSankeyData(keywords, dataPoints, complexity));
                break;
            case 'candlestick':
                ({ labels, datasets } = this.generateCandlestickData(keywords, dataPoints, complexity));
                break;
            case 'flow':
                ({ labels, datasets } = this.generateFlowData(keywords, dataPoints, complexity));
                break;
            case 'gantt':
                ({ labels, datasets } = this.generateGanttData(keywords, dataPoints, complexity));
                break;
            case 'wordcloud':
                ({ labels, datasets } = this.generateWordcloudData(keywords, dataPoints, complexity));
                break;
            default:
                ({ labels, datasets } = this.generateTimeSeriesData(keywords, dataPoints, complexity));
        }

        return {
            labels,
            datasets,
            metadata
        };
    }

    /**
     * Generate time series data with multiple metrics
     */
    private generateTimeSeriesData(
        keywords: string[],
        dataPoints: number,
        complexity: 'simple' | 'medium' | 'complex'
    ): { labels: string[]; datasets: Dataset[] } {
        const timeLabels = this.generateTimeLabels(dataPoints);
        const numDatasets = complexity === 'simple' ? 1 : complexity === 'medium' ? 2 : 3;
        
        const datasets: Dataset[] = [];
        const colors: readonly string[] = this.getColorPalette(numDatasets);

        for (let i = 0; i < numDatasets; i++) {
            const baseValue = this.getRandomValue(50, 200);
            const trend = this.getRandomValue(-0.1, 0.1);
            const seasonality = this.getRandomValue(0.05, 0.15);
            
            const data = timeLabels.map((_, index) => {
                const trendComponent = baseValue * (1 + trend * index);
                const seasonalComponent = Math.sin((index / dataPoints) * 2 * Math.PI) * seasonality * baseValue;
                const noiseComponent = this.getRandomValue(-0.1, 0.1) * baseValue;
                
                return Math.max(0, Math.round(trendComponent + seasonalComponent + noiseComponent));
            });

            datasets.push({
                label: this.generateDatasetLabel(keywords, i),
                data,
                backgroundColor: [colors[i]],
                borderColor: colors[i],
                borderWidth: 2,
                fill: false,
                tension: 0.4
            });
        }

        return { labels: timeLabels, datasets };
    }

    /**
     * Generate categorical data with hierarchical structure
     */
    private generateCategoricalData(
        keywords: string[],
        dataPoints: number,
        complexity: 'simple' | 'medium' | 'complex'
    ): { labels: string[]; datasets: Dataset[] } {
        const categories = this.generateCategories(keywords, dataPoints);
        const numDatasets = complexity === 'simple' ? 1 : 2;
        
        const datasets: Dataset[] = [];
        const colors: readonly string[] = this.getColorPalette(dataPoints);

        for (let i = 0; i < numDatasets; i++) {
            const data = categories.map(() => this.getRandomValue(10, 100));
            
            datasets.push({
                label: this.generateDatasetLabel(keywords, i),
                data,
                backgroundColor: colors,
                borderColor: colors[0],
                borderWidth: 2
            });
        }

        return { labels: categories, datasets };
    }

    /**
     * Generate scatter plot data with correlation
     */
    private generateScatterData(
        keywords: string[],
        dataPoints: number,
        complexity: 'simple' | 'medium' | 'complex'
    ): { labels: string[]; datasets: Dataset[] } {
        const labels = Array.from({ length: dataPoints }, (_, i) => `Point ${i + 1}`);
        const numDatasets = complexity === 'simple' ? 1 : 2;
        
        const datasets: Dataset[] = [];
        const colors: readonly string[] = this.getColorPalette(numDatasets);

        for (let i = 0; i < numDatasets; i++) {
            const correlation = this.getRandomValue(-0.8, 0.8);
            const baseX = this.getRandomValue(0, 100);
            const baseY = this.getRandomValue(0, 100);
            
            const data = labels.map((_, index) => {
                const x = baseX + index * 2 + this.getRandomValue(-5, 5);
                const y = baseY + correlation * index * 2 + this.getRandomValue(-10, 10);
                return { x, y };
            });

            datasets.push({
                label: this.generateDatasetLabel(keywords, i),
                data,
                backgroundColor: [colors[i]],
                borderColor: colors[i],
                borderWidth: 1,
                pointRadius: 6
            });
        }

        return { labels, datasets };
    }

    /**
     * Generate radar/spider chart data
     */
    private generateRadarData(
        keywords: string[],
        dataPoints: number,
        complexity: 'simple' | 'medium' | 'complex'
    ): { labels: string[]; datasets: Dataset[] } {
        const dimensions = this.generateRadarDimensions(keywords, dataPoints);
        const numDatasets = complexity === 'simple' ? 1 : 2;
        
        const datasets: Dataset[] = [];
        const colors = this.getColorPalette(numDatasets);

        for (let i = 0; i < numDatasets; i++) {
            const data = dimensions.map(() => this.getRandomValue(20, 100));
            
            datasets.push({
                label: this.generateDatasetLabel(keywords, i),
                data,
                backgroundColor: colors[i] + '33',
                borderColor: colors[i],
                borderWidth: 3,
                fill: true
            });
        }

        return { labels: dimensions, datasets };
    }

    /**
     * Generate bubble chart data with size variation
     */
    private generateBubbleData(
        keywords: string[],
        dataPoints: number,
        complexity: 'simple' | 'medium' | 'complex'
    ): { labels: string[]; datasets: Dataset[] } {
        const labels = Array.from({ length: dataPoints }, (_, i) => `Bubble ${i + 1}`);
        const numDatasets = complexity === 'simple' ? 1 : 2;
        
        const datasets: Dataset[] = [];
        const colors = this.getColorPalette(numDatasets);

        for (let i = 0; i < numDatasets; i++) {
            const data = labels.map(() => ({
                x: this.getRandomValue(0, 100),
                y: this.getRandomValue(0, 100),
                r: this.getRandomValue(5, 25)
            }));

            datasets.push({
                label: this.generateDatasetLabel(keywords, i),
                data,
                backgroundColor: colors[i] + '80',
                borderColor: colors[i],
                borderWidth: 1
            });
        }

        return { labels, datasets };
    }

    /**
     * Generate heatmap data with patterns
     */
    private generateHeatmapData(
        keywords: string[],
        dataPoints: number,
        complexity: 'simple' | 'medium' | 'complex'
    ): { labels: string[]; datasets: Dataset[] } {
        const rows = Math.ceil(Math.sqrt(dataPoints));
        const cols = Math.ceil(dataPoints / rows);
        
        const rowLabels = Array.from({ length: rows }, (_, i) => `Row ${i + 1}`);
        const colLabels = Array.from({ length: cols }, (_, i) => `Col ${i + 1}`);
        
        const data = rowLabels.map((_, rowIndex) => {
            return colLabels.map((_, colIndex) => {
                const distance = Math.sqrt(rowIndex * rowIndex + colIndex * colIndex);
                return Math.max(0, Math.round(100 - distance * 10 + this.getRandomValue(-5, 5)));
            });
        });

        const datasets: Dataset[] = [{
            label: 'Heatmap Values',
            data: data.flat(),
            backgroundColor: this.getHeatmapColors(data.flat()),
            borderColor: '#ffffff',
            borderWidth: 1
        }];

        return { labels: colLabels, datasets };
    }

    /**
     * Generate stacked bar data
     */
    private generateStackedData(
        keywords: string[],
        dataPoints: number,
        complexity: 'simple' | 'medium' | 'complex'
    ): { labels: string[]; datasets: Dataset[] } {
        const categories = this.generateCategories(keywords, dataPoints);
        const numDatasets = complexity === 'simple' ? 2 : complexity === 'medium' ? 3 : 4;
        
        const datasets: Dataset[] = [];
        const colors = this.getColorPalette(numDatasets);

        for (let i = 0; i < numDatasets; i++) {
            const data = categories.map(() => this.getRandomValue(10, 50));
            
            datasets.push({
                label: this.generateDatasetLabel(keywords, i),
                data,
                backgroundColor: colors[i],
                borderColor: colors[i],
                borderWidth: 1
            });
        }

        return { labels: categories, datasets };
    }

    /**
     * Generate theme river data
     */
    private generateThemeRiverData(
        keywords: string[],
        dataPoints: number,
        complexity: 'simple' | 'medium' | 'complex'
    ): { labels: string[]; datasets: Dataset[] } {
        const timeLabels = this.generateTimeLabels(dataPoints);
        const numDatasets = complexity === 'simple' ? 2 : 3;
        
        const datasets: Dataset[] = [];
        const colors = this.getColorPalette(numDatasets);

        for (let i = 0; i < numDatasets; i++) {
            const baseValue = this.getRandomValue(20, 80);
            const trend = this.getRandomValue(-0.05, 0.05);
            
            const data = timeLabels.map((_, index) => {
                const trendComponent = baseValue * (1 + trend * index);
                const seasonalComponent = Math.sin((index / dataPoints) * 2 * Math.PI) * 0.2 * baseValue;
                return Math.max(0, Math.round(trendComponent + seasonalComponent));
            });

            datasets.push({
                label: this.generateDatasetLabel(keywords, i),
                data,
                backgroundColor: colors[i] + '80',
                borderColor: colors[i],
                borderWidth: 0,
                fill: true
            });
        }

        return { labels: timeLabels, datasets };
    }

    /**
     * Generate funnel data
     */
    private generateFunnelData(
        keywords: string[],
        dataPoints: number,
        complexity: 'simple' | 'medium' | 'complex'
    ): { labels: string[]; datasets: Dataset[] } {
        const stages = this.generateFunnelStages(keywords, dataPoints);
        const baseValue = 100;
        
        const data = stages.map((_, index) => {
            const conversionRate = Math.pow(0.7, index) + this.getRandomValue(-0.1, 0.1);
            return Math.max(5, Math.round(baseValue * conversionRate));
        });

        const datasets: Dataset[] = [{
            label: 'Conversion Rate',
            data,
            backgroundColor: this.getFunnelColors(dataPoints),
            borderColor: '#ffffff',
            borderWidth: 1
        }];

        return { labels: stages, datasets };
    }

    /**
     * Generate treemap data
     */
    private generateTreemapData(
        keywords: string[],
        dataPoints: number,
        complexity: 'simple' | 'medium' | 'complex'
    ): { labels: string[]; datasets: Dataset[] } {
        const categories = this.generateCategories(keywords, dataPoints);
        const data = categories.map(() => this.getRandomValue(10, 100));
        
        const datasets: Dataset[] = [{
            label: 'Treemap Values',
            data,
            backgroundColor: this.getColorPalette(dataPoints),
            borderColor: '#ffffff',
            borderWidth: 1
        }];

        return { labels: categories, datasets };
    }

    /**
     * Generate sunburst data
     */
    private generateSunburstData(
        keywords: string[],
        dataPoints: number,
        complexity: 'simple' | 'medium' | 'complex'
    ): { labels: string[]; datasets: Dataset[] } {
        const categories = this.generateCategories(keywords, dataPoints);
        const data = categories.map(() => this.getRandomValue(10, 100));
        
        const datasets: Dataset[] = [{
            label: 'Sunburst Values',
            data,
            backgroundColor: this.getColorPalette(dataPoints),
            borderColor: '#ffffff',
            borderWidth: 1
        }];

        return { labels: categories, datasets };
    }

    /**
     * Generate sankey data
     */
    private generateSankeyData(
        keywords: string[],
        dataPoints: number,
        complexity: 'simple' | 'medium' | 'complex'
    ): { labels: string[]; datasets: Dataset[] } {
        const nodes = this.generateSankeyNodes(keywords, dataPoints);
        const data = nodes.map(() => this.getRandomValue(10, 100));
        
        const datasets: Dataset[] = [{
            label: 'Flow Values',
            data,
            backgroundColor: this.getColorPalette(dataPoints),
            borderColor: '#ffffff',
            borderWidth: 1
        }];

        return { labels: nodes, datasets };
    }

    /**
     * Generate candlestick data
     */
    private generateCandlestickData(
        keywords: string[],
        dataPoints: number,
        complexity: 'simple' | 'medium' | 'complex'
    ): { labels: string[]; datasets: Dataset[] } {
        const timeLabels = this.generateTimeLabels(dataPoints);
        const basePrice = 100;
        
        const data = timeLabels.map((_, index) => {
            const open = basePrice + this.getRandomValue(-20, 20);
            const high = open + this.getRandomValue(5, 15);
            const low = open - this.getRandomValue(5, 15);
            const close = open + this.getRandomValue(-15, 15);
            
            return { open, high, low, close };
        });

        const datasets: Dataset[] = [{
            label: 'Stock Price',
            data,
            backgroundColor: this.getCandlestickColors(data),
            borderColor: '#ffffff',
            borderWidth: 1
        }];

        return { labels: timeLabels, datasets };
    }

    /**
     * Generate flow data
     */
    private generateFlowData(
        keywords: string[],
        dataPoints: number,
        complexity: 'simple' | 'medium' | 'complex'
    ): { labels: string[]; datasets: Dataset[] } {
        const processes = this.generateProcesses(keywords, dataPoints);
        const data = processes.map(() => this.getRandomValue(10, 100));
        
        const datasets: Dataset[] = [{
            label: 'Process Duration',
            data,
            backgroundColor: this.getColorPalette(dataPoints),
            borderColor: '#ffffff',
            borderWidth: 1
        }];

        return { labels: processes, datasets };
    }

    /**
     * Generate gantt data
     */
    private generateGanttData(
        keywords: string[],
        dataPoints: number,
        complexity: 'simple' | 'medium' | 'complex'
    ): { labels: string[]; datasets: Dataset[] } {
        const tasks = this.generateTasks(keywords, dataPoints);
        const data = tasks.map(() => this.getRandomValue(5, 30));
        
        const datasets: Dataset[] = [{
            label: 'Task Duration',
            data,
            backgroundColor: this.getColorPalette(dataPoints),
            borderColor: '#ffffff',
            borderWidth: 1
        }];

        return { labels: tasks, datasets };
    }

    /**
     * Generate wordcloud data
     */
    private generateWordcloudData(
        keywords: string[],
        dataPoints: number,
        complexity: 'simple' | 'medium' | 'complex'
    ): { labels: string[]; datasets: Dataset[] } {
        const words = this.generateWords(keywords, dataPoints);
        const data = words.map(() => this.getRandomValue(10, 100));
        
        const datasets: Dataset[] = [{
            label: 'Word Frequency',
            data,
            backgroundColor: this.getColorPalette(dataPoints),
            borderColor: '#ffffff',
            borderWidth: 1
        }];

        return { labels: words, datasets };
    }

    // Helper methods
    private extractKeywordsFromPrompt(prompt: string): string[] {
        const words = prompt.toLowerCase().split(/\s+/);
        return words.filter(word => word.length > 3);
    }

    private createMetadata(prompt: string, chartType: ChartType): ChartMetadata {
        return {
            id: `chart_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            title: `Generated ${chartType} Chart`,
            chartType,
            xAxisLabel: 'Categories',
            yAxisLabel: 'Values',
            generatedAt: new Date(),
            originalPrompt: prompt,
            dataPoints: 12
        };
    }

    private generateTimeLabels(dataPoints: number): string[] {
        const labels = [];
        const now = new Date();
        
        for (let i = dataPoints - 1; i >= 0; i--) {
            const date = new Date(now);
            date.setDate(date.getDate() - i);
            labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
        }
        
        return labels;
    }

    private generateCategories(keywords: string[], count: number): string[] {
        const baseCategories = keywords.length > 0 ? keywords : ['Category A', 'Category B', 'Category C'];
        const categories = [];
        
        for (let i = 0; i < count; i++) {
            if (i < baseCategories.length) {
                categories.push(baseCategories[i]);
            } else {
                categories.push(`${baseCategories[i % baseCategories.length]} ${Math.floor(i / baseCategories.length) + 1}`);
            }
        }
        
        return categories;
    }

    private generateDatasetLabel(keywords: string[], index: number): string {
        if (keywords.length > 0) {
            return `${keywords[index % keywords.length]} ${index + 1}`;
        }
        return `Dataset ${index + 1}`;
    }

    private getRandomValue(min: number, max: number): number {
        return Math.random() * (max - min) + min;
    }

    private getColorPalette(count: number): string[] {
        const colors = [
            '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF',
            '#FF9F40', '#FF6384', '#C9CBCF', '#4BC0C0', '#FF6384',
            '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40'
        ];
        
        return colors.slice(0, count);
    }

    private getHeatmapColors(data: number[]): string[] {
        return data.map(value => {
            const intensity = Math.min(255, Math.max(0, Math.round((value / 100) * 255)));
            return `rgba(74, 158, 255, ${intensity / 255})`;
        });
    }

    private getFunnelColors(count: number): string[] {
        const colors = ['#FF6384', '#FF9F40', '#FFCE56', '#4BC0C0', '#36A2EB'];
        return colors.slice(0, count);
    }

    private getCandlestickColors(data: any[]): string[] {
        return data.map(({ open, close }) => 
            close >= open ? '#4BC0C0' : '#FF6384'
        );
    }

    private generateRadarDimensions(keywords: string[], count: number): string[] {
        const dimensions = ['Performance', 'Quality', 'Efficiency', 'Innovation', 'Growth'];
        return dimensions.slice(0, count);
    }

    private generateFunnelStages(keywords: string[], count: number): string[] {
        const stages = ['Awareness', 'Interest', 'Consideration', 'Intent', 'Purchase'];
        return stages.slice(0, count);
    }

    private generateSankeyNodes(keywords: string[], count: number): string[] {
        const nodes = ['Source', 'Process', 'Output', 'Target', 'Result'];
        return nodes.slice(0, count);
    }

    private generateProcesses(keywords: string[], count: number): string[] {
        const processes = ['Input', 'Processing', 'Output', 'Validation', 'Delivery'];
        return processes.slice(0, count);
    }

    private generateTasks(keywords: string[], count: number): string[] {
        const tasks = ['Planning', 'Development', 'Testing', 'Deployment', 'Maintenance'];
        return tasks.slice(0, count);
    }

    private generateWords(keywords: string[], count: number): string[] {
        const words = keywords.length > 0 ? keywords : ['Data', 'Analysis', 'Visualization', 'Insights', 'Trends'];
        return words.slice(0, count);
    }
}
