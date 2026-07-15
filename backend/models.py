from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime, timezone

from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    full_name = Column(String, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(String, default="collaborator")  # "admin" | "collaborator"
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    # Relationships
    assignments = relationship("UserPathAssignment", back_populates="user", cascade="all, delete-orphan")
    progress = relationship("UserCourseProgress", back_populates="user", cascade="all, delete-orphan")


class Course(Base):
    __tablename__ = "courses"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text, default="")
    url = Column(String, default="")
    order = Column(Integer, default=0)
    course_type = Column(String, default="curso")  # "curso" | "evaluacion"
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    # Relationships
    path_courses = relationship("PathTemplateCourse", back_populates="course", cascade="all, delete-orphan")
    progress = relationship("UserCourseProgress", back_populates="course", cascade="all, delete-orphan")


class PathTemplate(Base):
    __tablename__ = "path_templates"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    description = Column(Text, default="")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    # Relationships
    courses = relationship(
        "PathTemplateCourse",
        back_populates="path_template",
        cascade="all, delete-orphan",
        order_by="PathTemplateCourse.order",
    )
    assignments = relationship("UserPathAssignment", back_populates="path_template", cascade="all, delete-orphan")


class PathTemplateCourse(Base):
    """Association table linking PathTemplate and Course with ordering."""
    __tablename__ = "path_template_courses"

    id = Column(Integer, primary_key=True, index=True)
    path_template_id = Column(Integer, ForeignKey("path_templates.id", ondelete="CASCADE"), nullable=False)
    course_id = Column(Integer, ForeignKey("courses.id", ondelete="CASCADE"), nullable=False)
    order = Column(Integer, default=0)

    # Relationships
    path_template = relationship("PathTemplate", back_populates="courses")
    course = relationship("Course", back_populates="path_courses")


class UserPathAssignment(Base):
    """Tracks which learning paths are assigned to which users."""
    __tablename__ = "user_path_assignments"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    path_template_id = Column(Integer, ForeignKey("path_templates.id", ondelete="CASCADE"), nullable=False)
    assigned_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    # Relationships
    user = relationship("User", back_populates="assignments")
    path_template = relationship("PathTemplate", back_populates="assignments")
    progress = relationship("UserCourseProgress", back_populates="assignment", cascade="all, delete-orphan")


class UserCourseProgress(Base):
    """Tracks individual course completion status per user per assignment."""
    __tablename__ = "user_course_progress"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    course_id = Column(Integer, ForeignKey("courses.id", ondelete="CASCADE"), nullable=False)
    assignment_id = Column(Integer, ForeignKey("user_path_assignments.id", ondelete="CASCADE"), nullable=False)
    completed = Column(Boolean, default=False)
    completed_at = Column(DateTime, nullable=True)

    # Relationships
    user = relationship("User", back_populates="progress")
    course = relationship("Course", back_populates="progress")
    assignment = relationship("UserPathAssignment", back_populates="progress")
