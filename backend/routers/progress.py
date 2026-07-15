from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timezone

from database import get_db
import models
import schemas
from auth import get_current_user, require_admin

router = APIRouter(prefix="/progress", tags=["Progress"])


@router.get("/dashboard", response_model=schemas.DashboardResponse)
def get_dashboard(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """
    Get the current user's training dashboard.
    Returns all assigned paths with courses and completion status.
    """
    assignments = db.query(models.UserPathAssignment).filter(
        models.UserPathAssignment.user_id == current_user.id
    ).all()

    paths_data = []
    total_courses = 0
    completed_courses = 0

    for assignment in assignments:
        path = assignment.path_template

        # Get progress entries for this assignment
        progress_entries = db.query(models.UserCourseProgress).filter(
            models.UserCourseProgress.assignment_id == assignment.id
        ).all()

        # Build course order map from the path template
        path_course_orders = {
            pc.course_id: pc.order for pc in path.courses
        }

        courses_data = []
        for prog in progress_entries:
            course = prog.course
            courses_data.append(schemas.CourseProgressItem(
                progress_id=prog.id,
                course_id=course.id,
                title=course.title,
                description=course.description or "",
                url=course.url or "",
                course_type=course.course_type or "curso",
                completed=prog.completed,
                completed_at=prog.completed_at,
            ))
            total_courses += 1
            if prog.completed:
                completed_courses += 1

        # Sort courses by their order in the path template
        courses_data.sort(key=lambda c: path_course_orders.get(c.course_id, 0))

        paths_data.append(schemas.PathProgressItem(
            path_id=assignment.path_template_id,
            path_name=path.name,
            path_description=path.description or "",
            courses=courses_data,
        ))

    percentage = round((completed_courses / total_courses * 100) if total_courses > 0 else 0, 1)

    return schemas.DashboardResponse(
        user=schemas.UserResponse(
            id=current_user.id,
            email=current_user.email,
            full_name=current_user.full_name,
            role=current_user.role,
            created_at=current_user.created_at,
        ),
        progress_percentage=percentage,
        total_courses=total_courses,
        completed_courses=completed_courses,
        paths=paths_data,
    )


@router.put("/{progress_id}/complete", response_model=schemas.ProgressUpdateResponse)
def toggle_course_completion(
    progress_id: int,
    body: schemas.ProgressUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """Toggle a course's completion status. Returns updated progress totals."""
    progress = db.query(models.UserCourseProgress).filter(
        models.UserCourseProgress.id == progress_id,
        models.UserCourseProgress.user_id == current_user.id,
    ).first()

    if not progress:
        raise HTTPException(status_code=404, detail="Progress entry not found")

    progress.completed = body.completed
    progress.completed_at = datetime.now(timezone.utc) if body.completed else None
    db.commit()
    db.refresh(progress)

    # Recalculate global totals for this user
    all_progress = db.query(models.UserCourseProgress).filter(
        models.UserCourseProgress.user_id == current_user.id
    ).all()

    total = len(all_progress)
    completed = sum(1 for p in all_progress if p.completed)
    percentage = round((completed / total * 100) if total > 0 else 0, 1)

    return schemas.ProgressUpdateResponse(
        progress_id=progress.id,
        completed=progress.completed,
        completed_at=progress.completed_at,
        progress_percentage=percentage,
        total_courses=total,
        completed_courses=completed,
    )


@router.get("/admin/users", response_model=list[schemas.AdminProgressResponse])
def get_all_users_progress(
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin),
):
    """Get progress summary for all collaborators. Admin only."""
    users = db.query(models.User).filter(models.User.role == "collaborator").all()
    result = []

    for user in users:
        all_progress = db.query(models.UserCourseProgress).filter(
            models.UserCourseProgress.user_id == user.id
        ).all()

        total = len(all_progress)
        completed = sum(1 for p in all_progress if p.completed)
        percentage = round((completed / total * 100) if total > 0 else 0, 1)

        result.append(schemas.AdminProgressResponse(
            user_id=user.id,
            full_name=user.full_name,
            email=user.email,
            total_courses=total,
            completed_courses=completed,
            progress_percentage=percentage,
        ))

    return result
