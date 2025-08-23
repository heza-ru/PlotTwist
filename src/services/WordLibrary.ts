/**
 * Comprehensive Word Library System
 * Domain-specific vocabularies for intelligent chart generation
 */

export interface DomainVocabulary {
    readonly domain: string;
    readonly keywords: readonly string[];
    readonly labels: readonly string[];
    readonly metrics: readonly string[];
    readonly entities: readonly string[];
    readonly timeframes: readonly string[];
    readonly chartTypes: readonly string[];
}

export interface PromptAnalysis {
    readonly detectedDomains: readonly string[];
    readonly extractedKeywords: readonly string[];
    readonly suggestedLabels: readonly string[];
    readonly suggestedMetrics: readonly string[];
    readonly recommendedChartType: string;
    readonly confidence: number;
}

class WordLibrary {
    private static instance: WordLibrary;
    
    private readonly domainVocabularies: Map<string, DomainVocabulary> = new Map();
    
    constructor() {
        this.initializeDomainVocabularies();
    }
    
    static getInstance(): WordLibrary {
        if (!WordLibrary.instance) {
            WordLibrary.instance = new WordLibrary();
        }
        return WordLibrary.instance;
    }
    
    private initializeDomainVocabularies(): void {
        // Technology & AI Domain
        this.domainVocabularies.set('technology', {
            domain: 'Technology & AI',
            keywords: [
                'ai', 'artificial intelligence', 'machine learning', 'neural network', 'deep learning',
                'algorithm', 'data science', 'big data', 'cloud computing', 'blockchain',
                'cryptocurrency', 'automation', 'robotics', 'iot', 'internet of things',
                'cybersecurity', 'quantum computing', 'augmented reality', 'virtual reality',
                'software', 'hardware', 'programming', 'coding', 'development'
            ],
            labels: [
                'GPT-4', 'Claude', 'Gemini', 'LLaMA', 'BERT', 'ChatGPT', 'Midjourney',
                'TensorFlow', 'PyTorch', 'Kubernetes', 'Docker', 'AWS', 'Azure', 'GCP',
                'React', 'Node.js', 'Python', 'JavaScript', 'TypeScript', 'Rust', 'Go'
            ],
            metrics: [
                'Accuracy Rate', 'Processing Speed', 'Model Performance', 'Training Time',
                'Inference Latency', 'Memory Usage', 'GPU Utilization', 'API Calls',
                'Response Time', 'Error Rate', 'Throughput', 'Scalability Index'
            ],
            entities: [
                'OpenAI', 'Google', 'Microsoft', 'Amazon', 'Meta', 'Nvidia', 'Tesla',
                'Apple', 'IBM', 'Intel', 'AMD', 'Anthropic', 'DeepMind', 'Hugging Face'
            ],
            timeframes: ['Q1 2024', 'Q2 2024', 'Q3 2024', 'Q4 2024', 'Jan-Mar', 'Apr-Jun'],
            chartTypes: ['line', 'bar', 'scatter', 'radar', 'heatmap']
        });
        
        // Food & Nutrition Domain
        this.domainVocabularies.set('food', {
            domain: 'Food & Nutrition',
            keywords: [
                'fruit', 'vegetable', 'meat', 'dairy', 'grain', 'protein', 'vitamin',
                'nutrition', 'calorie', 'fat', 'carbohydrate', 'fiber', 'sugar',
                'organic', 'fresh', 'healthy', 'diet', 'meal', 'recipe', 'cooking'
            ],
            labels: [
                'Apples', 'Bananas', 'Oranges', 'Strawberries', 'Grapes', 'Blueberries',
                'Broccoli', 'Spinach', 'Carrots', 'Tomatoes', 'Potatoes', 'Onions',
                'Chicken', 'Beef', 'Salmon', 'Tuna', 'Eggs', 'Milk', 'Cheese', 'Yogurt'
            ],
            metrics: [
                'Calories per 100g', 'Protein Content', 'Vitamin C', 'Fiber Content',
                'Sugar Level', 'Fat Content', 'Sodium Level', 'Antioxidants',
                'Nutritional Score', 'Freshness Index', 'Organic Percentage'
            ],
            entities: [
                'Whole Foods', 'Trader Joes', 'Kroger', 'Walmart', 'Costco',
                'Local Farms', 'Organic Valley', 'Dole', 'Del Monte', 'Chiquita'
            ],
            timeframes: ['Spring', 'Summer', 'Fall', 'Winter', 'Jan', 'Feb', 'Mar'],
            chartTypes: ['pie', 'bar', 'radar', 'treemap', 'sunburst']
        });
        
        // Business & Finance Domain
        this.domainVocabularies.set('business', {
            domain: 'Business & Finance',
            keywords: [
                'revenue', 'profit', 'sales', 'market', 'investment', 'stock', 'finance',
                'budget', 'cost', 'roi', 'growth', 'strategy', 'marketing', 'customer',
                'brand', 'competition', 'analysis', 'performance', 'metrics', 'kpi'
            ],
            labels: [
                'Apple Inc', 'Microsoft', 'Amazon', 'Google', 'Tesla', 'Meta',
                'Netflix', 'Uber', 'Airbnb', 'Spotify', 'Zoom', 'Salesforce',
                'Q1 Revenue', 'Q2 Revenue', 'Q3 Revenue', 'Q4 Revenue'
            ],
            metrics: [
                'Revenue ($M)', 'Net Profit', 'Market Cap', 'Stock Price', 'ROI (%)',
                'Customer Acquisition Cost', 'Lifetime Value', 'Conversion Rate',
                'Market Share', 'EBITDA', 'Operating Margin', 'Gross Margin'
            ],
            entities: [
                'Fortune 500', 'NASDAQ', 'S&P 500', 'Dow Jones', 'NYSE',
                'Goldman Sachs', 'JPMorgan', 'Bank of America', 'Wells Fargo'
            ],
            timeframes: ['Q1', 'Q2', 'Q3', 'Q4', 'FY2023', 'FY2024', 'YTD'],
            chartTypes: ['line', 'bar', 'candlestick', 'funnel', 'gantt']
        });
        
        // Healthcare & Medical Domain
        this.domainVocabularies.set('healthcare', {
            domain: 'Healthcare & Medical',
            keywords: [
                'patient', 'diagnosis', 'treatment', 'medicine', 'therapy', 'surgery',
                'hospital', 'clinic', 'doctor', 'nurse', 'medical', 'health',
                'disease', 'symptom', 'recovery', 'prevention', 'vaccination'
            ],
            labels: [
                'Heart Disease', 'Diabetes', 'Cancer', 'COVID-19', 'Flu', 'Pneumonia',
                'Emergency Room', 'ICU', 'Surgery', 'Outpatient', 'Pediatrics',
                'Cardiology', 'Oncology', 'Neurology', 'Orthopedics'
            ],
            metrics: [
                'Patient Satisfaction', 'Recovery Rate', 'Mortality Rate',
                'Readmission Rate', 'Wait Time', 'Treatment Success',
                'Infection Rate', 'Cost per Patient', 'Bed Occupancy'
            ],
            entities: [
                'Mayo Clinic', 'Cleveland Clinic', 'Johns Hopkins', 'Kaiser Permanente',
                'Pfizer', 'Johnson & Johnson', 'Moderna', 'Novartis', 'Roche'
            ],
            timeframes: ['Daily', 'Weekly', 'Monthly', 'Quarterly', 'Annually'],
            chartTypes: ['line', 'bar', 'pie', 'heatmap', 'radar']
        });
        
        // Education & Academic Domain
        this.domainVocabularies.set('education', {
            domain: 'Education & Academic',
            keywords: [
                'student', 'teacher', 'school', 'university', 'college', 'degree',
                'course', 'subject', 'grade', 'exam', 'learning', 'study',
                'research', 'academic', 'curriculum', 'enrollment', 'graduation'
            ],
            labels: [
                'Mathematics', 'Science', 'English', 'History', 'Art', 'Music',
                'Elementary', 'Middle School', 'High School', 'University',
                'Freshman', 'Sophomore', 'Junior', 'Senior', 'Graduate'
            ],
            metrics: [
                'Test Scores', 'Graduation Rate', 'Enrollment Numbers',
                'Student-Teacher Ratio', 'Attendance Rate', 'GPA Average',
                'College Readiness', 'Literacy Rate', 'STEM Participation'
            ],
            entities: [
                'Harvard', 'MIT', 'Stanford', 'Oxford', 'Cambridge', 'Yale',
                'Princeton', 'Caltech', 'Berkeley', 'Columbia', 'NYU'
            ],
            timeframes: ['Semester 1', 'Semester 2', 'Fall', 'Spring', 'Summer'],
            chartTypes: ['bar', 'line', 'pie', 'radar', 'heatmap']
        });
        
        // Sports & Athletics Domain
        this.domainVocabularies.set('sports', {
            domain: 'Sports & Athletics',
            keywords: [
                'team', 'player', 'game', 'match', 'score', 'win', 'loss', 'championship',
                'tournament', 'league', 'season', 'performance', 'statistics', 'athlete',
                'training', 'fitness', 'competition', 'record', 'ranking'
            ],
            labels: [
                'Football', 'Basketball', 'Baseball', 'Soccer', 'Tennis', 'Golf',
                'Lakers', 'Warriors', 'Yankees', 'Patriots', 'Cowboys', 'Heat',
                'LeBron James', 'Tom Brady', 'Serena Williams', 'Tiger Woods'
            ],
            metrics: [
                'Points Scored', 'Win Rate', 'Player Rating', 'Field Goal %',
                'Batting Average', 'Goals Scored', 'Assists', 'Rebounds',
                'Completion Rate', 'Speed (mph)', 'Distance (yards)'
            ],
            entities: [
                'NBA', 'NFL', 'MLB', 'FIFA', 'Olympics', 'ESPN', 'ESPN',
                'Nike', 'Adidas', 'Under Armour', 'Puma', 'Reebok'
            ],
            timeframes: ['Season 2023', 'Season 2024', 'Q1', 'Q2', 'Q3', 'Q4'],
            chartTypes: ['bar', 'line', 'radar', 'scatter', 'heatmap']
        });
        
        // Entertainment & Media Domain
        this.domainVocabularies.set('entertainment', {
            domain: 'Entertainment & Media',
            keywords: [
                'movie', 'film', 'tv show', 'series', 'music', 'song', 'album',
                'artist', 'actor', 'director', 'streaming', 'theater', 'concert',
                'box office', 'rating', 'review', 'audience', 'celebrity'
            ],
            labels: [
                'Netflix', 'Disney+', 'HBO Max', 'Amazon Prime', 'Hulu', 'Spotify',
                'Marvel', 'DC Comics', 'Star Wars', 'Harry Potter', 'Game of Thrones',
                'The Office', 'Friends', 'Breaking Bad', 'Stranger Things'
            ],
            metrics: [
                'Box Office Revenue', 'Streaming Views', 'IMDB Rating',
                'Rotten Tomatoes Score', 'Album Sales', 'Concert Attendance',
                'Social Media Mentions', 'Award Nominations', 'Critic Score'
            ],
            entities: [
                'Disney', 'Warner Bros', 'Universal', 'Sony Pictures', 'Paramount',
                'Netflix', 'Amazon Studios', 'Apple TV+', 'HBO', 'Showtime'
            ],
            timeframes: ['2023', '2024', 'Summer', 'Holiday Season', 'Q1', 'Q2'],
            chartTypes: ['bar', 'line', 'pie', 'treemap', 'sunburst']
        });
        
        // Environmental & Climate Domain
        this.domainVocabularies.set('environment', {
            domain: 'Environmental & Climate',
            keywords: [
                'climate', 'temperature', 'weather', 'carbon', 'emission', 'pollution',
                'renewable', 'solar', 'wind', 'energy', 'sustainability', 'green',
                'recycling', 'conservation', 'biodiversity', 'ecosystem', 'forest'
            ],
            labels: [
                'Solar Energy', 'Wind Power', 'Hydroelectric', 'Nuclear', 'Coal',
                'CO2 Emissions', 'Methane', 'Ocean Temperature', 'Deforestation',
                'Renewable Sources', 'Fossil Fuels', 'Electric Vehicles'
            ],
            metrics: [
                'Temperature (°C)', 'CO2 Levels (ppm)', 'Air Quality Index',
                'Renewable Energy %', 'Deforestation Rate', 'Sea Level Rise',
                'Biodiversity Index', 'Water Quality', 'Waste Reduction'
            ],
            entities: [
                'Tesla', 'SolarCity', 'Vestas', 'General Electric', 'Siemens',
                'EPA', 'NOAA', 'Greenpeace', 'WWF', 'UN Climate'
            ],
            timeframes: ['2020', '2021', '2022', '2023', '2024', 'Decade'],
            chartTypes: ['line', 'area', 'heatmap', 'scatter', 'themeriver']
        });
    }
    
    /**
     * Analyze a prompt to extract relevant domains and keywords
     */
    analyzePrompt(prompt: string): PromptAnalysis {
        const lowercasePrompt = prompt.toLowerCase();
        const words = lowercasePrompt.split(/\\s+/);
        
        const domainScores = new Map<string, number>();
        const extractedKeywords: string[] = [];
        
        // Calculate domain relevance scores
        for (const [domainKey, vocabulary] of this.domainVocabularies) {
            let score = 0;
            
            // Check keywords
            for (const keyword of vocabulary.keywords) {
                if (lowercasePrompt.includes(keyword)) {
                    score += 3;
                    if (!extractedKeywords.includes(keyword)) {
                        extractedKeywords.push(keyword);
                    }
                }
            }
            
            // Check labels
            for (const label of vocabulary.labels) {
                if (lowercasePrompt.includes(label.toLowerCase())) {
                    score += 2;
                }
            }
            
            // Check entities
            for (const entity of vocabulary.entities) {
                if (lowercasePrompt.includes(entity.toLowerCase())) {
                    score += 2;
                }
            }
            
            if (score > 0) {
                domainScores.set(domainKey, score);
            }
        }
        
        // Get top detected domains
        const sortedDomains = Array.from(domainScores.entries())
            .sort(([,a], [,b]) => b - a)
            .slice(0, 3);
        
        const detectedDomains = sortedDomains.map(([domain]) => domain);
        const primaryDomain = detectedDomains[0];
        
        // Generate suggestions based on primary domain
        let suggestedLabels: string[] = [];
        let suggestedMetrics: string[] = [];
        let recommendedChartType = 'bar';
        
        if (primaryDomain && this.domainVocabularies.has(primaryDomain)) {
            const vocabulary = this.domainVocabularies.get(primaryDomain)!;
            suggestedLabels = this.selectRandomItems(vocabulary.labels, 8);
            suggestedMetrics = this.selectRandomItems(vocabulary.metrics, 3);
            recommendedChartType = this.selectRandomItems(vocabulary.chartTypes, 1)[0];
        }
        
        // Calculate confidence
        const maxScore = Math.max(...Array.from(domainScores.values()));
        const confidence = Math.min(maxScore / 10, 1.0);
        
        return {
            detectedDomains,
            extractedKeywords,
            suggestedLabels,
            suggestedMetrics,
            recommendedChartType,
            confidence
        };
    }
    
    /**
     * Get domain-specific labels for chart generation
     */
    getDomainLabels(domain: string, count: number = 8): string[] {
        const vocabulary = this.domainVocabularies.get(domain);
        if (!vocabulary) {
            return this.getGenericLabels(count);
        }
        
        return this.selectRandomItems(vocabulary.labels, count);
    }
    
    /**
     * Get domain-specific metrics for chart generation
     */
    getDomainMetrics(domain: string, count: number = 3): string[] {
        const vocabulary = this.domainVocabularies.get(domain);
        if (!vocabulary) {
            return this.getGenericMetrics(count);
        }
        
        return this.selectRandomItems(vocabulary.metrics, count);
    }
    
    /**
     * Get contextual chart type recommendation
     */
    getRecommendedChartType(prompt: string): string {
        const analysis = this.analyzePrompt(prompt);
        
        // Additional logic based on prompt content
        if (prompt.includes('over time') || prompt.includes('trend')) {
            return 'line';
        }
        if (prompt.includes('comparison') || prompt.includes('vs')) {
            return 'bar';
        }
        if (prompt.includes('distribution') || prompt.includes('share')) {
            return 'pie';
        }
        if (prompt.includes('correlation') || prompt.includes('relationship')) {
            return 'scatter';
        }
        if (prompt.includes('performance') || prompt.includes('skills')) {
            return 'radar';
        }
        
        return analysis.recommendedChartType;
    }
    
    /**
     * Get all available domains
     */
    getAvailableDomains(): string[] {
        return Array.from(this.domainVocabularies.keys());
    }
    
    /**
     * Get domain information
     */
    getDomainInfo(domain: string): DomainVocabulary | null {
        return this.domainVocabularies.get(domain) || null;
    }
    
    private selectRandomItems<T>(array: readonly T[], count: number): T[] {
        const shuffled = [...array].sort(() => Math.random() - 0.5);
        return shuffled.slice(0, Math.min(count, array.length));
    }
    
    private getGenericLabels(count: number): string[] {
        const generic = [
            'Category A', 'Category B', 'Category C', 'Category D',
            'Product 1', 'Product 2', 'Product 3', 'Product 4',
            'Region North', 'Region South', 'Region East', 'Region West',
            'Team Alpha', 'Team Beta', 'Team Gamma', 'Team Delta'
        ];
        return this.selectRandomItems(generic, count);
    }
    
    private getGenericMetrics(count: number): string[] {
        const generic = [
            'Performance Score', 'Efficiency Rating', 'Quality Index',
            'Success Rate', 'Growth Percentage', 'Satisfaction Level',
            'Utilization Rate', 'Completion Time', 'Error Rate'
        ];
        return this.selectRandomItems(generic, count);
    }
}

export default WordLibrary;