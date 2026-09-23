from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.assignment import Assignment, AssignmentType
from app.schemas.assignment import AssignmentResponse
from app.services.auth_service import get_current_user
from app.services.extraction_service import (
    extract_text_from_pdf,
    extract_text_from_docx,
    clean_text,
)

router = APIRouter(prefix="/assignments", tags=["assignments"])

MAX_FILE_SIZE_MB = 10


@router.post("/submit", response_model=AssignmentResponse, status_code=status.HTTP_201_CREATED)
async def submit_assignment(
    assignment_type: AssignmentType = Form(...),
    title: str | None = Form(None),
    pasted_text: str | None = Form(None),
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
        # file_bytes goes out of scope here and is garbage collected -- never written to disk
    else:
        raw_text = pasted_text

    cleaned = clean_text(raw_text)

    if not cleaned:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No readable text found in the submission.",
        )

    new_assignment = Assignment(
        owner_id=current_user.id,
        title=title,
        assignment_type=assignment_type,
        extracted_text=cleaned,
    )
    db.add(new_assignment)
    db.commit()
    db.refresh(new_assignment)

    return new_assignment