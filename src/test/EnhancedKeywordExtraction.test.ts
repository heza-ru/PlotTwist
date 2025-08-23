import { describe, it, expect } from 'vitest';
import { PromptProcessor } from '../services/PromptProcessor';
import { DataFabricator } from '../services/DataFabricator';

describe('Enhanced Keyword Extraction', () => {
  const promptProcessor = new PromptProcessor();
  const dataFabricator = new DataFabricator();

  describe('Technical Term Extraction', () => {
    it('should extract GPT-5 pro, extended reasoning, SOTA, GPQA, and 88.4% from the prompt', () => {
      const prompt = "With GPT‑5 pro's extended reasoning, the model also sets a new SOTA on GPQA, scoring 88.4% without tools.";
      
      const keywords = promptProcessor.extractKeywords(prompt);
      
      // Check entities
      expect(keywords.entities).toContain('GPT-5');
      expect(keywords.entities).toContain('pro');
      expect(keywords.entities).toContain('extended');
      expect(keywords.entities).toContain('reasoning');
      expect(keywords.entities).toContain('SOTA');
      expect(keywords.entities).toContain('GPQA');
      
      // Check metrics
      expect(keywords.metrics).toContain('88.4%');
      expect(keywords.metrics).toContain('88.4% on GPQA');
      
      console.log('Extracted entities:', keywords.entities);
      console.log('Extracted metrics:', keywords.metrics);
    });

    it('should handle model version patterns correctly', () => {
      const prompt = "Compare GPT-4o vs GPT-4 Turbo vs Claude 3.5 Sonnet";
      
      const keywords = promptProcessor.extractKeywords(prompt);
      
      expect(keywords.entities).toContain('GPT-4o');
      expect(keywords.entities).toContain('GPT-4');
      expect(keywords.entities).toContain('Turbo');
      expect(keywords.entities).toContain('Claude');
      expect(keywords.entities).toContain('3.5');
      expect(keywords.entities).toContain('Sonnet');
      
      console.log('Model entities:', keywords.entities);
    });

    it('should extract benchmark names correctly', () => {
      const prompt = "Performance on MMLU, ARC, and HellaSWAG benchmarks";
      
      const keywords = promptProcessor.extractKeywords(prompt);
      
      expect(keywords.entities).toContain('MMLU');
      expect(keywords.entities).toContain('ARC');
      expect(keywords.entities).toContain('HellaSWAG');
      expect(keywords.entities).toContain('benchmarks');
      
      console.log('Benchmark entities:', keywords.entities);
    });

    it('should extract technical performance metrics', () => {
      const prompt = "Accuracy: 95.2% on MATH, 87.3% on Code, 92.1% on Reasoning";
      
      const keywords = promptProcessor.extractKeywords(prompt);
      
      expect(keywords.metrics).toContain('95.2%');
      expect(keywords.metrics).toContain('87.3%');
      expect(keywords.metrics).toContain('92.1%');
      expect(keywords.entities).toContain('MATH');
      expect(keywords.entities).toContain('Code');
      expect(keywords.entities).toContain('Reasoning');
      
      console.log('Technical metrics:', keywords.metrics);
      console.log('Technical entities:', keywords.entities);
    });
  });

  describe('Relatable Words System', () => {
    it('should provide relatable words for GPT models', () => {
      const relatableWords = promptProcessor.getRelatableWords('GPT-5');
      
      expect(relatableWords).toContain('GPT-4');
      expect(relatableWords).toContain('GPT-4o');
      expect(relatableWords).toContain('Claude 3.5 Sonnet');
      expect(relatableWords).toContain('Gemini Pro');
      
      console.log('GPT relatable words:', relatableWords);
    });

    it('should provide relatable words for benchmarks', () => {
      const relatableWords = promptProcessor.getRelatableWords('GPQA');
      
      expect(relatableWords).toContain('MMLU');
      expect(relatableWords).toContain('ARC');
      expect(relatableWords).toContain('HellaSWAG');
      
      console.log('Benchmark relatable words:', relatableWords);
    });

    it('should provide relatable words for evaluation metrics', () => {
      const relatableWords = promptProcessor.getRelatableWords('evaluation');
      
      expect(relatableWords).toContain('Accuracy');
      expect(relatableWords).toContain('Precision');
      expect(relatableWords).toContain('Recall');
      
      console.log('Evaluation relatable words:', relatableWords);
    });
  });

  describe('Chart Generation with Technical Data', () => {
    it('should generate chart with actual technical values', () => {
      const prompt = "With GPT‑5 pro's extended reasoning, the model also sets a new SOTA on GPQA, scoring 88.4% without tools.";
      
      const keywords = promptProcessor.extractKeywords(prompt);
      const chartData = dataFabricator.generateDataFromPrompt(prompt, keywords, 'bar', 6);
      
      // Check that the chart uses actual values from the prompt
      expect(chartData.labels).toContain('GPT-5');
      expect(chartData.labels).toContain('GPQA');
      
      // Check that the first dataset contains the actual percentage value
      const hasActualValue = chartData.datasets[0].data.some(value => 
        Math.abs(value - 88.4) < 0.1 || Math.abs(value - 0.884) < 0.001
      );
      expect(hasActualValue).toBe(true);
      
      console.log('Generated chart labels:', chartData.labels);
      console.log('Generated chart data:', chartData.datasets[0].data);
      console.log('Chart title:', chartData.metadata.title);
    });

    it('should generate comparison chart with relatable models', () => {
      const prompt = "Compare GPT-5 performance vs other models";
      
      const keywords = promptProcessor.extractKeywords(prompt);
      const chartData = dataFabricator.generateDataFromPrompt(prompt, keywords, 'bar', 8);
      
      // Should include GPT-5 and some relatable models
      expect(chartData.labels).toContain('GPT-5');
      
      // Should have multiple datasets for comparison
      expect(chartData.datasets.length).toBeGreaterThan(1);
      
      console.log('Comparison chart labels:', chartData.labels);
      console.log('Comparison chart datasets:', chartData.datasets.length);
    });
  });

  describe('Data Value Extraction', () => {
    it('should extract technical percentage values with context', () => {
      const prompt = "GPT-5 scores 88.4% on GPQA, 92.1% on MMLU, and 95.7% on ARC";
      
      const dataValues = promptProcessor.extractDataValues(prompt);
      
      expect(dataValues.values).toContain(88.4);
      expect(dataValues.values).toContain(92.1);
      expect(dataValues.values).toContain(95.7);
      expect(dataValues.context).toContain('GPQA');
      expect(dataValues.context).toContain('MMLU');
      expect(dataValues.context).toContain('ARC');
      
      console.log('Extracted values:', dataValues.values);
      console.log('Extracted context:', dataValues.context);
    });
  });
});

