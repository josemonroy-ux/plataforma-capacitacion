from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
import models
import schemas
from auth import require_admin

router = APIRouter(prefix="/assignments", tags=["Assignments"])


@router.post("/", response_model=schemas.AssignmentResponse, status_code=status.HTTP_201_CREATED)
def assign_path_to_user(
    assignment_data: schemas.AssignmentCreate,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin),
):
    """Assign a learning path to a user. Creates progress entries for each course. Admin only."""
    # Verify user exists
    user = db.query(models.User).filter(models.User.id == assignment_data.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Verify path exists
    path = db.query(models.PathTemplate).filter(
        models.PathTemplate.id == assignment_data.path_template_id
    ).first()
    if not path:
        raise HTTPException(status_code=404, detail="Path template not found")

    # Check for duplicate assignment
    existing = db.query(models.UserPathAssignment).filter(
        models.UserPathAssignment.user_id == assignment_data.user_id,
        models.UserPathAssignment.path_template_id == assignment_data.path_template_id,
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="This path is already assigned to the user")

    # Create the assignment
    db_assignment = models.UserPathAssignment(
        user_id=assignment_data.user_id,
        path_template_id=assignment_data.path_template_id,
    )
    db.add(db_assignment)
    db.flush()

    # Create individual progress entries for each course in the path
    path_courses = db.query(models.PathTemplateCourse).filter(
        models.PathTemplateCourse.path_template_id == assignment_data.path_template_id
    ).all()

    for pc in path_courses:
        progress = models.UserCourseProgress(
            user_id=assignment_data.user_id,
            course_id=pc.course_id,
            assignment_id=db_assignment.id,
            completed=False,
        )
        db.add(progress)

    db.commit()
    db.refresh(db_assignment)
    return db_assignment


@router.get("/", response_model=list[schemas.AssignmentResponse])
def list_assignments(
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin),
):
    """List all path assignments. Admin only."""
    return db.query(models.UserPathAssignment).order_by(
        models.UserPathAssignment.assigned_at.desc()
    ).all()
