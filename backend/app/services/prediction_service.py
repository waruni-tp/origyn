import joblib
import numpy as np
from pathlib import Path

from app.services.feature_extraction import extract_all_features

MODELS_DIR = Path(__file__).parent.parent / "models_ml"

_classifier = None
_scaler = None
_feature_columns = None


def _load_artifacts():
    """Lazy-load the trained model, scaler, and feature column order -- only once."""
    global _classifier, _scaler, _feature_columns
    if _classifier is None:
        _classifier = joblib.load(MODELS_DIR / "classifier.joblib")
        _scaler = joblib.load(MODELS_DIR / "scaler.joblib")
        _feature_columns = joblib.load(MODELS_DIR / "feature_columns.joblib")


def predict_ai_probability(text: str) -> dict:
    """
    Run the trained classifier on a piece of text.
    Returns AI/Human probability percentages.
    """
    _load_artifacts()

    features = extract_all_features(text)

    # Ensure features are in the exact same order the model was trained on
    feature_vector = np.array([[features[col] for col in _feature_columns]])
    feature_vector_scaled = _scaler.transform(feature_vector)

    probabilities = _classifier.predict_proba(feature_vector_scaled)[0]
    class_labels = _classifier.classes_

    result = {}
    for label, prob in zip(class_labels, probabilities):
        result[label] = round(float(prob) * 100, 2)

    return {
        "ai_written_percent": result.get("ai", 0.0),
        "human_written_percent": result.get("human", 0.0),
    }