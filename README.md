# Aegis
 [SIH'26 - ISRO Problem Statement (26171)](https://www.sih.gov.in/sih2026PS)

# 🛡️ AEGIS
### Privacy-Preserving Agentic AI for Browser Automation

AEGIS is a privacy-first browser agent that can understand a user's task, analyze the current webpage, detect sensitive information locally, sanitize the visual and DOM context, and use an AI model to decide the next browser action.

The system is designed around one core principle:

> **Raw sensitive user data should not leave the user's browser environment unnecessarily.**

---

# 🚀 Core Workflow

```text
USER GIVES TASK
       │
       ▼
BROWSER EXTENSION
       │
       ▼
IDENTIFY ACTIVE TAB
       │
       ├─────────────────────┐
       ▼                     ▼
 DOM EXTRACTION        SCREEN CAPTURE
       │                     │
       └──────────┬──────────┘
                  ▼
          PRIVACY DETECTION
                  │
       ┌──────────┼──────────┐
       ▼          ▼          ▼
   DOM RULES   OCR+REGEX     YOLO
       │          │          │
       └──────────┼──────────┘
                  ▼
            REGION MAPPING
                  │
                  ▼
           LOCAL REDACTION
                  │
                  ▼
         SANITIZED CONTEXT
                  │
                  ▼
        NODE.JS + EXPRESS
                  │
                  ▼
                OLLAMA
                  │
                  ▼
              QWEN VL
                  │
                  ▼
          STRUCTURED ACTION
                  │
                  ▼
           ACTION VALIDATION
                  │
                  ▼
           BROWSER EXECUTION
                  │
                  ▼
            OBSERVE AGAIN
                  │
                  └──────► LOOP
```

---

# 🎯 Problem

Modern AI agents can automate complex browser workflows, but they often require access to webpage content or screenshots.

This creates a privacy problem because webpages may contain:

- Passwords
- Email addresses
- Phone numbers
- Personal information
- Account information
- Tokens
- Sensitive documents
- Faces and visual identifiers

AEGIS introduces a **local privacy layer** before information is sent to the AI reasoning system.

---

# 💡 Solution

AEGIS separates the browser automation pipeline into two environments:

## 🖥️ Local Browser Environment

The browser handles:

- DOM extraction
- Screenshot capture
- Local vision processing
- PII detection
- OCR
- Regex matching
- Visual detection
- Sensitive region mapping
- Redaction
- Session state
- Browser action execution

## 🧠 AI Reasoning Environment

The reasoning layer receives only:

- Sanitized screenshot
- Safe DOM structure
- User task
- Relevant page context
- Action history

The AI model then determines the next action.

---

# ✨ Key Features

- 🔒 Privacy-preserving browser automation
- 🧠 Agentic Observe → Reason → Act loop
- 👁️ Local visual understanding
- 📄 DOM-based webpage understanding
- 🔍 Multi-layer PII detection
- 🎭 Local sensitive data redaction
- ⚡ Parallel processing for privacy detection
- 🎯 Structured AI-generated actions
- 💾 Local session memory
- 🚀 Hardware acceleration using WebGPU where available
- 🔄 Continuous page observation and action execution

---

# 🏗️ Project Architecture

```text
aegis/
│
├── package.json
├── package-lock.json
├── .gitignore
├── README.md
│
├── extension/
│   │
│   ├── manifest.json
│   │
│   ├── popup/
│   │   ├── popup.html
│   │   ├── popup.css
│   │   └── popup.js
│   │
│   ├── background/
│   │   └── service-worker.js
│   │
│   ├── content/
│   │   ├── page-context.js
│   │   └── action-executor.js
│   │
│   ├── perception/
│   │   ├── dom.js
│   │   ├── screenshot.js
│   │   └── vision.js
│   │
│   ├── privacy/
│   │   ├── dom-pii.js
│   │   ├── text-pii.js
│   │   ├── visual-pii.js
│   │   ├── region-mapper.js
│   │   └── redactor.js
│   │
│   ├── orchestrator/
│   │   ├── orchestrator.js
│   │   ├── context-fusion.js
│   │   └── memory.js
│   │
│   └── utils/
│       └── messaging.js
│
├── server/
│   │
│   ├── server.js
│   │
│   ├── routes/
│   │   └── agent.js
│   │
│   ├── services/
│   │   ├── context-builder.js
│   │   ├── ollama-client.js
│   │   └── action-validator.js
│   │
│   └── schemas/
│       ├── context-schema.js
│       └── action-schema.js
│
├── shared/
│   ├── constants.js
│   └── schemas.js
│
├── models/
│   └── README.md
│
├── tests/
│   ├── extension/
│   └── server/
│
├── eval/
│   ├── test-cases/
│   └── benchmarks/
│
└── docs/
```

---

# 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Extension UI | HTML, CSS, JavaScript |
| Extension Framework | Chrome Manifest V3 |
| Browser Communication | Content Scripts, Service Worker |
| DOM Processing | JavaScript DOM APIs |
| Local Vision | YOLO |
| Browser Inference | ONNX Runtime Web |
| OCR | Tesseract.js |
| PII Detection | DOM Rules, OCR, Regex, Visual Detection |
| Redaction | Canvas / OffscreenCanvas |
| Acceleration | WebGPU / WebAssembly |
| Session Memory | `chrome.storage.session` |
| Persistent Settings | `chrome.storage.local` |
| Backend | Node.js + Express.js |
| Model Runtime | Ollama |
| AI Model | Qwen Vision-Language Model |
| Optimization | Quantization, Caching, Parallel Processing |

---

# 📋 Prerequisites

Before running AEGIS, install:

- [Node.js](https://nodejs.org/) — version 18 or above recommended
- Google Chrome or another Chromium-based browser
- Ollama
- A compatible Qwen vision-language model

Check your Node.js installation:

```bash
node -v
npm -v
```

---

# ⚙️ Initial Setup

## 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
```

Move into the project:

```bash
cd aegis
```

---

## 2. Install Project Dependencies

AEGIS uses **one root `package.json`**.

Install all project dependencies from the root folder:

```bash
npm install
```

This creates:

```text
node_modules/
package-lock.json
```

Your project should now look similar to:

```text
aegis/
├── node_modules/
├── extension/
├── server/
├── shared/
├── package.json
└── README.md
```

---

# 📦 Expected Dependencies

The project may use dependencies such as:

```bash
npm install express cors axios zod onnxruntime-web tesseract.js
```

### Development dependencies

```bash
npm install --save-dev nodemon
```

> The exact dependency list may evolve as the prototype is implemented.

---

# 🧠 Ollama Setup

Install Ollama on your machine.

After installation, verify that Ollama is running:

```bash
ollama --version
```

Pull the selected Qwen vision-language model:

```bash
ollama pull <QWEN_MODEL_NAME>
```

For example, depending on the model available and selected for your machine:

```bash
ollama pull qwen2.5vl:3b
```

Start or verify the Ollama service.

AEGIS expects the local Ollama API to be available to the Express server.

Typical local flow:

```text
AEGIS Extension
       │
       ▼
Express Server
       │
       ▼
Local Ollama API
       │
       ▼
Qwen VL Model
```

---

# ▶️ Running the Backend

From the project root:

```bash
npm run server
```

For development mode:

```bash
npm run dev
```

The initial scripts in `package.json` can look like this:

```json
{
  "name": "aegis",
  "version": "1.0.0",
  "description": "Privacy-preserving AI browser agent",
  "main": "server/server.js",
  "scripts": {
    "server": "node server/server.js",
    "dev": "nodemon server/server.js",
    "test": "echo \"Tests not configured yet\""
  },
  "dependencies": {
    "axios": "^1.0.0",
    "cors": "^2.8.5",
    "express": "^5.0.0",
    "onnxruntime-web": "^1.0.0",
    "tesseract.js": "^5.0.0",
    "zod": "^3.0.0"
  },
  "devDependencies": {
    "nodemon": "^3.0.0"
  }
}
```

> Version numbers above are examples. Use the versions installed by `npm`.

---

# 🧩 Loading the Browser Extension

## 1. Start the Backend

Make sure the Express server is running:

```bash
npm run dev
```

---

## 2. Open Chrome Extensions

Open:

```text
chrome://extensions
```

---

## 3. Enable Developer Mode

Turn on:

```text
Developer mode
```

---

## 4. Load the Extension

Click:

```text
Load unpacked
```

Select the:

```text
aegis/extension/
```

folder.

The AEGIS extension should now appear in your browser.

---

# 🔄 How to Run AEGIS

## Step 1 — Open a Webpage

Navigate to a supported test webpage.

For example:

```text
Registration Form
```

---

## Step 2 — Open AEGIS

Click the AEGIS extension icon.

---

## Step 3 — Enter a Goal

Example:

```text
Fill out this registration form and proceed to the next step.
```

---

## Step 4 — Start the Agent

Click:

```text
Run Agent
```

The agent begins the following pipeline:

```text
USER GOAL
    ↓
IDENTIFY ACTIVE TAB
    ↓
DOM EXTRACTION + SCREEN CAPTURE
    ↓
PII DETECTION
    ↓
LOCAL REDACTION
    ↓
CONTEXT FUSION
    ↓
SEND SANITIZED CONTEXT
    ↓
QWEN REASONING
    ↓
VALIDATE ACTION
    ↓
EXECUTE ACTION
    ↓
OBSERVE UPDATED PAGE
    ↓
REPEAT
```

---

# 🔒 Privacy Pipeline

AEGIS uses three complementary detection mechanisms.

```text
                    WEBPAGE
                       │
           ┌───────────┴───────────┐
           │                       │
           ▼                       ▼
      DOM ANALYSIS             SCREENSHOT
           │                       │
           ▼                       ▼
       DOM RULES             OCR + YOLO
           │                       │
           └───────────┬───────────┘
                       ▼
                REGION MAPPING
                       │
                       ▼
                   REDACTION
                       │
                       ▼
                SANITIZED CONTEXT
```

## 1. DOM-Based Detection

Detects sensitive elements using:

- Input type
- Element attributes
- Labels
- Placeholder text
- Semantic keywords

Example:

```html
<input type="password">
```

The corresponding screen region is marked as sensitive.

---

## 2. OCR + Regex

Tesseract.js extracts visible text from the screenshot.

Regex and pattern matching are then used to identify:

- Email addresses
- Phone numbers
- IDs
- Account-like patterns
- Other configured PII

---

## 3. Visual Detection

YOLO detects configured visual objects.

Possible categories include:

- Faces
- Documents
- Other visually sensitive regions

The model returns:

```json
{
  "type": "face",
  "bbox": {
    "x": 420,
    "y": 110,
    "width": 90,
    "height": 90
  },
  "confidence": 0.94
}
```

---

# 🗺️ Region Mapping

All detected sensitive regions are mapped into a common coordinate system.

```text
DOM BOUNDING BOXES
        │
        ├──────┐
OCR BOUNDING BOXES
        │      │
        ├──────┼────► REGION MAPPER
YOLO BOUNDING BOXES
        │      │
        └──────┘
               │
               ▼
      UNIFIED SENSITIVE MAP
```

The Region Mapper handles:

- Coordinate normalization
- Duplicate detection
- Overlapping bounding boxes
- Nested regions
- Confidence scores
- Detector priority

AEGIS follows a **privacy-first merge strategy**:

> If a region is likely to contain sensitive information, protection is preferred over exposing potentially sensitive content.

---

# 🎭 Redaction

The redaction engine receives:

1. The original screenshot
2. The unified sensitive region map

It then creates a sanitized screenshot locally.

```text
RAW SCREENSHOT
       +
SENSITIVE REGIONS
       │
       ▼
CANVAS / OFFSCREENCANVAS
       │
       ▼
SANITIZED SCREENSHOT
```

Initial redaction method:

```text
████████
SOLID MASK
████████
```

The raw screenshot is not sent to the reasoning layer.

---

# 🧠 Agent Memory

AEGIS uses task-scoped local memory.

## Session Memory

Stored using:

```javascript
chrome.storage.session
```

Stores:

- Task ID
- User goal
- Current step
- Current page state
- Recent actions
- Action results
- Task status

Example:

```json
{
  "taskId": "task_001",
  "goal": "Complete the registration form",
  "step": 2,
  "status": "running",
  "history": [
    {
      "action": "CLICK",
      "target": "Next",
      "result": "success"
    }
  ]
}
```

## Persistent Local Settings

Stored using:

```javascript
chrome.storage.local
```

Used for:

- Configuration
- User preferences
- Detection settings

Raw sensitive webpage content should not be persisted unnecessarily.

---

# 🧠 AI Reasoning

The sanitized context is sent to:

```text
Node.js
   ↓
Express.js
   ↓
Ollama
   ↓
Qwen Vision-Language Model
```

The model receives:

- User goal
- Sanitized screenshot
- Safe DOM structure
- Relevant element metadata
- Recent action history

The model decides the **next best browser action**.

---

# 📤 Standard Model Output

The AI model should return structured JSON.

Example:

```json
{
  "status": "continue",
  "action": {
    "type": "CLICK",
    "target": {
      "elementId": "submit_button"
    }
  },
  "confidence": 0.93
}
```

Supported actions:

```text
CLICK
TYPE
SELECT
SCROLL
WAIT
DONE
FAIL
```

---

# ✅ Action Validation

The AI model does not directly control the browser.

Every action passes through:

```text
MODEL OUTPUT
     ↓
JSON PARSER
     ↓
SCHEMA VALIDATION
     ↓
ACTION VALIDATION
     ↓
TARGET VALIDATION
     ↓
EXECUTION
```

This ensures malformed or unsupported actions are rejected.

---

# ⚡ Performance Strategy

AEGIS is designed to balance:

- Accuracy
- Privacy
- Resource utilization
- Latency

## Parallel Processing

Independent privacy detectors can execute concurrently:

```text
DOM DETECTION ────┐
                  │
OCR + REGEX ──────┼──► REGION MAPPING
                  │
YOLO ─────────────┘
```

## WebGPU

Used when supported to accelerate compatible browser-side inference workloads using available GPU hardware.

## WebAssembly

Provides a portable execution path and fallback for supported browser-side workloads.

## Quantization

Models can use lower-precision quantized variants where appropriate to reduce:

- Memory consumption
- Model size
- Inference time

## Caching

Models and reusable resources can remain loaded during a task to reduce repeated initialization overhead.

---

# 📊 Evaluation Metrics

The project is designed around the SIH evaluation criteria.

| Metric | Focus |
|---|---|
| Visual Context Accuracy | How accurately the agent understands the webpage |
| PII Precision & Recall | How accurately sensitive data is detected |
| Redaction Precision | How accurately only sensitive regions are masked |
| Resource Utilization | CPU, GPU and memory efficiency |
| End-to-End Latency | Time required to complete the agent pipeline |

---

# 🧪 MVP Scope

The first working prototype should demonstrate:

```text
USER TASK
    ↓
OPEN EXTENSION
    ↓
ENTER GOAL
    ↓
DOM EXTRACTION + SCREEN CAPTURE
    ↓
LOCAL PII DETECTION
    ↓
LOCAL REDACTION
    ↓
SANITIZED CONTEXT
    ↓
EXPRESS SERVER
    ↓
OLLAMA + QWEN VL
    ↓
STRUCTURED ACTION
    ↓
BROWSER EXECUTION
    ↓
OBSERVE AGAIN
```

---

# 🗺️ Development Roadmap

## Phase 1 — Extension Foundation

- [ ] Create Manifest V3 extension
- [ ] Build popup UI
- [ ] Implement active tab detection
- [ ] Establish extension messaging
- [ ] Implement DOM extraction

## Phase 2 — Perception

- [ ] Implement screenshot capture
- [ ] Add image preprocessing
- [ ] Integrate ONNX Runtime Web
- [ ] Integrate YOLO
- [ ] Normalize bounding box coordinates

## Phase 3 — Privacy Layer

- [ ] DOM-based PII detection
- [ ] OCR integration
- [ ] Regex-based detection
- [ ] Visual PII detection
- [ ] Region mapping
- [ ] Bounding box merging
- [ ] Screenshot redaction

## Phase 4 — Agent State

- [ ] Context fusion
- [ ] Session memory
- [ ] Action history
- [ ] Task lifecycle management

## Phase 5 — AI Reasoning

- [ ] Express API
- [ ] Ollama integration
- [ ] Qwen model integration
- [ ] Context builder
- [ ] Structured action generation

## Phase 6 — Autonomous Execution

- [ ] Action schema
- [ ] Action validation
- [ ] Content script executor
- [ ] Observe → Reason → Act loop

## Phase 7 — Evaluation

- [ ] Visual context accuracy testing
- [ ] PII precision and recall testing
- [ ] Redaction precision testing
- [ ] Latency benchmarking
- [ ] Resource utilization benchmarking

---

# 🛡️ Privacy Boundary

```text
┌───────────────────────────────────────┐
│            USER'S BROWSER             │
│                                       │
│  DOM + Screenshot + PII Detection     │
│              ↓                        │
│        LOCAL REDACTION                │
│              ↓                        │
│       SANITIZED CONTEXT               │
└───────────────┬───────────────────────┘
                │
                │ Only sanitized data
                ▼
┌───────────────────────────────────────┐
│          AI REASONING SERVER          │
│                                       │
│       Express → Ollama → Qwen         │
│                                       │
└───────────────────────────────────────┘
```

---

# 🏆 SIH Objective

AEGIS aims to demonstrate that an AI browser agent can:

- Understand visual and structural webpage context.
- Detect sensitive information locally.
- Protect user privacy before AI reasoning.
- Generate intelligent browser actions.
- Execute those actions safely.
- Operate within practical latency and resource constraints.

---

# 🔁 Core Principle

```text
OBSERVE
   ↓
UNDERSTAND
   ↓
PROTECT
   ↓
REASON
   ↓
ACT
   ↓
OBSERVE AGAIN
```

---

## 🚧 Project Status

**Currently in active development for Smart India Hackathon.**

The immediate goal is to build a working end-to-end prototype demonstrating a complete privacy-preserving browser automation loop.
