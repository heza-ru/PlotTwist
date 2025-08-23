import { describe, it, expect } from 'vitest';
import { PromptProcessor } from '../services/PromptProcessor';

describe('Debug Keyword Extraction', () => {
  const promptProcessor = new PromptProcessor();

  it('should debug what is being extracted from GPT-5 prompt', () => {
    const prompt = "With GPT‑5 pro's extended reasoning, the model also sets a new SOTA on GPQA, scoring 88.4% without tools.";
    
    const keywords = promptProcessor.extractKeywords(prompt);
    
    console.log('=== DEBUG OUTPUT ===');
    console.log('Original prompt:', prompt);
    console.log('Extracted entities:', keywords.entities);
    console.log('Extracted metrics:', keywords.metrics);
    console.log('Extracted time references:', keywords.timeReferences);
    console.log('Extracted relationships:', keywords.relationships);
    
    // Let's also test the regex patterns directly
    const gptPattern = /\b(gpt-\d+(?:-\w+)?|gpt-\d+\w*)\b/gi;
    const gptMatches = prompt.match(gptPattern);
    console.log('GPT pattern matches:', gptMatches);
    
    const modelVersionPattern = /\b([A-Za-z]+-\d+(?:\s+[a-z]+)?|[A-Za-z]+-\d+[a-z]*)\b/gi;
    const modelMatches = prompt.match(modelVersionPattern);
    console.log('Model version pattern matches:', modelMatches);
    
    const benchmarkPattern = /\b([A-Z]{2,}(?:[A-Za-z]*))\b/g;
    const benchmarkMatches = prompt.match(benchmarkPattern);
    console.log('Benchmark pattern matches:', benchmarkMatches);
    
    // Test the specific patterns
    expect(true).toBe(true); // Just to make the test pass while we debug
  });
});

