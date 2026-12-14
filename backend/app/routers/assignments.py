
import json

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File,
    Form,
    status,
)
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.assignment import Assignment, AssignmentType
from app.models.passage import Passage

from app.schemas.assignment import (
    AssignmentResponse,
    AssignmentSummary,
    WritingSampleSelection,
)

from app.services.auth_service import get_current_user
from app.services.prediction_service import predict_ai_probability
from app.services.passage_service import analyze_passages
from app.services.writing_profile_service import (
    get_past_style_features,
    calculate_writing_consistency,
)

from app.services.extraction_service import (
    extract_text_from_pdf,
    extract_text_from_docx,
    clean_text,
)


router = APIRouter(prefix="/assignments", tags=["assignments"])

MAX_FILE_SIZE_MB = 10
MIN_WRITING_SAMPLE_WORDS = 200
MAX_COLLABORATORS = 20
MAX_COLLABORATOR_NAME_LENGTH = 100


def clean_collaborator_names(
    collaborators_json: str | None,
) -> list[str]:
    """Validate and clean collaborator names submitted for a group assignment."""

    if not collaborators_json:
        return []

    try:
        names = json.loads(collaborators_json)
    except json.JSONDecodeError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid collaborator data.",
        )

    if not isinstance(names, list):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Collaborators must be provided as a list of names.",
        )

    if len(names) > MAX_COLLABORATORS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"You can add a maximum of {MAX_COLLABORATORS} collaborators.",
        )

    cleaned_names = []
    seen_names = set()

    for name in names:
        if not isinstance(name, str):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Each collaborator name must be text.",
            )

        cleaned_name = name.strip()

        if not cleaned_name:
            continue

        if len(cleaned_name) > MAX_COLLABORATOR_NAME_LENGTH:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "Each collaborator name must contain no more than "
                    f"{MAX_COLLABORATOR_NAME_LENGTH} characters."
                ),
            )

        normalized_name = cleaned_name.casefold()

        if normalized_name not in seen_names:
            seen_names.add(normalized_name)
            cleaned_names.append(cleaned_name)

    return cleaned_names


def build_assignment_summary(assignment: Assignment) -> dict:
    """Build a lightweight assignment summary for the frontend."""

    word_count = len(assignment.extracted_text.split())

    eligible = (
        assignment.assignment_type == AssignmentType.individual
        and word_count >= MIN_WRITING_SAMPLE_WORDS
    )

    if assignment.assignment_type == AssignmentType.group:
        message = (
            "Group assignments cannot be used as personal writing samples."
        )
    elif word_count < MIN_WRITING_SAMPLE_WORDS:
        message = (
            f"This assignment needs at least {MIN_WRITING_SAMPLE_WORDS} words. "
            f"It currently contains {word_count} words."
        )
    else:
        message = "Eligible for selection as a writing sample."

    return {
        "id": assignment.id,
        "title": assignment.title,
        "assignment_type": assignment.assignment_type,
        "created_at": assignment.created_at,
        "word_count": word_count,
        "is_writing_sample": assignment.is_writing_sample,
        "writing_sample_eligible": eligible,
        "eligibility_message": message,
    }


@router.get("", response_model=list[AssignmentSummary])
def list_assignments(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List only the authenticated student's assignments."""

    assignments = (
        db.query(Assignment)
        .filter(Assignment.owner_id == current_user.id)
        .order_by(Assignment.created_at.desc())
        .all()
    )

    return [
        build_assignment_summary(assignment)
        for assignment in assignments
    ]


@router.get(
    "/{assignment_id}",
    response_model=AssignmentResponse,
)
def get_assignment(
    assignment_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Retrieve one of the authenticated student's own assignments."""

    assignment = (
        db.query(Assignment)
        .filter(
            Assignment.id == assignment_id,
            Assignment.owner_id == current_user.id,
        )
        .first()
    )

    if assignment is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Assignment not found.",
        )

    return assignment


@router.delete("/{assignment_id}")
def delete_assignment(
    assignment_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Permanently delete one of the authenticated student's assignments."""

    assignment = (
        db.query(Assignment)
        .filter(
            Assignment.id == assignment_id,
            Assignment.owner_id == current_user.id,
        )
        .first()
    )

    if assignment is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Assignment not found.",
        )

    try:
        # Delete dependent passages first because the foreign key
        # does not currently have an ON DELETE CASCADE rule.
        db.query(Passage).filter(
            Passage.assignment_id == assignment.id
        ).delete(synchronize_session=False)

        # Delete the assignment after its passages.
        db.delete(assignment)

        # Both operations are committed together.
        db.commit()

    except Exception:
        db.rollback()
        raise

    return {
        "message": "Assignment and its passages deleted successfully."
    }


@router.patch(
    "/{assignment_id}/writing-sample",
    response_model=AssignmentSummary,
)
def update_writing_sample_selection(
    assignment_id: int,
    selection: WritingSampleSelection,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Select or deselect one of the student's own writing samples."""

    assignment = (
        db.query(Assignment)
        .filter(
            Assignment.id == assignment_id,
            Assignment.owner_id == current_user.id,
        )
        .first()
    )

    if assignment is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Assignment not found.",
        )

    if selection.is_writing_sample:
        if assignment.assignment_type != AssignmentType.individual:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Group assignments cannot be selected as writing samples.",
            )

        word_count = len(assignment.extracted_text.split())

        if word_count < MIN_WRITING_SAMPLE_WORDS:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    f"Assignments must contain at least "
                    f"{MIN_WRITING_SAMPLE_WORDS} words. "
                    f"This assignment contains {word_count} words."
                ),
            )

    try:
        assignment.is_writing_sample = selection.is_writing_sample
        db.commit()
        db.refresh(assignment)
    except Exception:
        db.rollback()
        raise

    return build_assignment_summary(assignment)


@router.post(
    "/submit",
    response_model=AssignmentResponse,
    status_code=status.HTTP_201_CREATED,
)
async def submit_assignment(
    assignment_type: AssignmentType = Form(...),
    title: str | None = Form(None),
    pasted_text: str | None = Form(None),
    collaborators_json: str | None = Form(None),
    file: UploadFile | None = File(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not file and not pasted_text:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Provide either a file or pasted text.",
        )

    if file and pasted_text:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Provide either a file or pasted text, not both.",
        )

    # Collaborators are metadata for group assignments only.
    if assignment_type == AssignmentType.group:
        collaborator_names = clean_collaborator_names(collaborators_json)
    else:
        collaborator_names = []

    if file:
        file_bytes = await file.read()

        size_mb = len(file_bytes) / (1024 * 1024)

        if size_mb > MAX_FILE_SIZE_MB:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"File too large. Max size is {MAX_FILE_SIZE_MB}MB.",
            )

        filename = (file.filename or "").lower()

        if filename.endswith(".pdf"):
            raw_text = extract_text_from_pdf(file_bytes)

        elif filename.endswith(".docx"):
            raw_text = extract_text_from_docx(file_bytes)

        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Unsupported file type. Please upload a PDF or DOCX file.",
            )

    else:
        raw_text = pasted_text

    cleaned = clean_text(raw_text)

    if not cleaned:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No readable text found in the submission.",
        )

    # Existing AI detection and passage analysis remain unchanged.
    prediction = predict_ai_probability(cleaned)
    passage_results = analyze_passages(cleaned)

    # Compare only against previously selected writing samples.
    if assignment_type == AssignmentType.individual:
        past_features = get_past_style_features(
            db,
            current_user.id,
        )

        consistency = calculate_writing_consistency(
            cleaned,
            past_features,
        )

    else:
        consistency = {
            "writing_consistency_percent": None,
            "profile_status": "not_applicable",
            "message": (
                "Personal writing comparison is disabled "
                "for group assignments."
            ),
        }

    new_assignment = Assignment(
        owner_id=current_user.id,
        title=title,
        assignment_type=assignment_type,
        extracted_text=cleaned,
        ai_written_percent=prediction["ai_written_percent"],
        human_written_percent=prediction["human_written_percent"],
        writing_consistency_percent=consistency["writing_consistency_percent"],
        profile_status=consistency["profile_status"],
        profile_message=consistency["message"],
        is_writing_sample=False,
        collaborators=collaborator_names,
    )

    try:
        db.add(new_assignment)
        db.commit()
        db.refresh(new_assignment)

        for passage_data in passage_results:
            passage = Passage(
                assignment_id=new_assignment.id,
                text=passage_data["text"],
                order_index=passage_data["order_index"],
                ai_written_percent=passage_data["ai_written_percent"],
                is_flagged=passage_data["is_flagged"],
                flag_reason=passage_data["flag_reason"],
            )

            db.add(passage)

        db.commit()
        db.refresh(new_assignment)

    except Exception:
        db.rollback()
        raise

    return new_assignment
