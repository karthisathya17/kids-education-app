from fastapi import APIRouter, HTTPException
from app.database import get_db
from app.schemas.schemas import SubjectResponse, LessonResponse, QuestionResponse

router = APIRouter(prefix="/api/lessons", tags=["lessons"])


@router.get("/subjects", response_model=list[SubjectResponse])
async def get_subjects():
    with get_db() as conn:
        subjects = conn.execute(
            "SELECT s.*, COUNT(l.id) as lesson_count FROM subjects s LEFT JOIN lessons l ON s.id = l.subject_id GROUP BY s.id ORDER BY s.order_index"
        ).fetchall()
        return [SubjectResponse(**dict(s)) for s in subjects]


@router.get("/subjects/{subject_id}/lessons", response_model=list[LessonResponse])
async def get_lessons_by_subject(subject_id: int):
    with get_db() as conn:
        subject = conn.execute("SELECT * FROM subjects WHERE id = ?", (subject_id,)).fetchone()
        if not subject:
            raise HTTPException(status_code=404, detail="Subject not found")

        lessons = conn.execute(
            "SELECT * FROM lessons WHERE subject_id = ? ORDER BY order_index",
            (subject_id,)
        ).fetchall()
        return [LessonResponse(**dict(l)) for l in lessons]


@router.get("/all", response_model=list[LessonResponse])
async def get_all_lessons():
    with get_db() as conn:
        lessons = conn.execute("SELECT * FROM lessons ORDER BY subject_id, order_index").fetchall()
        return [LessonResponse(**dict(l)) for l in lessons]


@router.get("/{lesson_id}", response_model=LessonResponse)
async def get_lesson(lesson_id: int):
    with get_db() as conn:
        lesson = conn.execute("SELECT * FROM lessons WHERE id = ?", (lesson_id,)).fetchone()
        if not lesson:
            raise HTTPException(status_code=404, detail="Lesson not found")
        return LessonResponse(**dict(lesson))


@router.get("/{lesson_id}/questions", response_model=list[QuestionResponse])
async def get_lesson_questions(lesson_id: int):
    with get_db() as conn:
        lesson = conn.execute("SELECT * FROM lessons WHERE id = ?", (lesson_id,)).fetchone()
        if not lesson:
            raise HTTPException(status_code=404, detail="Lesson not found")

        questions = conn.execute(
            "SELECT * FROM questions WHERE lesson_id = ? ORDER BY order_index",
            (lesson_id,)
        ).fetchall()
        return [QuestionResponse(**dict(q)) for q in questions]
