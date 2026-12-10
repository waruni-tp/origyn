
import numpy as np
from sqlalchemy.orm import Session

from app.models.assignment import Assignment, AssignmentType
from app.services.feature_extraction import extract_style_profile_features


MIN_PAST_ASSIGNMENTS = 3
MIN_WORDS = 200

MIN_STD_FLOOR = 0.001
MAX_Z_SCORE = 3.0
BASELINE_Z = 0.8


# Interpretable writing-style features.
PROFILE_FEATURES = [
    "avg_sentence_length",
    "sentence_length_std",
    "avg_word_length",
    "type_token_ratio",
    "flesch_reading_ease",
    "adjective_ratio",
]


def get_past_style_features(
    db: Session,
    user_id: int,
    exclude_assignment_id: int | None = None,
) -> list[dict]:
    """
    Retrieve writing-style features from assignments explicitly
    selected by the student as writing samples.

    Only the owner's individual assignments containing at least
    MIN_WORDS words are eligible.

    AI detector scores are never used to determine eligibility.
    """

    query = db.query(Assignment).filter(
        Assignment.owner_id == user_id,
        Assignment.assignment_type == AssignmentType.individual,
        Assignment.is_writing_sample.is_(True),
    )

    if exclude_assignment_id is not None:
        query = query.filter(
            Assignment.id != exclude_assignment_id
        )

    selected_assignments = query.order_by(
        Assignment.created_at.desc()
    ).all()

    qualifying_assignments = [
        assignment
        for assignment in selected_assignments
        if len(assignment.extracted_text.split()) >= MIN_WORDS
    ]

    return [
        extract_style_profile_features(assignment.extracted_text)
        for assignment in qualifying_assignments
    ]


def calculate_writing_consistency(
    new_text: str,
    past_features_list: list[dict],
) -> dict:
    """
    Compare a new individual assignment's writing style against
    the student's explicitly selected historical writing samples.

    This is a writing-style consistency indicator, not proof
    of authorship or AI usage.
    """

    word_count = len(new_text.split())

    if word_count < MIN_WORDS:
        return {
            "writing_consistency_percent": None,
            "profile_status": "text_too_short",
            "message": (
                f"Writing-style comparison requires at least "
                f"{MIN_WORDS} words. This submission contains "
                f"{word_count} words."
            ),
        }

    if len(past_features_list) < MIN_PAST_ASSIGNMENTS:
        return {
            "writing_consistency_percent": None,
            "profile_status": "insufficient_data",
            "message": (
                "Writing profile not yet established. Select at least "
                f"{MIN_PAST_ASSIGNMENTS} previous individual assignments "
                f"containing {MIN_WORDS}+ words each as writing samples. "
                f"{len(past_features_list)} qualifying samples currently available."
            ),
        }

    past_matrix = np.array(
        [
            [features[name] for name in PROFILE_FEATURES]
            for features in past_features_list
        ],
        dtype=float,
    )

    means = past_matrix.mean(axis=0)
    stds = past_matrix.std(axis=0)

    # Prevent near-zero variation from producing extreme scores.
    stds = np.maximum(
        stds,
        np.maximum(0.1 * np.abs(means), MIN_STD_FLOOR),
    )

    new_features = extract_style_profile_features(new_text)

    new_vector = np.array(
        [new_features[name] for name in PROFILE_FEATURES],
        dtype=float,
    )

    z_scores = np.minimum(
        np.abs((new_vector - means) / stds),
        MAX_Z_SCORE,
    )

    avg_z_score = float(np.mean(z_scores))

    excess = max(0.0, avg_z_score - BASELINE_Z)

    consistency = 100.0 * np.exp(-0.5 * excess)

    return {
        "writing_consistency_percent": round(
            float(consistency), 2
        ),
        "profile_status": "established",
        "message": (
            "Writing-style consistency was calculated using "
            "the student's selected writing samples. "
            "This score is not proof of authorship."
        ),
    }
