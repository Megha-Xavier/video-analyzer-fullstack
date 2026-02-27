# Video AI Analyzer - Technical Documentation

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [API Endpoints](#api-endpoints)
- [Input/Output Fields](#inputoutput-fields)
- [Swagger/OpenAPI Specification](#swaggeropenapi-specification)
- [Frontend Services](#frontend-services)
- [Data Models](#data-models)

---

## Project Overview

**Video AI Analyzer** is a fullstack web application that analyzes video and audio files to extract structured metadata for AI-powered contextual ad targeting in streaming platforms.

### Architecture

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   React     │────▶│  FastAPI   │────▶│  Whisper    │────▶│  LLM (GPT/  │
│  Frontend   │     │  Backend   │     │  (STT)      │     │  LLaMA)     │
└─────────────┘     └─────────────┘     └─────────────┘     └─────────────┘
```

### Tech Stack

- **Frontend**: React 18, Vite
- **Backend**: Python FastAPI
- **Speech-to-Text**: OpenAI Whisper / Groq Whisper
- **NLP**: OpenAI GPT-4o / Groq LLaMA 3.3

---

## Features

### 1. Video/Audio Upload

**Description**: Users can upload video or audio files for analysis through a drag-and-drop interface.

**Supported Formats**:

- Video: MP4, MOV, WEBM
- Audio: MP3, WAV, M4A, OGG
- **Max File Size**: 25MB (Whisper API limit)

**Input Fields**:
| Field | Type | Description |
|-------|------|-------------|
| `file` | File | Video or audio file to analyze |

**Output Fields**: N/A (Frontend only)

---

### 2. Speech-to-Text Transcription

**Description**: Extracts spoken content from video/audio using Whisper large-v3 model.

**Provider Options**:

- Groq (Free) - Default
- OpenAI (Paid)

**Input Fields**:
| Field | Type | Description |
|-------|------|-------------|
| `file_bytes` | bytes | Raw audio/video file content |
| `filename` | string | Original filename with extension |

**Output Fields**:
| Field | Type | Description |
|-------|------|-------------|
| `text` | string | Transcribed text from audio |
| `language` | string | Detected language code (e.g., "en", "es") |
| `duration` | float | Audio duration in seconds |

---

### 3. NLP Content Analysis

**Description**: Analyzes transcript to extract structured metadata for ad targeting using LLM.

**Input Fields**:
| Field | Type | Description |
|-------|------|-------------|
| `transcript` | string | Full transcript text from Whisper |
| `language` | string | Detected language code |

**Output Fields**:
| Field | Type | Description |
|-------|------|-------------|
| `topics` | string[] | 5-8 specific topics discussed (Array of strings) |
| `categories` | string[] | 2-3 IAB content categories (e.g., "Food & Drink", "Technology") |
| `adKeywords` | string[] | 10-12 keywords for ad targeting |
| `sentiment` | string | "Positive" \| "Negative" \| "Neutral" |
| `contentRating` | string | "G" \| "PG" \| "PG-13" \| "R" |
| `targetRegions` | string[] | ISO country codes (e.g., ["IN", "US", "GB"]) |
| `contentSummary` | string | One sentence summary of content |
| `adSlots` | object | Ad placement configuration |
| `adSlots.preRoll` | boolean | Pre-roll ad enabled |
| `adSlots.midRoll` | boolean | Mid-roll ad enabled |
| `adSlots.postRoll` | boolean | Post-roll ad enabled |
| `multilingualMeta` | object | Multi-language metadata |
| `multilingualMeta.en` | object | English metadata |
| `multilingualMeta.en.title` | string | Title in English |
| `multilingualMeta.en.description` | string | 2-sentence description in English |
| `multilingualMeta.ml` | object | Malayalam metadata |
| `multilingualMeta.ar` | object | Arabic metadata |
| `multilingualMeta.hi` | object | Hindi metadata |

---

### 4. Results Display

**Description**: Visualizes analysis results in multiple tabs with statistics, transcript, ad targeting info, and JSON export.

**Tabs**:

- **Overview**: Topics, categories, ad slots, target regions
- **Transcript**: Full Whisper transcript with word count
- **Ad Targeting**: Keywords and ad decision server signals
- **Multi-language**: Localized metadata for different regions
- **JSON**: Complete CMS payload for export

---

## API Endpoints

### Base URL

```
http://localhost:8000
```

### 1. Root Endpoint

**GET** `/`

**Description**: Returns API status and available endpoints.

**Response**:

```json
{
  "status": "running",
  "provider": "groq",
  "endpoints": ["/analyze", "/health"]
}
```

---

### 2. Health Check

**GET** `/health`

**Description**: Checks backend health and AI provider status.

**Response**:

```json
{
  "status": "ok",
  "provider": "groq"
}
```

**Provider Values**:

- `"groq"` - Using Groq (free)
- `"openai"` - Using OpenAI (paid)
- `"none"` - No API key configured

---

### 3. Analyze Video

**POST** `/analyze`

**Description**: Main endpoint - uploads video/audio, transcribes with Whisper, analyzes with LLM, returns CMS metadata.

**Content-Type**: `multipart/form-data`

**Request**:
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `file` | File | Yes | Video or audio file |

**Supported File Types**:

- `video/mp4`, `video/quicktime`, `video/webm`
- `audio/mpeg`, `audio/wav`, `audio/mp4`, `audio/m4a`
- `audio/x-m4a`, `audio/ogg`

**Response** (Success - 200):

```json
{
  "status": "success",
  "provider": "groq",
  "transcript": {
    "text": "...",
    "language": "en",
    "duration": 125.5
  },
  "nlp": {
    "topics": ["Technology", "AI", "Machine Learning"],
    "categories": ["Technology", "Education"],
    "adKeywords": ["AI", "tech", "innovation", ...],
    "sentiment": "Positive",
    "contentRating": "PG",
    "targetRegions": ["US", "IN", "GB"],
    "contentSummary": "An overview of artificial intelligence trends",
    "adSlots": {
      "preRoll": true,
      "midRoll": true,
      "postRoll": true
    },
    "multilingualMeta": {
      "en": { "title": "...", "description": "..." },
      "ml": { "title": "...", "description": "..." },
      "ar": { "title": "...", "description": "..." },
      "hi": { "title": "...", "description": "..." }
    }
  }
}
```

**Error Responses**:

_400 - Unsupported File Type_:

```json
{
  "detail": "Unsupported file type: application/json"
}
```

_400 - File Too Large_:

```json
{
  "detail": "File exceeds 25MB Whisper API limit. Please compress the video."
}
```

_422 - No Speech Detected_:

```json
{
  "detail": "Could not extract speech from video. Ensure the file has clear audio."
}
```

_500 - No API Key_:

```json
{
  "detail": "No API key configured. Set GROQ_API_KEY or OPENAI_API_KEY in .env"
}
```

---

## Swagger/OpenAPI Specification

```yaml
openapi: 3.0.3
info:
  title: Video AI Analyzer API
  description: |
    Video content analysis API for extracting CMS metadata from video/audio files.
    Uses Whisper for speech-to-text and LLM (GPT-4o/LLaMA) for NLP analysis.
  version: 1.0.0
  contact:
    name: Video AI Analyzer
    url: https://github.com/video-analyzer

servers:
  - url: http://localhost:8000
    description: Local development server
  - url: https://your-production-url.com
    description: Production server

paths:
  /:
    get:
      summary: Root endpoint
      description: Returns API status and available endpoints
      operationId: getRoot
      responses:
        "200":
          description: API status
          content:
            application/json:
              schema:
                type: object
                properties:
                  status:
                    type: string
                    example: "running"
                  provider:
                    type: string
                    enum: [groq, openai, none]
                    example: "groq"
                  endpoints:
                    type: array
                    items:
                      type: string
                    example: ["/analyze", "/health"]

  /health:
    get:
      summary: Health check
      description: Checks backend health and AI provider status
      operationId: healthCheck
      responses:
        "200":
          description: Health status
          content:
            application/json:
              schema:
                type: object
                properties:
                  status:
                    type: string
                    example: "ok"
                  provider:
                    type: string
                    enum: [groq, openai, none]
                    example: "groq"

  /analyze:
    post:
      summary: Analyze video/audio
      description: |
        Uploads video/audio file, transcribes with Whisper, analyzes with LLM,
        returns structured CMS metadata for ad targeting.
      operationId: analyzeVideo
      requestBody:
        required: true
        content:
          multipart/form-data:
            schema:
              type: object
              required:
                - file
              properties:
                file:
                  type: string
                  format: binary
                  description: Video or audio file (max 25MB)
      responses:
        "200":
          description: Analysis successful
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/AnalysisResponse"
        "400":
          description: Bad request
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/ErrorResponse"
        "422":
          description: Unprocessable entity
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/ErrorResponse"
        "500":
          description: Server error
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/ErrorResponse"

components:
  schemas:
    AnalysisResponse:
      type: object
      properties:
        status:
          type: string
          example: "success"
        provider:
          type: string
          enum: [groq, openai]
          example: "groq"
        transcript:
          $ref: "#/components/schemas/Transcript"
        nlp:
          $ref: "#/components/schemas/NLPAnalysis"

    Transcript:
      type: object
      properties:
        text:
          type: string
          description: Transcribed text from audio
          example: "Welcome to this video about AI..."
        language:
          type: string
          description: Detected language code
          example: "en"
        duration:
          type: number
          description: Audio duration in seconds
          example: 125.5

    NLPAnalysis:
      type: object
      properties:
        topics:
          type: array
          items:
            type: string
          description: 5-8 specific topics discussed
          example: ["Artificial Intelligence", "Machine Learning", "Technology"]
        categories:
          type: array
          items:
            type: string
          description: IAB content categories
          example: ["Technology", "Education"]
        adKeywords:
          type: array
          items:
            type: string
          description: Keywords for ad targeting
          example: ["AI", "tech", "innovation", "future", "automation"]
        sentiment:
          type: string
          enum: [Positive, Negative, Neutral]
          description: Content sentiment
          example: "Positive"
        contentRating:
          type: string
          enum: [G, PG, PG-13, R]
          description: Content age rating
          example: "PG"
        targetRegions:
          type: array
          items:
            type: string
          description: ISO country codes for targeting
          example: ["US", "IN", "GB"]
        contentSummary:
          type: string
          description: One sentence summary
          example: "An overview of artificial intelligence trends in 2024"
        adSlots:
          $ref: "#/components/schemas/AdSlots"
        multilingualMeta:
          $ref: "#/components/schemas/MultilingualMeta"

    AdSlots:
      type: object
      properties:
        preRoll:
          type: boolean
          description: Pre-roll ad enabled
          example: true
        midRoll:
          type: boolean
          description: Mid-roll ad enabled
          example: true
        postRoll:
          type: boolean
          description: Post-roll ad enabled
          example: true

    MultilingualMeta:
      type: object
      additionalProperties:
        type: object
        properties:
          title:
            type: string
            description: Localized title
          description:
            type: string
            description: Localized description
      example:
        en:
          title: "AI Overview"
          description: "An in-depth look at artificial intelligence trends"
        ml:
          title: "AI അവലോകനം"
          description: "കൃത്രിമബുദ്ധിയുടെ പ്രവണതകളുടെ ആഴത്തിലുള്ള അവലോകനം"

    ErrorResponse:
      type: object
      properties:
        detail:
          type: string
          description: Error message
          example: "Unsupported file type: application/json"

  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      description: API key for authentication (if enabled)
```

---

## Frontend Services

### API Service (`services/api.js`)

#### `analyzeVideo(file, onProgress)`

**Description**: Sends video/audio file to backend for analysis with progress callback.

**Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| `file` | File | Video or audio file to analyze |
| `onProgress` | function | Callback for progress updates ({ step, provider }) |

**Progress Steps**:

- `0`: Backend health check complete
- `1`: File upload started
- `2`: Upload complete, processing started
- `3`: Transcription complete
- `4`: NLP analysis complete, results ready

**Returns**: `Promise<AnalysisResponse>`

**Throws**: Error on failure

---

#### `fmtDuration(secs)`

**Description**: Formats seconds into MM:SS format.

**Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| `secs` | number | Duration in seconds |

**Returns**: `string` (e.g., "2:05")

---

#### `genVideoId()`

**Description**: Generates unique video ID.

**Returns**: `string` (e.g., "vid_l9x2k3m4_p7q")

---

## Data Models

### CMS Payload (Final Output)

```typescript
interface CMSPayload {
  videoId: string; // Unique identifier
  uploadedAt: string; // ISO timestamp
  sourceFile: string; // Original filename
  provider: string; // "groq" | "openai"
  language: string; // Detected language code
  duration: string; // Formatted duration "M:SS"
  contentRating: string; // "G" | "PG" | "PG-13" | "R"
  topics: string[]; // Content topics
  categories: string[]; // IAB categories
  adKeywords: string[]; // Ad targeting keywords
  sentiment: string; // "Positive" | "Negative" | "Neutral"
  targetRegions: string[]; // Target countries
  contentSummary: string; // Content summary
  adSlots: AdSlots; // Ad placement config
  multilingualMeta: {
    // Multi-language metadata
    [lang: string]: {
      title: string;
      description: string;
    };
  };
}

interface AdSlots {
  preRoll: boolean;
  midRoll: boolean;
  postRoll: boolean;
}
```

---

## Environment Variables

### Backend (.env)

```bash
# Option 1: Groq (FREE) - Recommended
GROQ_API_KEY=your_groq_key_here

# Option 2: OpenAI (Paid)
OPENAI_API_KEY=your_openai_key_here
```

### Frontend

```bash
# Optional: Override default backend URL
REACT_APP_API_URL=http://localhost:8000
```

---

## Error Codes

| Code | Description                                 |
| ---- | ------------------------------------------- |
| 400  | Bad Request - Invalid file type or size     |
| 422  | Unprocessable - No speech detected in audio |
| 500  | Server Error - API key not configured       |
| 503  | Service Unavailable - Backend not running   |

---

## Changelog

### v1.0.0

- Initial release
- Video/audio upload with drag-and-drop
- Whisper speech-to-text transcription
- LLM-based NLP analysis
- Multi-language metadata generation
- CMS JSON export
- Ad targeting signals display
