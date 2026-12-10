import spacy
import textstat
import numpy as np

nlp = spacy.load("en_core_web_sm")


def extract_basic_stats(text: str, doc) -> dict:
    """Sentence and word-level statistics."""
    sentences = list(doc.sents)
    sentence_lengths = [len(sent.text.split()) for sent in sentences]
    words = [token.text for token in doc if not token.is_punct and not token.is_space]

    return {
        "num_sentences": len(sentences),
        "num_words": len(words),
        "avg_sentence_length": float(np.mean(sentence_lengths)) if sentence_lengths else 0.0,
        "sentence_length_std": float(np.std(sentence_lengths)) if len(sentence_lengths) > 1 else 0.0,
        "avg_word_length": float(np.mean([len(w) for w in words])) if words else 0.0,
    }

def extract_vocabulary_features(doc) -> dict:
    """Vocabulary diversity and richness."""
    words = [token.text.lower() for token in doc if not token.is_punct and not token.is_space]

    if not words:
        return {"type_token_ratio": 0.0, "unique_word_count": 0}

    unique_words = set(words)

    return {
        "type_token_ratio": len(unique_words) / len(words),
        "unique_word_count": len(unique_words),
    }


def extract_readability_features(text: str) -> dict:
    """Readability scores using the textstat library."""
    return {
        "flesch_reading_ease": textstat.flesch_reading_ease(text),
        "flesch_kincaid_grade": textstat.flesch_kincaid_grade(text),
        "gunning_fog": textstat.gunning_fog(text),
    }

import re


def extract_style_features(text: str, doc) -> dict:
    """Punctuation usage and stylistic patterns."""
    num_chars = len(text) if text else 1  # avoid division by zero

    comma_count = text.count(",")
    semicolon_count = text.count(";")
    exclamation_count = text.count("!")
    question_count = text.count("?")

    # POS tag distribution -- proportion of adjectives/adverbs can hint at writing style
    pos_counts = {}
    for token in doc:
        pos_counts[token.pos_] = pos_counts.get(token.pos_, 0) + 1
    total_tokens = len(doc) if len(doc) > 0 else 1

    return {
        "comma_ratio": comma_count / num_chars,
        "semicolon_ratio": semicolon_count / num_chars,
        "exclamation_ratio": exclamation_count / num_chars,
        "question_ratio": question_count / num_chars,
        "adjective_ratio": pos_counts.get("ADJ", 0) / total_tokens,
        "adverb_ratio": pos_counts.get("ADV", 0) / total_tokens,
    }

from sentence_transformers import SentenceTransformer

_embedding_model = None


def get_embedding_model():
    """Lazy-load the embedding model so it's only loaded once, on first use."""
    global _embedding_model
    if _embedding_model is None:
        _embedding_model = SentenceTransformer("all-MiniLM-L6-v2")
    return _embedding_model


def extract_embedding(text: str) -> np.ndarray:
    """Generate a semantic embedding vector for the text."""
    model = get_embedding_model()
    embedding = model.encode(text, convert_to_numpy=True)
    return embedding

def get_embeddings_batch(texts: list[str]) -> np.ndarray:
    """Generate embeddings for many texts at once -- far faster than one at a time."""
    model = get_embedding_model()
    return model.encode(texts, batch_size=64, show_progress_bar=True, convert_to_numpy=True)

def extract_all_features(text: str) -> dict:
    """Run the full feature extraction pipeline on a piece of text."""
    doc = nlp(text)

    features = {}
    features.update(extract_basic_stats(text, doc))
    features.update(extract_vocabulary_features(doc))
    features.update(extract_readability_features(text))
    features.update(extract_style_features(text, doc))

    embedding = extract_embedding(text)
    for i, value in enumerate(embedding):
        features[f"embedding_{i}"] = float(value)

    return features


def extract_style_profile_features(text: str) -> dict:
    """
    Extract only the interpretable style features (no embeddings) used for
    personal writing-style comparison -- content/topic shouldn't affect this,
    only *how* someone writes.
    """
    doc = nlp(text)
    features = {}
    features.update(extract_basic_stats(text, doc))
    features.update(extract_vocabulary_features(doc))
    features.update(extract_readability_features(text))
    features.update(extract_style_features(text, doc))
    # Drop raw counts that scale with document length, not writing style
    features.pop("num_sentences", None)
    features.pop("num_words", None)
    features.pop("unique_word_count", None)
    return features