from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
import models
import schemas
from auth import require_admin

router = APIRouter(prefix="/courses", tags=["Courses"])


@router.get("/", response_model=list[schemas.CourseResponse])
def list_courses(
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin),
):
    """List all courses ordered by position. Admin only."""
    return db.query(models.Course).order_by(models.Course.order).all()


@router.post("/", response_model=schemas.CourseResponse, status_code=status.HTTP_201_CREATED)
def create_course(
    course_data: schemas.CourseCreate,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin),
):
    """Create a new course. Admin only."""
    db_course = models.Course(**course_data.model_dump())
    db.add(db_course)
    db.commit()
    db.refresh(db_course)
    return db_course


@router.put("/{course_id}", response_model=schemas.CourseResponse)
def update_course(
    course_id: int,
    course_data: schemas.CourseUpdate,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin),
):
    """Update an existing course. Admin only."""
    db_course = db.query(models.Course).filter(models.Course.id == course_id).first()
    if not db_course:
        raise HTTPException(status_code=404, detail="Course not found")

    for key, value in course_data.model_dump(exclude_unset=True).items():
        setattr(db_course, key, value)

    db.commit()
    db.refresh(db_course)
    return db_course


@router.delete("/{course_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_course(
    course_id: int,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin),
):
    """Delete a course. Admin only."""
    db_course = db.query(models.Course).filter(models.Course.id == course_id).first()
    if not db_course:
        raise HTTPException(status_code=404, detail="Course not found")
    db.delete(db_course)
    db.commit()
