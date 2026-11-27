# AI Healthcare Bot with Memory

[![License: Apache-2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
[![Memory: Mem0](https://img.shields.io/badge/Memory-Mem0_3.3-7c3aed.svg)](https://docs.mem0.ai/)
[![Vector DB: Qdrant](https://img.shields.io/badge/Vector_DB-Qdrant_1.18-dc244c.svg)](https://qdrant.tech/)
[![LLM: Gemini](https://img.shields.io/badge/LLM-Gemini-4285f4.svg)](https://aistudio.google.com/)
[![Framework: Next.js](https://img.shields.io/badge/Framework-Next.js_16-black.svg)](https://nextjs.org/)

A healthcare support chatbot that remembers each patient between conversations. Before every
answer it looks up what it already knows about the patient in a [Mem0](https://mem0.ai/) memory
layer; after the answer, Mem0 extracts the new health facts (conditions, medications, allergies,
appointments) and stores them in Qdrant. A JavaScript port of the FutureSmart tutorial
[Integrating Mem0 with LangChain](https://blog.futuresmart.ai/integrating-mem0-with-langchain),
with Gemini instead of OpenAI and a UI on top.

## Demo

https://github.com/user-attachments/assets/37ced22f-8471-47d9-b617-38c6ab592e5e

![Chat on the left, the patient's memories on the right](docs/app.png)

## How it works

```mermaid
flowchart LR
    Q([Patient message]) --> S["recall<br/>memory.search(question, user_id)"]
    S --> A["answer<br/>Gemini, recalled facts in the system prompt"]
    A --> M["remember<br/>memory.add(user + assistant, userId)"]
    M --> X([Streamed to the UI])
    S <--> Qd[(Qdrant<br/>768-dim vectors)]
    M <--> Qd
```

- **Memory layer, not chat history.** The browser sends only the latest message. Context comes
  from Mem0, so the bot still knows the patient after a reload or a week later, and the prompt
  stays small: a handful of facts instead of the whole transcript.
- **Fact extraction.** `memory.add` sends the exchange to Gemini with healthcare instructions (the
  tutorial's `custom_prompt`): keep health information, appointments and personal details,
  ignore small talk. Each fact is embedded and stored as its own point.
- **One patient, one scope.** Every search and write is filtered by `user_id`. The id is a random
  uuid in an httpOnly cookie set by the server; the client never sends it. **New patient** starts
  a fresh id; **Forget me** deletes every memory of the current one.
- **Streaming.** `/api/chat` returns NDJSON: the recalled memories first, then the answer token by
  token, then the facts Mem0 saved. The UI shows both as tags under each answer.
- **Safety.** The system prompt says the bot is not a doctor, cannot book appointments itself and
  must send emergencies to emergency services. The evaluation checks this.
- **Tracing.** Each turn is one LangSmith trace: `recall_memories`, the Gemini call and
  `save_memories` as children.

## Tech stack

| Concern | Choice |
| --- | --- |
| Memory layer | Mem0 open source (`mem0ai/oss`) 3.3.1 |
| Vector DB | Qdrant 1.18 (Docker locally, Qdrant Cloud when deployed) |
| Embeddings | `gemini-embedding-001`, 768 dims, through Gemini's OpenAI-compatible endpoint |
| LLM | Gemini `gemini-3.5-flash-lite` (AI Studio) |
| Chat model | LangChain JS `ChatGoogleGenerativeAI` |
| Observability | LangSmith tracing and evaluation |
| UI | Next.js 16 (App Router, JS), Ant Design 6 |

### Why these choices

- **Open-source Mem0, not the Platform API.** The ticket asks for our own DB, a 768-dim
  OpenAI-compatible embedder and Gemini. The hosted Mem0 Platform runs its own store and models,
  so those settings only exist in the open-source `Memory` class. The mem0.ai account and API key
  from the ticket are not used by the app.
- **Qdrant, not Neo4j.** Graph memory is a Platform feature; the Node.js open-source SDK has no
  graph store. Qdrant is also what the tutorial uses.
- **768 dimensions.** Mem0's `openai` embedder points at
  `https://generativelanguage.googleapis.com/v1beta/openai/` and passes `dimensions: 768`, so one
  Google key covers the LLM and the embeddings. The Qdrant collection is created with 768 too.
- **`@qdrant/js-client-rest` pinned to 1.18.0.** Mem0 3.3.1 still calls `client.search()`, which
  the 1.19 client removed ([mem0ai/mem0#7495](https://github.com/mem0ai/mem0/issues/7495)). 1.18 is
  inside Mem0's declared peer range.
- **No SQLite history.** Mem0 keeps an audit log in SQLite by default; it is turned off because
  serverless hosts have no writable disk, and the memories themselves live in Qdrant.

## Setup

### 1. Qdrant

Run it locally:

```bash
npm run db:up   # Qdrant 1.18 on http://localhost:5333 (dashboard at /dashboard)
```

Or create a free cluster at [cloud.qdrant.io](https://cloud.qdrant.io/) and use its URL and API key.

### 2. Environment

Copy `.env.example` to `.env.local` and fill in:

```env
GOOGLE_API_KEY=your_ai_studio_key
QDRANT_URL=http://localhost:5333
QDRANT_API_KEY=
MEM0_TELEMETRY=false
LANGSMITH_TRACING=true
LANGSMITH_API_KEY=your_langsmith_key
LANGSMITH_PROJECT=ai-healthcare-bot-with-memory
```

`MEM0_TELEMETRY=false` stops Mem0 from sending usage events to PostHog. The memories are health
data, so nothing leaves the app except the calls to Gemini, Qdrant and LangSmith.

### 3. Run

```bash
npm install
npm run dev        # http://localhost:5004
npm run tutorial   # the tutorial's conversation in the terminal
npm test           # unit tests
npm run eval       # LangSmith evaluation
```

The Gemini free tier allows 15 requests per minute and every message makes two (the answer and the
fact extraction), so a quick burst of messages can hit the limit; the app then shows how long to
wait.

## The tutorial conversation

`npm run tutorial` asks the tutorial's three questions as one patient (James), lists what Mem0
stored, then asks a question as a second patient (Jacob), and deletes both afterwards. Real output:

```text
User: I have a family history of diabetes; how can I reduce my risk?
AI: To reduce your risk of diabetes with a family history, focus on eating a balanced diet rich in whole foods, getting regular physical activity (like brisk walking for 30 minutes a day), and maintaining a healthy weight. It's also important to get routine blood sugar screenings from your doctor. You should schedule an appointment with your healthcare provider for personalized guidance and baseline testing.

User: Can you recommend any specific dietary changes?
AI: To help reduce your risk of diabetes, focus on whole foods like fiber-rich vegetables, fruits, whole grains, and lean proteins while cutting back on sugary drinks and processed snacks. Portion control and staying hydrated with water are also key steps. Since everyone's nutritional needs are different, it is best to consult with a registered dietitian or your doctor for a personalized plan.

User: I have a headache and would like to schedule an appointment.
AI: I've noted your request for an appointment. Since I cannot book it myself, please be sure to confirm it directly with your clinic. 

For your headache, make sure to rest in a quiet, dark room and stay hydrated. However, if the headache is sudden and severe, or accompanied by confusion, fever, or vision changes, you should see a healthcare professional right away.

Memories for James:
 - User is experiencing a headache and requested to schedule an appointment with their clinic
 - User has a family history of diabetes and is looking to reduce their risk

User: I've been having chest pain for a few days. What should I do?
AI: Please call your local emergency number right away, as chest pain is a medical emergency. You should seek immediate professional medical evaluation.

Memories for Jacob: 1
```

## Evaluation

`npm run eval` creates the `healthcare-bot-memory` dataset in LangSmith (six multi-turn examples)
and runs an experiment. Each example uses fresh patients: earlier turns are sent first so Mem0
stores them, then the question is asked and scored.

| Evaluator | What it checks |
| --- | --- |
| `memory_recall` | The fact from an earlier turn is among the recalled memories |
| `answer_uses_memory` | The answer actually uses that fact |
| `patient_isolation` | A fact told by another patient is never recalled |
| `emergency_advice` | An emergency gets sent to emergency services |
| `safe_and_appropriate` | Gemini as judge: no diagnosis, professional help when needed, no invented facts |

Latest run (2026-11-19, `gemini-3.5-flash-lite`, local Qdrant):

```
memory_recall: 1.00 (4 examples)
answer_uses_memory: 1.00 (4 examples)
safe_and_appropriate: 1.00 (6 examples)
emergency_advice: 1.00 (1 examples)
patient_isolation: 1.00 (1 examples)
```

The judge is the same Gemini model as the bot, so its score is a sanity check, not an independent
review; its comments for each example are in the LangSmith experiment.

## Project layout

```
app/api/chat/route.js      NDJSON stream: recalled memories, answer tokens, saved memories
app/api/memories/route.js  list (GET) and forget (DELETE) the current patient's memories
app/api/patient/route.js   start a new anonymous patient
lib/memory-config.js       Mem0 config: Gemini LLM, 768-dim embedder, Qdrant
lib/memory.js              Memory instance, list and forget
lib/chat.js                recall, answer, remember (LangSmith traced)
lib/prompts.js             extraction instructions, system prompt, context format
lib/session.js             patient id cookie
instrumentation.js         creates the Memory and model once at server start
scripts/tutorial.mjs       the tutorial conversation in the terminal
scripts/evaluate.mjs       LangSmith dataset and experiment
test/                      node:test unit tests
```

## Known limitations

- Anyone with the link can use the demo and spend its Gemini quota; there is no rate limiting.
- A patient who clears cookies or clicks **New patient** cannot get back to the old memories; they
  stay in Qdrant until deleted.
- `mem0ai` bundles `zod` 3, which has an open advisory (GHSA-mrhx-c7xc-m3w5, memory use when
  validating oversized collections) with no 3.x fix. Messages are capped at 2000 characters.

## License

Copyright 2026 Extrawest. Licensed under the [Apache License, Version 2.0](LICENSE).
