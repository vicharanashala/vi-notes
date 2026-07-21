import json
import random
from pathlib import Path

# Human-style texts (varying lengths, structures, and vocabularies)
HUMAN_TEXTS = [
    "I was thinking about the way we write. Sometimes I stop. Sometimes I write quickly. The flow is never constant.",
    "This is my personal notes on anti-gravity and physics. The field of study is extremely interesting but requires dedication.",
    "To be honest, the project has many constraints. We need to work on Electron, MongoDB, and the React frontend in parallel.",
    "Drafting an essay is hard. You write a sentence, change a few words, delete a typo, and continue. It takes time.",
    "I love drinking coffee in the morning before starting my programming tasks. It helps me focus and structure my thoughts.",
    "Let's see if we can get this model to train correctly. If the feature extraction works, the logistic regression will converge.",
    "Yesterday I went for a walk in the park. The trees were green, and the air was fresh. It was a nice break from coding.",
    "Web development is fun but challenging. CSS positioning always takes more time than expected. Tailwind is sometimes easier.",
    "The keyboard timing signature should identify natural typing. High delay variance and occasional corrections are key human signals.",
    "Why does it take so long to load the session list? Oh, we had an infinite loop re-fetching the auth token. Fixed now.",
]

# AI-style texts (extremely polished, structured, uniform length and high vocabulary diversity but low length variance)
AI_TEXTS = [
    "The synthesis of anti-gravity propulsion systems requires a comprehensive understanding of quantum electrodynamics and general relativity.",
    "Artificial intelligence models generate text based on probabilistic distributions of word sequences trained on massive corpora.",
    "To build a production-ready desktop wrapper with Electron, one must carefully configure the main process and IPC communication channels.",
    "The implementation of a custom logistic regression classifier enables real-time scoring of behavioral writing metrics on edge devices.",
    "Keystroke dynamics analysis provides a non-invasive biometric signature that can be utilized for continuous user authentication.",
    "Optimal web application architecture separates client-side state management from backend database persistent storage containers.",
    "Linguistic analysis of automated compositions reveals high vocabulary diversity paired with low variations in sentence length constraints.",
    "Natural language processing engines construct sentences by selecting tokens that maximize the cumulative log-likelihood of the output.",
    "A systematic review of statistical anomalies in paste events is critical for identifying non-live composition patterns in text editors.",
    "The primary objective of this project is to implement an automated verification system for detecting human drafting characteristics.",
]

def generate_random_paragraph(sources, num_sentences=4):
    sentences = []
    for _ in range(num_sentences):
        sentences.append(random.choice(sources))
    return " ".join(sentences)

def main():
    print("Generating training dataset...")
    output_path = Path(__file__).parent.parent / "data" / "pretrained_dataset.jsonl"
    output_path.parent.mkdir(parents=True, exist_ok=True)

    records = []
    random.seed(42)

    # Generate 300 Human writing session samples
    for i in range(300):
        content = generate_random_paragraph(HUMAN_TEXTS, random.randint(2, 5))
        char_count = len(content)
        word_count = len(content.split())
        
        # Human metrics: high keystrokes, low paste fraction, active timing
        total_keystrokes = int(char_count * random.uniform(0.9, 1.35))
        avg_hold = random.uniform(80.0, 130.0)
        avg_gap = random.uniform(140.0, 290.0)
        
        # Very low paste
        paste_events = random.choices([0, 1], weights=[0.9, 0.1])[0]
        paste_chars = random.randint(5, 30) if paste_events > 0 else 0

        records.append({
            "label": "human",
            "content": content,
            "wordCount": word_count,
            "timingSummary": {
                "totalKeystrokes": total_keystrokes,
                "avgHoldMs": round(avg_hold, 1),
                "avgGapMs": round(avg_gap, 1)
            },
            "pasteSummary": {
                "totalEvents": paste_events,
                "totalChars": paste_chars
            }
        })

    # Generate 300 AI/Pasted writing session samples
    for i in range(300):
        content = generate_random_paragraph(AI_TEXTS, random.randint(2, 5))
        char_count = len(content)
        word_count = len(content.split())

        # AI metrics: minimal keystrokes (if mock-typed or fully pasted)
        is_fully_pasted = random.choice([True, False])
        if is_fully_pasted:
            total_keystrokes = random.randint(0, 10)
            avg_hold = 0.0
            avg_gap = 0.0
            paste_events = random.randint(1, 3)
            paste_chars = char_count
        else:
            # Partially pasted (e.g. user pasted paragraphs from AI)
            paste_events = random.randint(1, 2)
            paste_chars = int(char_count * random.uniform(0.6, 0.95))
            total_keystrokes = int((char_count - paste_chars) * random.uniform(0.8, 1.1))
            avg_hold = random.uniform(60.0, 110.0) if total_keystrokes > 0 else 0.0
            avg_gap = random.uniform(100.0, 240.0) if total_keystrokes > 0 else 0.0

        records.append({
            "label": "ai",
            "content": content,
            "wordCount": word_count,
            "timingSummary": {
                "totalKeystrokes": total_keystrokes,
                "avgHoldMs": round(avg_hold, 1) if avg_hold > 0 else None,
                "avgGapMs": round(avg_gap, 1) if avg_gap > 0 else None
            },
            "pasteSummary": {
                "totalEvents": paste_events,
                "totalChars": paste_chars
            }
        })

    # Write as JSONL
    with open(output_path, "w", encoding="utf-8") as f:
        for r in records:
            f.write(json.dumps(r) + "\n")

    print(f"Generated {len(records)} records at {output_path}")

if __name__ == "__main__":
    main()
