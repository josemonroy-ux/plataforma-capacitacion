"""
Seed data for development and testing.
Creates default admin, a demo collaborator, sample courses, a learning path, and assigns it.
"""
from sqlalchemy.orm import Session
import models
from auth import get_password_hash


def seed_data(db: Session):
    """Populate the database with initial demo data if empty."""
    # Skip if already seeded
    if db.query(models.User).first():
        return

    # ── Users ──────────────────────────────────
    admin = models.User(
        email="admin@empresa.com",
        full_name="Administrador",
        hashed_password=get_password_hash("admin123"),
        role="admin",
    )
    db.add(admin)

    collaborator = models.User(
        email="colaborador@empresa.com",
        full_name="María García López",
        hashed_password=get_password_hash("colab123"),
        role="collaborator",
    )
    db.add(collaborator)
    db.flush()

    # ── Courses ────────────────────────────────
    courses_data = [
        {
            "title": "Bienvenida y Cultura Organizacional",
            "description": "Conoce nuestra misión, visión y valores fundamentales. Aprende sobre la historia de la empresa, nuestro ADN corporativo y lo que nos hace únicos en el mercado.",
            "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            "order": 1,
        },
        {
            "title": "Políticas y Normativas Internas",
            "description": "Revisa el reglamento interno de trabajo, código de ética, políticas de seguridad de la información, protección de datos personales y lineamientos de conducta.",
            "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            "order": 2,
        },
        {
            "title": "Herramientas de Trabajo Corporativas",
            "description": "Tutorial completo sobre el uso de las herramientas corporativas: correo electrónico, Microsoft Teams, plataformas internas, VPN y sistemas de gestión.",
            "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            "order": 3,
        },
        {
            "title": "Seguridad y Salud en el Trabajo",
            "description": "Protocolos de seguridad, plan de evacuación, primeros auxilios básicos, prevención de riesgos laborales y ergonomía en tu espacio de trabajo.",
            "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            "order": 4,
        },
        {
            "title": "Comunicación Efectiva y Trabajo en Equipo",
            "description": "Técnicas de comunicación asertiva, manejo constructivo de conflictos, colaboración interdepartamental y mejores prácticas para un ambiente laboral positivo.",
            "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            "order": 5,
        },
        {
            "title": "Compliance y Ética Empresarial",
            "description": "Marco regulatorio aplicable, prevención de lavado de dinero, política anti-soborno, canal de denuncias y buenas prácticas de gobierno corporativo.",
            "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            "order": 6,
        },
    ]

    courses = []
    for data in courses_data:
        course = models.Course(**data)
        db.add(course)
        courses.append(course)
    db.flush()

    # ── Path Template ──────────────────────────
    path = models.PathTemplate(
        name="Onboarding Nuevos Colaboradores",
        description="Ruta de capacitación obligatoria para todos los nuevos colaboradores. "
        "Cubre los aspectos fundamentales para integrarse exitosamente a la empresa.",
    )
    db.add(path)
    db.flush()

    # Link courses to path template
    for i, course in enumerate(courses):
        link = models.PathTemplateCourse(
            path_template_id=path.id,
            course_id=course.id,
            order=i,
        )
        db.add(link)
    db.flush()

    # ── Assign path to collaborator ────────────
    assignment = models.UserPathAssignment(
        user_id=collaborator.id,
        path_template_id=path.id,
    )
    db.add(assignment)
    db.flush()

    # Create progress entries for each course
    for course in courses:
        progress = models.UserCourseProgress(
            user_id=collaborator.id,
            course_id=course.id,
            assignment_id=assignment.id,
            completed=False,
        )
        db.add(progress)

    db.commit()
    print("[OK] Seed data created successfully!")
    print("   Admin:        admin@empresa.com / admin123")
    print("   Colaborador:  colaborador@empresa.com / colab123")
