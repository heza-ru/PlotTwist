import { describe, it, expect } from 'vitest';
import { DataFabricator } from '../services/DataFabricator';
import { ExtractedKeywords } from '../types';

describe('Enhanced DataFabricator', () => {
  const fabricator = new DataFabricator();

  describe('generateDataFromPrompt', () => {
    it('should extract and use numeric values from prompts', () => {
      const prompt = 'Show me sales data: 5 million in Q1, 7.2 million in Q2, and 3.5 million in Q3';
      const keywords: ExtractedKeywords = {
        entities: ['sales', 'data'],
        metrics: ['million'],
        timeReferences: ['Q1', 'Q2', 'Q3'],
        relationships: []
      };

      const chartData = fabricator.generateDataFromPrompt(prompt, keywords, 'line', 6);

      expect(chartData.labels).toContain('Q1');
      expect(chartData.labels).toContain('Q2');
      expect(chartData.labels).toContain('Q3');
      expect(chartData.datasets[0].data[0]).toBeCloseTo(5000000, -5); // 5 million
      expect(chartData.datasets[0].data[1]).toBeCloseTo(7200000, -5); // 7.2 million
      expect(chartData.datasets[0].data[2]).toBeCloseTo(3500000, -5); // 3.5 million
    });

    it('should handle percentage values in prompts', () => {
      const prompt = 'Market share: Company A has 25% and Company B has 35%';
      const keywords: ExtractedKeywords = {
        entities: ['Company A', 'Company B'],
        metrics: ['25%', '35%'],
        timeReferences: [],
        relationships: []
      };

      const chartData = fabricator.generateDataFromPrompt(prompt, keywords, 'bar', 4);

      expect(chartData.labels).toContain('Company A');
      expect(chartData.labels).toContain('Company B');
      expect(chartData.datasets[0].data[0]).toBe(25);
      expect(chartData.datasets[0].data[1]).toBe(35);
    });

    it('should handle dollar amounts in prompts', () => {
      const prompt = 'Revenue: $2.5M in January, $3.1M in February';
      const keywords: ExtractedKeywords = {
        entities: ['Revenue'],
        metrics: ['$2.5M', '$3.1M'],
        timeReferences: ['January', 'February'],
        relationships: []
      };

      const chartData = fabricator.generateDataFromPrompt(prompt, keywords, 'line', 4);

      expect(chartData.labels).toContain('January');
      expect(chartData.labels).toContain('February');
      expect(chartData.datasets[0].data[0]).toBeCloseTo(2500000, -5); // $2.5M
      expect(chartData.datasets[0].data[1]).toBeCloseTo(3100000, -5); // $3.1M
    });

    it('should create meaningful titles from prompt content', () => {
      const prompt = 'Show quarterly sales performance for TechCorp';
      const keywords: ExtractedKeywords = {
        entities: ['TechCorp'],
        metrics: ['sales', 'performance'],
        timeReferences: ['quarterly'],
        relationships: []
      };

      const chartData = fabricator.generateDataFromPrompt(prompt, keywords, 'line', 4);

      expect(chartData.metadata.title).toContain('TechCorp');
      expect(chartData.metadata.title).toContain('sales');
    });

    it('should generate appropriate axis labels from prompt content', () => {
      const prompt = 'Compare user growth vs revenue over time';
      const keywords: ExtractedKeywords = {
        entities: ['user', 'revenue'],
        metrics: ['growth'],
        timeReferences: ['over time'],
        relationships: ['vs']
      };

      const chartData = fabricator.generateDataFromPrompt(prompt, keywords, 'line', 6);

      expect(chartData.metadata.xAxisLabel).toBe('Time Period');
      expect(chartData.metadata.yAxisLabel).toBe('growth');
    });
  });

  describe('Entity-based label generation', () => {
    it('should use actual entities from prompts as labels', () => {
      const prompt = 'Compare performance of Team Alpha, Team Beta, and Team Gamma';
      const keywords: ExtractedKeywords = {
        entities: ['Team Alpha', 'Team Beta', 'Team Gamma'],
        metrics: ['performance'],
        timeReferences: [],
        relationships: ['Compare']
      };

      const chartData = fabricator.generateDataFromPrompt(prompt, keywords, 'bar', 6);

      expect(chartData.labels).toContain('Team Alpha');
      expect(chartData.labels).toContain('Team Beta');
      expect(chartData.labels).toContain('Team Gamma');
    });
  });

  describe('Time-based label generation', () => {
    it('should use time references from prompts', () => {
      const prompt = 'Show monthly trends from January to December 2023';
      const keywords: ExtractedKeywords = {
        entities: ['trends'],
        metrics: [],
        timeReferences: ['monthly', 'January', 'December', '2023'],
        relationships: []
      };

      const chartData = fabricator.generateDataFromPrompt(prompt, keywords, 'line', 12);

      expect(chartData.labels).toContain('January');
      expect(chartData.labels).toContain('December');
    });
  });
});
