import re
from app.services.prediction_service import predict_ai_probability

MIN_PASSAGE_LENGTH = 100  # characters -- shorter passages don't give the model enough signal
AI_FLAG_THRESHOLD = 65.0  # % AI-written to flag a passage


def split_into_passages(text: str) -> list[str]:
    """Split text into paragraphs, merging short ones so each passage has enough content to analyze."""
    raw_paragraphs = [p.strip() for p in re.split(r"\n\s*\n", text) if p.strip()]

    passages = []
    buffer = ""
    for paragraph in raw_paragraphs:
        buffer = f"{buffer} {paragraph}".strip() if buffer else paragraph
        if len(buffer) >= MIN_PASSAGE_LENGTH:
            passages.append(buffer)
            buffer = ""

    if buffer:
        if passages:
            passages[-1] = f"{passages[-1]} {buffer}"
        else:
            passages.append(buffer)

    return passages


def analyze_passages(text: str) -> list[dict]:
    """Split text into passages and run AI-detection on each individually."""
    passages = split_into_passages(text)

    results = []
    for index, passage_text in enumerate(passages):
        prediction = predict_ai_probability(passage_text)
        ai_percent = prediction["ai_written_percent"]

        is_flagged = ai_percent >= AI_FLAG_THRESHOLD
        flag_reason = None
        if is_flagged:
            flag_reason = f"High AI-writing confidence ({ai_percent:.0f}%)"

        results.append({
            "text": passage_text,
            "order_index": index,
            "ai_written_percent": ai_percent,
            "is_flagged": is_flagged,
            "flag_reason": flag_reason,
        })

    return results