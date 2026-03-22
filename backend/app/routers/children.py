from fastapi import APIRouter, HTTPException, Depends
from app.database import get_db
from app.auth import get_current_user
from app.schemas.schemas import ChildProfileCreate, ChildProfileUpdate, ChildProfileResponse

router = APIRouter(prefix="/api/children", tags=["children"])


@router.get("/", response_model=list[ChildProfileResponse])
async def get_children(current_user: dict = Depends(get_current_user)):
    with get_db() as conn:
        children = conn.execute(
            "SELECT * FROM child_profiles WHERE parent_id = ?",
            (current_user["user_id"],)
        ).fetchall()
        return [ChildProfileResponse(**dict(c)) for c in children]


@router.post("/", response_model=ChildProfileResponse)
async def create_child(data: ChildProfileCreate, current_user: dict = Depends(get_current_user)):
    with get_db() as conn:
        cursor = conn.execute(
            "INSERT INTO child_profiles (parent_id, name, age, avatar, grade_level) VALUES (?, ?, ?, ?, ?)",
            (current_user["user_id"], data.name, data.age, data.avatar, data.grade_level)
        )
        child_id = cursor.lastrowid
        child = conn.execute("SELECT * FROM child_profiles WHERE id = ?", (child_id,)).fetchone()
        return ChildProfileResponse(**dict(child))


@router.get("/{child_id}", response_model=ChildProfileResponse)
async def get_child(child_id: int, current_user: dict = Depends(get_current_user)):
    with get_db() as conn:
        child = conn.execute(
            "SELECT * FROM child_profiles WHERE id = ? AND parent_id = ?",
            (child_id, current_user["user_id"])
        ).fetchone()
        if not child:
            raise HTTPException(status_code=404, detail="Child profile not found")
        return ChildProfileResponse(**dict(child))


@router.put("/{child_id}", response_model=ChildProfileResponse)
async def update_child(child_id: int, data: ChildProfileUpdate, current_user: dict = Depends(get_current_user)):
    with get_db() as conn:
        child = conn.execute(
            "SELECT * FROM child_profiles WHERE id = ? AND parent_id = ?",
            (child_id, current_user["user_id"])
        ).fetchone()
        if not child:
            raise HTTPException(status_code=404, detail="Child profile not found")

        updates = {}
        if data.name is not None:
            updates["name"] = data.name
        if data.age is not None:
            updates["age"] = data.age
        if data.avatar is not None:
            updates["avatar"] = data.avatar
        if data.grade_level is not None:
            updates["grade_level"] = data.grade_level

        if updates:
            set_clause = ", ".join(f"{k} = ?" for k in updates)
            values = list(updates.values()) + [child_id]
            conn.execute(f"UPDATE child_profiles SET {set_clause} WHERE id = ?", values)

        child = conn.execute("SELECT * FROM child_profiles WHERE id = ?", (child_id,)).fetchone()
        return ChildProfileResponse(**dict(child))


@router.delete("/{child_id}")
async def delete_child(child_id: int, current_user: dict = Depends(get_current_user)):
    with get_db() as conn:
        child = conn.execute(
            "SELECT * FROM child_profiles WHERE id = ? AND parent_id = ?",
            (child_id, current_user["user_id"])
        ).fetchone()
        if not child:
            raise HTTPException(status_code=404, detail="Child profile not found")
        conn.execute("DELETE FROM child_profiles WHERE id = ?", (child_id,))
        return {"message": "Child profile deleted"}
