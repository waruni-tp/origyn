import io
import re
import fitz  # PyMuPDF
from docx import Document
from fastapi import HTTPException, status


def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract raw text from a PDF file's bytes."""
    try:
        doc = fitz.open(stream=file_bytes, filetype="pdf")
        text = "\n".join(page.get_text() for page in doc)
        doc.close()
        return text
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Could not read the PDF file. It may be corrupted or password-protected.",
        )


def extract_text_from_docx(file_bytes: bytes) -> str:
    """Extract raw text from a DOCX file's bytes."""
    try:
        doc = Document(io.BytesIO(file_bytes))
        return "\n".join(paragraph.text for paragraph in doc.paragraphs)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Could not read the DOCX file. It may be corrupted.",
        )


def clean_text(raw_text: str) -> str:
    """Normalize whitespace and strip artifacts from extracted text."""
    text = raw_text.replace("\r\n", "\n").replace("\r", "\n")
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()