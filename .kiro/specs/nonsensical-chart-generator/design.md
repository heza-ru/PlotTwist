# Design Document

## Overview

The Nonsensical Chart Generator is a web application that transforms user prompts into professional-looking but logically absurd data visualizations. The system uses natural language processing to extract keywords, generates random data that appears plausible, and renders charts using modern visualization libraries.

## Architecture

The application follows a client-server architecture with the following components:

- **Frontend**: React-based web interface for user input and chart display
- **Backend**: Python Flask/FastAPI server for prompt processing and chart generation
- **Chart Engine**: Python visualization libraries (matplotlib, plotly) for rendering
- **NLP Module**: Keyword extraction and chart type inference

## Components and Interfaces

### Frontend Components

#### InputForm Component

- Text input field for user prompts
- Chart type selector (optional override)
- Generate and Regenerate buttons
- Loading states and error handling

#### ChartDisplay Component

- Chart rendering area with responsive design
- Export functionality (PNG, SVG, PDF)
- Chart metadata display (title, generated timestamp)
- Professional styling with clean layout

#### Navigation Component

- Application header with branding
- Help/about section explaining the concept
- Settings for chart styling preferences

### Backend Services

#### PromptProcessor Service

```python
class PromptProcessor:
    def extract_keywords(self, prompt: str) -> Dict[str, List[str]]
    def infer_chart_type(self, keywords: Dict) -> ChartType
    def generate_chart_metadata(self, prompt: str) -> ChartMetadata
```

#### DataFabricator Service

```python
class DataFabricator:
    def generate_random_data(self, keywords: List[str], chart_type: ChartType) -> ChartData
    def create_nonsensical_labels(self, base_keywords: List[str]) -> List[str]
    def apply_fake_trends(self, data: List[float], trend_type: str) -> List[float]
```

#### ChartRenderer Service

```python
class ChartRenderer:
    def create_chart(self, data: ChartData, metadata: ChartMetadata) -> Chart
    def apply_professional_styling(self, chart: Chart) -> Chart
    def export_chart(self, chart: Chart, format: str) -> bytes
```

### API Endpoints

#### POST /api/generate-chart

- Input: `{ "prompt": string, "chart_type"?: string }`
- Output: `{ "chart_url": string, "metadata": ChartMetadata }`

#### POST /api/regenerate-chart

- Input: `{ "chart_id": string }`
- Output: `{ "chart_url": string, "metadata": ChartMetadata }`

#### GET /api/export-chart/{chart_id}

- Query params: `format=png|svg|pdf`
- Output: Binary chart file

## Data Models

### ChartMetadata

```typescript
interface ChartMetadata {
  id: string;
  title: string;
  chartType: "bar" | "line" | "pie" | "scatter" | "histogram";
  xAxisLabel: string;
  yAxisLabel: string;
  generatedAt: Date;
  originalPrompt: string;
}
```

### ChartData

```typescript
interface ChartData {
  labels: string[];
  datasets: Dataset[];
  metadata: ChartMetadata;
}

interface Dataset {
  label: string;
  data: number[];
  backgroundColor?: string[];
  borderColor?: string;
}
```

### KeywordExtraction

```typescript
interface ExtractedKeywords {
  entities: string[];
  metrics: string[];
  timeReferences: string[];
  relationships: string[];
}
```

## Processing Logic

### Keyword Extraction Algorithm

1. **Entity Recognition**: Extract nouns and noun phrases using NLP
2. **Metric Identification**: Identify quantifiable terms (growth, consumption, rate)
3. **Time Detection**: Find temporal references (over time, yearly, monthly)
4. **Relationship Mapping**: Determine correlations between extracted terms

### Chart Type Inference Rules

- **Line Chart**: Time-based keywords detected ("over time", "trend", "growth")
- **Bar Chart**: Categorical comparisons ("vs", "compared to", "between")
- **Pie Chart**: Part-to-whole relationships ("distribution", "breakdown", "share")
- **Scatter Plot**: Correlation keywords ("relationship", "correlation", "vs")
- **Default**: Bar chart if no clear pattern emerges

### Data Fabrication Strategy

1. **Realistic Ranges**: Generate values within plausible ranges for the context
2. **Fake Patterns**: Apply artificial trends (growth, decline, cyclical, random spikes)
3. **Nonsensical Labels**: Create category names that sound relevant but are meaningless
4. **Correlation Breaks**: Ensure no logical relationship between variables

Example fabrication for "unicorn startups vs coffee consumption":

- X-axis: ["Q1 2020", "Q2 2020", "Q3 2020", "Q4 2020", "Q1 2021"]
- Y-axis 1: [23, 45, 12, 78, 34] (Unicorn Startups)
- Y-axis 2: [2.3M, 1.8M, 4.2M, 0.9M, 3.1M] (Coffee Consumption in Gallons)

## Error Handling

### Input Validation

- Minimum prompt length (5 characters)
- Maximum prompt length (500 characters)
- Sanitization of special characters
- Rate limiting for API calls

### Fallback Mechanisms

- Default to bar chart if type inference fails
- Generate generic labels if keyword extraction produces no results
- Use placeholder data if fabrication service fails
- Graceful degradation for export functionality

### Error Response Format

```typescript
interface ErrorResponse {
  error: string;
  code: string;
  message: string;
  timestamp: Date;
}
```

## Testing Strategy

### Unit Tests

- Keyword extraction accuracy with various prompt types
- Data fabrication produces valid ranges and formats
- Chart rendering generates proper visual elements
- Export functionality creates valid file formats

### Integration Tests

- End-to-end prompt-to-chart generation flow
- API endpoint response validation
- Frontend-backend communication
- Chart display and interaction functionality

### User Experience Tests

- Professional appearance validation
- Nonsensical data verification
- Export quality assessment
- Responsive design across devices

### Test Data Sets

- Business prompts: "quarterly sales performance"
- Scientific prompts: "climate change impact on penguin migration"
- Social prompts: "social media usage vs happiness levels"
- Absurd prompts: "unicorn sightings vs pizza delivery times"

## Performance Considerations

### Response Time Targets

- Chart generation: < 3 seconds
- Chart regeneration: < 2 seconds
- Export operations: < 5 seconds

### Caching Strategy

- Cache generated charts for 1 hour
- Store chart metadata in memory
- Implement LRU eviction for storage management

### Scalability

- Stateless backend design for horizontal scaling
- Async chart generation for improved throughput
- CDN integration for chart image delivery
