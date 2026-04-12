"""
Text analysis: extract linguistic and statistical signals from written content.
Fixed: transition word detection now uses word-boundary matching to avoid false positives.
"""
import re
from collections import Counter
from typing import List
import numpy as np

try:
    import textstat
    TEXTSTAT_AVAILABLE = True
except ImportError:
    TEXTSTAT_AVAILABLE = False


# Transition phrases that are overused in AI-generated text
# Using word-boundary aware matching
TRANSITION_PHRASES = [
    'furthermore', 'moreover', 'additionally', 'consequently',
    'therefore', 'subsequently', 'nevertheless', 'nonetheless',
    'in conclusion', 'in summary', 'to summarize', 'to conclude',
    'in addition', 'it is worth noting', 'it is important to note',
    'as a result', 'in other words', 'on the other hand',
    'that being said', 'having said that',
]

# Filler words that indicate human writing
FILLER_WORDS = {
    'actually', 'basically', 'honestly', 'literally', 'like', 'just',
    'really', 'quite', 'very', 'so', 'well', 'anyway', 'though',
    'kind of', 'sort of', 'i mean', 'you know',
}


def extract_text_features(content: str) -> dict:
    if not content or len(content.strip()) < 20:
        return _empty_text_features()

    sentences = _split_sentences(content)
    words = _tokenize_words(content)
    paragraphs = [p.strip() for p in content.split('\n\n') if p.strip()]
    content_lower = content.lower()

    if not sentences or not words:
        return _empty_text_features()

    # === Sentence length variation ===
    sent_lengths = [len(s.split()) for s in sentences if s.strip()]
    sent_mean = float(np.mean(sent_lengths)) if sent_lengths else 0
    sent_std = float(np.std(sent_lengths)) if len(sent_lengths) > 1 else 0
    sent_cv = sent_std / sent_mean if sent_mean > 0 else 0

    # === Vocabulary richness ===
    total_words = len(words)
    word_freq = Counter(w.lower() for w in words)
    unique_words = len(word_freq)
    type_token_ratio = unique_words / total_words if total_words > 0 else 0

    # Hapax legomena: words appearing exactly once
    hapax_count = sum(1 for c in word_freq.values() if c == 1)
    hapax_ratio = hapax_count / unique_words if unique_words > 0 else 0

    # === Punctuation patterns ===
    comma_rate = content.count(',') / total_words if total_words > 0 else 0
    semicolon_rate = content.count(';') / total_words if total_words > 0 else 0
    exclamation_count = content.count('!')
    question_count = content.count('?')
    em_dash_count = content.count('—') + content.count('--')
    ellipsis_count = content.count('...')

    # === Paragraph structure ===
    para_lengths = [len(p.split()) for p in paragraphs]
    para_length_cv = (
        float(np.std(para_lengths)) / float(np.mean(para_lengths))
        if len(para_lengths) > 1 and np.mean(para_lengths) > 0
        else 0
    )

    # === Readability ===
    flesch_score = textstat.flesch_reading_ease(content) if TEXTSTAT_AVAILABLE else 50.0
    gunning_fog = textstat.gunning_fog(content) if TEXTSTAT_AVAILABLE else 10.0

    # === Filler word density ===
    # Check for single-word fillers using word boundaries
    filler_count = 0
    for word in words:
        if word.lower() in FILLER_WORDS:
            filler_count += 1
    # Check for multi-word fillers
    for phrase in ['kind of', 'sort of', 'i mean', 'you know']:
        filler_count += content_lower.count(phrase)
    filler_rate = filler_count / total_words if total_words > 0 else 0

    # === Transition word density (AI indicator) ===
    # Count unique transition phrases present (not frequency) to avoid false positives
    # Use word-boundary matching for single words, substring for phrases
    transition_count = 0
    for phrase in TRANSITION_PHRASES:
        if ' ' in phrase:
            # Multi-word phrase
            if phrase in content_lower:
                transition_count += 1
        else:
            # Single word — use word boundary
            if re.search(r'\b' + re.escape(phrase) + r'\b', content_lower):
                transition_count += 1
    
    transition_rate = transition_count / len(sentences) if sentences else 0

    # === Word length variation ===
    word_lengths = [len(w) for w in words]
    word_len_cv = (
        float(np.std(word_lengths)) / float(np.mean(word_lengths))
        if word_lengths and np.mean(word_lengths) > 0
        else 0
    )

    return {
        'sentence_count': len(sentences),
        'word_count': total_words,
        'unique_word_count': unique_words,
        'type_token_ratio': type_token_ratio,
        'hapax_ratio': hapax_ratio,
        'sent_length_mean': sent_mean,
        'sent_length_std': sent_std,
        'sent_length_cv': sent_cv,
        'para_count': len(paragraphs),
        'para_length_cv': para_length_cv,
        'comma_rate': comma_rate,
        'semicolon_rate': semicolon_rate,
        'exclamation_count': exclamation_count,
        'question_count': question_count,
        'em_dash_count': em_dash_count,
        'ellipsis_count': ellipsis_count,
        'filler_rate': filler_rate,
        'transition_rate': transition_rate,
        'word_len_cv': word_len_cv,
        'flesch_score': float(flesch_score),
        'gunning_fog': float(gunning_fog),
    }


def _split_sentences(text: str) -> List[str]:
    sentences = re.split(r'(?<=[.!?])\s+', text.strip())
    return [s for s in sentences if len(s.split()) >= 2]


def _tokenize_words(text: str) -> List[str]:
    return re.findall(r"\b[a-zA-Z']+\b", text)


def _empty_text_features() -> dict:
    return {k: 0.0 for k in [
        'sentence_count', 'word_count', 'unique_word_count', 'type_token_ratio',
        'hapax_ratio', 'sent_length_mean', 'sent_length_std', 'sent_length_cv',
        'para_count', 'para_length_cv', 'comma_rate', 'semicolon_rate',
        'exclamation_count', 'question_count', 'em_dash_count', 'ellipsis_count',
        'filler_rate', 'transition_rate', 'word_len_cv', 'flesch_score', 'gunning_fog',
    ]}
