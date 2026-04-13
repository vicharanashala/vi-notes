# Vi-Notes

**Vi-Notes** is an authenticity verification platform that helps distinguish genuine human-written content from AI-generated or AI-assisted text.

Instead of relying only on what is written, Vi-Notes focuses on how it is written by combining writing behavior with statistical and linguistic patterns to build a more reliable way of verifying authorship.

---

## Why Vi-Notes?

With AI writing tools becoming widely accessible, it is increasingly difficult to determine whether content is truly human-written.

Most existing solutions focus only on analyzing the final text, which can often be misleading or easy to bypass.

Vi-Notes takes a different approach by examining:
- Writing behavior (how the content is created)
- Text patterns (what the content looks like)
- The relationship between the two

---

## Core Idea

Human writing is naturally dynamic and imperfect. It includes:
- Fluctuating typing speeds  
- Pauses during thinking  
- Edits and rewrites  
- Slight inconsistencies in structure  

AI-generated or pasted content, in contrast, often appears:
- Uniform  
- Highly consistent  
- Lacking natural behavioral signals  

Vi-Notes captures these subtle differences to assess authenticity.

---

## Key Features

### Writing Session Monitoring
- Tracks typing patterns without storing actual keystrokes  
- Detects pauses, edits, and writing flow  
- Identifies pasted or externally inserted content  

### Behavioral Analysis
- Pause patterns across sentences and paragraphs  
- Typing speed variations  
- Editing frequency relative to content complexity  
- Micro-behaviors around punctuation  

### Textual Analysis
- Sentence length variation  
- Vocabulary diversity  
- Writing style consistency  
- Natural irregularities in human writing  

### Cross-Verification Engine
- Matches writing behavior with final content  
- Detects mismatches and suspicious patterns  
- Flags unusually uniform or artificial text  

### Authenticity Reports
- Human-authorship confidence score  
- Highlighted suspicious sections  
- Clear explanation of detected patterns  
- Shareable summaries  

---

## Tech Stack

### Frontend
- React  
- TypeScript  
- Electron for capturing keyboard interaction  

### Backend
- Node.js  
- Express.js  
- REST APIs for session tracking and analysis  

### Database
- MongoDB  
- Secure and encrypted storage  

### Machine Learning
- TensorFlow / PyTorch  
- Behavioral and NLP-based analysis  
- Anomaly detection models  

---

## Privacy and Ethics

Vi-Notes is built with privacy-first principles:

- No storage of raw keystroke content  
- Only metadata such as timing, frequency, and structure is captured  
- Data is encrypted  
- Monitoring is limited to active writing sessions  
- Users retain control over their data  

---

## Goals

- Restore trust in digital writing  
- Differentiate human-written, AI-assisted, and AI-generated content  
- Adapt to evolving AI tools  
- Maintain ethical and transparent verification  

---

## Repository Scope

This repository currently represents:
- A design and conceptual foundation  
- A research and experimentation space  
- The starting point for a MERN-based implementation  

---

## Contributing

Contributions are welcome, especially for feature requests and implementations.  
If you are interested, please open or comment on an issue to begin discussion.

---

## License

This project is licensed under the MIT License.