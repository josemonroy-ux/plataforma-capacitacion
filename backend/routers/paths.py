from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
import models
import schemas
from auth import require_admin

router = APIRouter(prefix="/paths", tags=["Path Templates"])


@router.get("/", response_model=list[schemas.PathTemplateResponse])
def list_paths(
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin),
):
    """List all path templates with their courses. Admin only."""
    return db.query(models.PathTemplate).all()


@router.post("/", response_model=schemas.PathTemplateResponse, status_code=status.HTTP_201_CREATED)
def create_path(
    path_data: schemas.PathTemplateCreate,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin),
):
    """Create a new path template and link courses to it. Admin only."""
    db_path = models.PathTemplate(name=path_data.name, description=path_data.description)
    db.add(db_path)
    db.flush()  # Get the ID before linking courses

    for i, course_id in enumerate(path_data.course_ids):
        course = db.query(models.Course).filter(models.Course.id == course_id).first()
        if not course:
            raise HTTPException(status_code=404, detail=f"Course with id {course_id} not found")

        link = models.PathTemplateCourse(
            path_template_id=db_path.id,
            course_id=course_id,
            order=i,
        )
        db.add(link)

    db.commit()
    db.refresh(db_path)
    return db_path


@router.get("/{path_id}", response_model=schemas.PathTemplateResponse)
def get_path(
    path_id: int,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin),
):
    """Get a single path template by ID. Admin only."""
    path = db.query(models.PathTemplate).filter(models.PathTemplate.id == path_id).first()
    if not path:
        raise HTTPException(status_code=404, detail="Path template not found")
    return path


@router.delete("/{path_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_path(
    path_id: int,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin),
):
    """Delete a path template. Admin only."""
    path = db.query(models.PathTemplate).filter(models.PathTemplate.id == path_id).first()
    if not path:
        raise HTTPException(status_code=404, detail="Path template not found")
    db.delete(path)
    db.commit()
