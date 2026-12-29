from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from auth import require_admin
from database import get_db
from models.models import Document, DocumentImage, User
from schemas.document_schema import DocumentCreate, DocumentUpdate

router = APIRouter(
    prefix="/documents",
    tags=["Documents"],
)

UPLOAD_FOLDER = Path(__file__).resolve().parent.parent / "uploads"
UPLOAD_FOLDER.mkdir(parents=True, exist_ok=True)

MAX_UPLOAD_SIZE = 5 * 1024 * 1024  # 5 MB
ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
ALLOWED_CONTENT_TYPES = {
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
}


def _has_valid_image_signature(data: bytes, extension: str) -> bool:
    if extension in {".jpg", ".jpeg"}:
        return data.startswith(b"\xff\xd8\xff")
    if extension == ".png":
        return data.startswith(b"\x89PNG\r\n\x1a\n")
    if extension == ".webp":
        return (
            len(data) >= 12
            and data[:4] == b"RIFF"
            and data[8:12] == b"WEBP"
        )
    return False


@router.post("/upload")
async def upload_document_image(
    file: UploadFile = File(...),
    _: User = Depends(require_admin),
):
    original_name = file.filename or ""
    extension = Path(original_name).suffix.lower()
    content_type = (file.content_type or "").split(";")[0].strip().lower()

    if extension not in ALLOWED_IMAGE_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Format file tidak didukung. Gunakan JPG, PNG, atau WEBP.",
        )

    if content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Tipe konten file tidak valid.",
        )

    if (
        extension in {".jpg", ".jpeg"}
        and content_type not in {"image/jpeg", "image/jpg"}
    ) or (
        extension == ".png" and content_type != "image/png"
    ) or (
        extension == ".webp" and content_type != "image/webp"
    ):
        raise HTTPException(
            status_code=400,
            detail="Ekstensi dan tipe konten file tidak cocok.",
        )

    data = await file.read(MAX_UPLOAD_SIZE + 1)
    await file.close()

    if not data:
        raise HTTPException(status_code=400, detail="File kosong.")
    if len(data) > MAX_UPLOAD_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Ukuran file maksimal 5 MB.",
        )
    if not _has_valid_image_signature(data, extension):
        raise HTTPException(
            status_code=400,
            detail="Isi file bukan gambar yang valid.",
        )

    stored_extension = ".jpg" if extension == ".jpeg" else extension
    filename = f"{uuid4().hex}{stored_extension}"
    file_path = (UPLOAD_FOLDER / filename).resolve()

    if file_path.parent != UPLOAD_FOLDER.resolve():
        raise HTTPException(status_code=400, detail="Nama file tidak valid.")

    try:
        with open(file_path, "xb") as buffer:
            buffer.write(data)
    except OSError:
        raise HTTPException(
            status_code=500,
            detail="Gagal menyimpan file.",
        )

    return {
        "message": "Upload berhasil",
        "url": f"/uploads/{filename}",
    }


@router.get("/")
def get_documents(
    db: Session = Depends(get_db),
):
    documents = (
        db.query(Document)
        .order_by(Document.id.desc())
        .all()
    )

    result = []

    for document in documents:

        images = (
            db.query(DocumentImage)
            .filter(
                DocumentImage.document_id == document.id
            )
            .order_by(DocumentImage.image_order)
            .all()
        )

        result.append({
            "id": document.id,
            "title": document.title,
            "description": document.description,
            "event_date": document.event_date,
            "thumbnail": document.thumbnail,
            "created_at": document.created_at,
            "updated_at": document.updated_at,
            "images": [
                image.image_url
                for image in images
            ],
        })

    return {
        "message": "Data dokumentasi berhasil diambil",
        "data": result,
    }


@router.post("/")
def create_document(
    document: DocumentCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    new_document = Document(
        title=document.title,
        description=document.description,
        event_date=document.event_date,
        thumbnail=document.thumbnail,
    )

    try:
        db.add(new_document)
        db.flush()

        if document.images:
            for index, image in enumerate(document.images):
                db.add(
                    DocumentImage(
                        document_id=new_document.id,
                        image_url=image,
                        image_order=index + 1,
                    )
                )

        db.commit()
        db.refresh(new_document)
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Terjadi kesalahan pada server",
        )

    return {
        "message": "Dokumentasi berhasil ditambahkan",
        "data": {
            "id": new_document.id,
            "title": new_document.title,
            "description": new_document.description,
            "event_date": new_document.event_date,
            "thumbnail": new_document.thumbnail,
            "images": document.images,
        },
    }


@router.put("/{document_id}")
def update_document(
    document_id: int,
    document: DocumentUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    existing_document = db.query(Document).filter(
        Document.id == document_id
    ).first()

    if not existing_document:
        raise HTTPException(
            status_code=404,
            detail="Dokumentasi tidak ditemukan",
        )

    existing_document.title = document.title
    existing_document.description = document.description
    existing_document.event_date = document.event_date
    existing_document.thumbnail = document.thumbnail

    try:
        db.query(DocumentImage).filter(
            DocumentImage.document_id == document_id
        ).delete()

        if document.images:
            for index, image in enumerate(document.images):
                db.add(
                    DocumentImage(
                        document_id=document_id,
                        image_url=image,
                        image_order=index + 1,
                    )
                )

        db.commit()
        db.refresh(existing_document)
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Terjadi kesalahan pada server",
        )

    return {
        "message": "Dokumentasi berhasil diperbarui",
        "data": {
            "id": existing_document.id,
            "title": existing_document.title,
            "description": existing_document.description,
            "event_date": existing_document.event_date,
            "thumbnail": existing_document.thumbnail,
            "images": document.images,
        },
    }


@router.delete("/{document_id}")
def delete_document(
    document_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    existing_document = db.query(Document).filter(
        Document.id == document_id
    ).first()

    if not existing_document:
        raise HTTPException(
            status_code=404,
            detail="Dokumentasi tidak ditemukan",
        )

    try:
        db.query(DocumentImage).filter(
            DocumentImage.document_id == document_id
        ).delete()

        db.delete(existing_document)
        db.commit()
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Terjadi kesalahan pada server",
        )

    return {
        "message": "Dokumentasi berhasil dihapus",
        "deleted_id": document_id,
    }
