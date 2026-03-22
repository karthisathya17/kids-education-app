import json
from datetime import date
from fastapi import APIRouter, HTTPException, Depends
from app.database import get_db
from app.auth import get_current_user
from app.schemas.schemas import SubmitAnswerRequest, LessonProgressResponse, DashboardStats

router = APIRouter(prefix="/api/progress", tags=["progress"])


@router.post("/submit")
async def submit_lesson(data: SubmitAnswerRequest, current_user: dict = Depends(get_current_user)):
    with get_db() as conn:
        # Verify child belongs to parent
        child = conn.execute(
            "SELECT * FROM child_profiles WHERE id = ? AND parent_id = ?",
            (data.child_id, current_user["user_id"])
        ).fetchone()
        if not child:
            raise HTTPException(status_code=404, detail="Child profile not found")

        # Get lesson info
        lesson = conn.execute("SELECT * FROM lessons WHERE id = ?", (data.lesson_id,)).fetchone()
        if not lesson:
            raise HTTPException(status_code=404, detail="Lesson not found")

        # Get questions for this lesson
        questions = conn.execute(
            "SELECT * FROM questions WHERE lesson_id = ?", (data.lesson_id,)
        ).fetchall()

        # Calculate score
        total_questions = len(questions)
        correct_answers = 0

        if total_questions > 0:
            question_map = {q["id"]: q["correct_answer"] for q in questions}
            for answer in data.answers:
                q_id = answer.get("question_id")
                user_answer = answer.get("answer")
                if q_id in question_map and question_map[q_id] == user_answer:
                    correct_answers += 1
            score = int((correct_answers / total_questions) * 100)
        else:
            score = 100  # Lessons without questions auto-complete

        # Calculate rewards
        stars_earned = lesson["stars_reward"] if score >= 70 else 0
        points_earned = int(lesson["points_reward"] * (score / 100))

        # Update or create progress
        existing = conn.execute(
            "SELECT * FROM lesson_progress WHERE child_id = ? AND lesson_id = ?",
            (data.child_id, data.lesson_id)
        ).fetchone()

        status = "completed" if score >= 70 else "in_progress"

        if existing:
            # Only update if new score is better
            new_stars = max(existing["stars_earned"], stars_earned)
            new_points = max(existing["points_earned"], points_earned)
            new_score = max(existing["score"], score)
            conn.execute(
                """UPDATE lesson_progress SET score = ?, stars_earned = ?, points_earned = ?,
                   status = ?, attempts = attempts + 1, completed_at = CURRENT_TIMESTAMP
                   WHERE child_id = ? AND lesson_id = ?""",
                (new_score, new_stars, new_points, status, data.child_id, data.lesson_id)
            )
            # Calculate incremental rewards
            extra_stars = new_stars - existing["stars_earned"]
            extra_points = new_points - existing["points_earned"]
        else:
            conn.execute(
                """INSERT INTO lesson_progress (child_id, lesson_id, status, score, stars_earned, points_earned, attempts, completed_at)
                   VALUES (?, ?, ?, ?, ?, ?, 1, CURRENT_TIMESTAMP)""",
                (data.child_id, data.lesson_id, status, score, stars_earned, points_earned)
            )
            extra_stars = stars_earned
            extra_points = points_earned

        # Update child totals
        if extra_stars > 0 or extra_points > 0:
            conn.execute(
                "UPDATE child_profiles SET total_stars = total_stars + ?, total_points = total_points + ? WHERE id = ?",
                (extra_stars, extra_points, data.child_id)
            )

        # Update level based on total points
        updated_child = conn.execute("SELECT total_points FROM child_profiles WHERE id = ?", (data.child_id,)).fetchone()
        new_level = (updated_child["total_points"] // 100) + 1
        conn.execute("UPDATE child_profiles SET current_level = ? WHERE id = ?", (new_level, data.child_id))

        # Update daily streak
        today = date.today().isoformat()
        existing_streak = conn.execute(
            "SELECT * FROM daily_streaks WHERE child_id = ? AND date = ?",
            (data.child_id, today)
        ).fetchone()
        if existing_streak:
            conn.execute(
                "UPDATE daily_streaks SET lessons_completed = lessons_completed + 1, points_earned = points_earned + ? WHERE child_id = ? AND date = ?",
                (extra_points, data.child_id, today)
            )
        else:
            conn.execute(
                "INSERT INTO daily_streaks (child_id, date, lessons_completed, points_earned) VALUES (?, ?, 1, ?)",
                (data.child_id, today, extra_points)
            )

        # Check achievements
        _check_achievements(conn, data.child_id, score)

        return {
            "score": score,
            "correct_answers": correct_answers,
            "total_questions": total_questions,
            "stars_earned": stars_earned,
            "points_earned": points_earned,
            "status": status,
        }


def _check_achievements(conn, child_id: int, latest_score: int):
    # Get child stats
    child = conn.execute("SELECT * FROM child_profiles WHERE id = ?", (child_id,)).fetchone()
    completed = conn.execute(
        "SELECT COUNT(*) as cnt FROM lesson_progress WHERE child_id = ? AND status = 'completed'",
        (child_id,)
    ).fetchone()["cnt"]

    subjects_tried = conn.execute(
        "SELECT COUNT(DISTINCT l.subject_id) as cnt FROM lesson_progress lp JOIN lessons l ON lp.lesson_id = l.id WHERE lp.child_id = ?",
        (child_id,)
    ).fetchone()["cnt"]

    streak_days = conn.execute(
        "SELECT COUNT(*) as cnt FROM daily_streaks WHERE child_id = ? AND lessons_completed > 0 ORDER BY date DESC",
        (child_id,)
    ).fetchone()["cnt"]

    # Get all achievements not yet earned
    unearned = conn.execute(
        """SELECT a.* FROM achievements a WHERE a.id NOT IN
           (SELECT achievement_id FROM child_achievements WHERE child_id = ?)""",
        (child_id,)
    ).fetchall()

    for achievement in unearned:
        earned = False
        req_type = achievement["requirement_type"]
        req_value = achievement["requirement_value"]

        if req_type == "lessons_completed" and completed >= req_value:
            earned = True
        elif req_type == "stars_earned" and child["total_stars"] >= req_value:
            earned = True
        elif req_type == "points_earned" and child["total_points"] >= req_value:
            earned = True
        elif req_type == "perfect_score" and latest_score == 100:
            earned = True
        elif req_type == "daily_streak" and streak_days >= req_value:
            earned = True
        elif req_type == "subjects_tried" and subjects_tried >= req_value:
            earned = True

        if earned:
            conn.execute(
                "INSERT OR IGNORE INTO child_achievements (child_id, achievement_id) VALUES (?, ?)",
                (child_id, achievement["id"])
            )
            conn.execute(
                "UPDATE child_profiles SET total_points = total_points + ? WHERE id = ?",
                (achievement["points_reward"], child_id)
            )


@router.get("/child/{child_id}", response_model=list[LessonProgressResponse])
async def get_child_progress(child_id: int, current_user: dict = Depends(get_current_user)):
    with get_db() as conn:
        child = conn.execute(
            "SELECT * FROM child_profiles WHERE id = ? AND parent_id = ?",
            (child_id, current_user["user_id"])
        ).fetchone()
        if not child:
            raise HTTPException(status_code=404, detail="Child profile not found")

        progress = conn.execute(
            "SELECT * FROM lesson_progress WHERE child_id = ?", (child_id,)
        ).fetchall()
        return [LessonProgressResponse(**dict(p)) for p in progress]


@router.get("/dashboard/{child_id}", response_model=DashboardStats)
async def get_dashboard(child_id: int, current_user: dict = Depends(get_current_user)):
    with get_db() as conn:
        child = conn.execute(
            "SELECT * FROM child_profiles WHERE id = ? AND parent_id = ?",
            (child_id, current_user["user_id"])
        ).fetchone()
        if not child:
            raise HTTPException(status_code=404, detail="Child profile not found")

        total_lessons = conn.execute("SELECT COUNT(*) as cnt FROM lessons").fetchone()["cnt"]
        completed_lessons = conn.execute(
            "SELECT COUNT(*) as cnt FROM lesson_progress WHERE child_id = ? AND status = 'completed'",
            (child_id,)
        ).fetchone()["cnt"]

        # Calculate streak
        streak_days = conn.execute(
            "SELECT COUNT(*) as cnt FROM daily_streaks WHERE child_id = ? AND lessons_completed > 0",
            (child_id,)
        ).fetchone()["cnt"]

        # Subject progress
        subjects = conn.execute("SELECT * FROM subjects ORDER BY order_index").fetchall()
        subjects_progress = []
        for subject in subjects:
            sub_total = conn.execute(
                "SELECT COUNT(*) as cnt FROM lessons WHERE subject_id = ?", (subject["id"],)
            ).fetchone()["cnt"]
            sub_completed = conn.execute(
                """SELECT COUNT(*) as cnt FROM lesson_progress lp
                   JOIN lessons l ON lp.lesson_id = l.id
                   WHERE lp.child_id = ? AND l.subject_id = ? AND lp.status = 'completed'""",
                (child_id, subject["id"])
            ).fetchone()["cnt"]
            subjects_progress.append({
                "subject_id": subject["id"],
                "name": subject["name"],
                "icon": subject["icon"],
                "color": subject["color"],
                "total_lessons": sub_total,
                "completed_lessons": sub_completed,
                "progress_percent": int((sub_completed / sub_total * 100)) if sub_total > 0 else 0,
            })

        return DashboardStats(
            total_lessons=total_lessons,
            completed_lessons=completed_lessons,
            total_stars=child["total_stars"],
            total_points=child["total_points"],
            current_level=child["current_level"],
            current_streak=streak_days,
            subjects_progress=subjects_progress,
        )


@router.get("/achievements/{child_id}")
async def get_achievements(child_id: int, current_user: dict = Depends(get_current_user)):
    with get_db() as conn:
        child = conn.execute(
            "SELECT * FROM child_profiles WHERE id = ? AND parent_id = ?",
            (child_id, current_user["user_id"])
        ).fetchone()
        if not child:
            raise HTTPException(status_code=404, detail="Child profile not found")

        achievements = conn.execute(
            """SELECT a.*, ca.earned_at FROM achievements a
               LEFT JOIN child_achievements ca ON a.id = ca.achievement_id AND ca.child_id = ?
               ORDER BY a.id""",
            (child_id,)
        ).fetchall()

        return [
            {
                "id": a["id"],
                "name": a["name"],
                "description": a["description"],
                "icon": a["icon"],
                "requirement_type": a["requirement_type"],
                "requirement_value": a["requirement_value"],
                "points_reward": a["points_reward"],
                "earned": a["earned_at"] is not None,
                "earned_at": a["earned_at"],
            }
            for a in achievements
        ]
