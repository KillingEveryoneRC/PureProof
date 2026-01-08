from fastapi import APIRouter, Depends, HTTPException, Request
from sqlite3 import Connection
from db.db_setup import get_db
from .schemas import TestCreate, SubmissionCreate
import json
from difflib import SequenceMatcher

router = APIRouter()

def get_similarity(a, b):
    return SequenceMatcher(None, str(a), str(b)).ratio()

@router.get("/{test_id}/submissions")
async def list_test_submissions(test_id: int, db: Connection = Depends(get_db)):
    cursor = db.cursor()
    cursor.execute("""
        SELECT ts.id, ts.student_name, ts.started_at, ts.total_score, ts.ip_address,
        (SELECT COUNT(*) FROM test_submissions ts2 
         WHERE ts2.test_id = ts.test_id 
         AND ts2.ip_address = ts.ip_address 
         AND ts2.id != ts.id) as shared_count
        FROM test_submissions ts
        WHERE ts.test_id = ? 
        ORDER BY started_at DESC
    """, (test_id,))
    submissions = cursor.fetchall()

    return [
        {
            "id": s[0],
            "student_name": s[1],
            "date": s[2],
            "grade": s[3],
            "ip": s[4],
            "is_ip_shared": s[5] > 0
        }
        for s in submissions
    ]

@router.get("/submission/{submission_id}")
async def get_submission_details(submission_id: int, db: Connection = Depends(get_db)):
    cursor = db.cursor()

    cursor.execute("""
        SELECT ts.test_id, ts.student_name, ts.started_at, ts.ip_address, t.title 
        FROM test_submissions ts JOIN tests t ON ts.test_id = t.id WHERE ts.id = ?
    """, (submission_id,))
    sub = cursor.fetchone()
    if not sub: raise HTTPException(status_code=404, detail="Submission not found")
    test_id = sub[0]

    cursor.execute("""
        SELECT sa.id,sa.question_id,sa.answer_text,sa.time_spent,sa.has_detections,q.text,q.points,q.type
        FROM student_answers sa JOIN questions q ON sa.question_id = q.id WHERE sa.submission_id = ?
    """, (submission_id,))
    answers = cursor.fetchall()

    cursor.execute("""
        SELECT sa.question_id, sa.answer_text, ts.student_name 
        FROM student_answers sa JOIN test_submissions ts ON sa.submission_id = ts.id
        WHERE ts.test_id = ? AND ts.id != ?
    """, (test_id, submission_id))
    other_answers = cursor.fetchall()

    detailed_answers = []
    for a in answers:
        q_id = a[1]
        ans_text = a[2]
        q_type = a[7]

        max_sim = 0.0
        similar_to = ""

        if q_type in ["text", "long_text"]:
            for oa in other_answers:
                if oa[0] == q_id:
                    sim = get_similarity(ans_text, oa[1])
                    if sim > max_sim:
                        max_sim = sim
                        similar_to = oa[2]

        cursor.execute("SELECT event_type, details FROM cheating_logs WHERE submission_id = ? AND question_id = ?",
                       (submission_id, q_id))
        logs = cursor.fetchall()

        detailed_answers.append({
            "id": a[0],
            "question_text": a[5],
            "question_type": q_type,
            "points_possible": a[6],
            "answer_text": ans_text,
            "time_spent": a[3],
            "has_detections": bool(a[4]),
            "similarity_score": round(max_sim * 100, 1),
            "similar_to": similar_to if max_sim > 0.6 else None,
            "logs": [{"type": l[0], "details": l[1]} for l in logs]
        })

    return {
        "student_name": sub[1],
        "test_title": sub[4],
        "ip": sub[3],
        "date": sub[2],
        "answers": detailed_answers
    }

@router.get("/public/{test_id}")
async def get_public_test(test_id: int, db: Connection = Depends(get_db)):
    cursor = db.cursor()
    cursor.execute("SELECT title, description FROM tests WHERE id = ?", (test_id,))
    test = cursor.fetchone()
    if not test: raise HTTPException(status_code=404, detail="Test not found")

    cursor.execute("SELECT id, text, type, points, is_required FROM questions WHERE test_id = ?", (test_id,))
    questions = cursor.fetchall()

    result_questions = []
    for q in questions:
        cursor.execute("SELECT text FROM options WHERE question_id = ?", (q[0],))
        options = cursor.fetchall()
        result_questions.append({
            "id": q[0],
            "text": q[1],
            "type": q[2],
            "points": q[3],
            "required": bool(q[4]),
            "options": [{"text": o[0]} for o in options]
        })

    return {"title": test[0], "description": test[1], "questions": result_questions}


@router.get("/list/{user_id}")
async def get_user_tests(user_id: int, db: Connection = Depends(get_db)):
    cursor = db.cursor()
    cursor.execute("SELECT id, title, description, tags, status FROM tests WHERE owner_id = ?", (user_id,))
    tests = cursor.fetchall()
    return [
        {"id": t[0], "title": t[1], "description": t[2], "tags": t[3].split(",") if t[3] else [], "status": t[4]}
        for t in tests
    ]

@router.get("/{test_id}")
async def get_test_details(test_id: int, db: Connection = Depends(get_db)):
    cursor = db.cursor()
    cursor.execute("SELECT id, title, description, tags FROM tests WHERE id = ?", (test_id,))
    test = cursor.fetchone()
    if not test: raise HTTPException(status_code=404, detail="Test not found")

    cursor.execute("SELECT id, text, type, points, is_required FROM questions WHERE test_id = ?", (test_id,))
    questions = cursor.fetchall()
    detailed_questions = []
    for q in questions:
        cursor.execute("SELECT text FROM options WHERE question_id = ?", (q[0],))
        options = cursor.fetchall()
        detailed_questions.append({
            "id": str(q[0]),
            "text": q[1], "type": q[2], "points": q[3],
            "required": bool(q[4]),
            "options": [{"text": o[0]} for o in options]
        })
    return {
        "id": test[0], "title": test[1], "description": test[2],
        "tags": test[3].split(",") if test[3] else [], "questions": detailed_questions
    }

@router.post("/create")
async def create_test(test_data: TestCreate, db: Connection = Depends(get_db)):
    try:
        cursor = db.cursor()
        tags_str = ",".join(test_data.tags)
        cursor.execute("INSERT INTO tests (owner_id, title, description, tags) VALUES (?, ?, ?, ?)",
                       (test_data.owner_id, test_data.title, test_data.description, tags_str))
        test_id = cursor.lastrowid
        for q in test_data.questions:
            cursor.execute("INSERT INTO questions (test_id, text, type, points, is_required) VALUES (?, ?, ?, ?, ?)",
                           (test_id, q.text, q.type, q.points, 1 if q.required else 0))
            question_id = cursor.lastrowid
            if q.options:
                cursor.executemany("INSERT INTO options (question_id, text) VALUES (?, ?)",
                                   [(question_id, opt.text) for opt in q.options])
        db.commit()
        return {"message": "Test created successfully", "test_id": test_id}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/{test_id}")
async def update_test(test_id: int, test_data: TestCreate, db: Connection = Depends(get_db)):
    try:
        cursor = db.cursor()
        cursor.execute("UPDATE tests SET title = ?, description = ?, tags = ? WHERE id = ?",
                       (test_data.title, test_data.description, ",".join(test_data.tags), test_id))

        cursor.execute("SELECT id, text FROM questions WHERE test_id = ?", (test_id,))
        existing_rows = cursor.fetchall()
        existing_map = {row[1]: row[0] for row in existing_rows}

        incoming_texts = [q.text for q in test_data.questions]

        for text, q_id in existing_map.items():
            if text not in incoming_texts:
                cursor.execute("DELETE FROM questions WHERE id = ?", (q_id,))

        for q in test_data.questions:
            if q.text in existing_map:
                q_id = existing_map[q.text]
                cursor.execute("UPDATE questions SET type = ?, points = ?, is_required = ? WHERE id = ?",
                               (q.type, q.points, 1 if q.required else 0, q_id))
            else:
                cursor.execute("INSERT INTO questions (test_id, text, type, points, is_required) VALUES (?, ?, ?, ?, ?)",
                               (test_id, q.text, q.type, q.points, 1 if q.required else 0))
                q_id = cursor.lastrowid

            cursor.execute("DELETE FROM options WHERE question_id = ?", (q_id,))
            if q.options:
                cursor.executemany("INSERT INTO options (question_id, text) VALUES (?, ?)",
                                   [(q_id, opt.text) for opt in q.options])

        db.commit()
        return {"message": "Test updated successfully"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/{test_id}")
async def delete_test(test_id: int, db: Connection = Depends(get_db)):
    cursor = db.cursor()
    cursor.execute("DELETE FROM tests WHERE id = ?", (test_id,))
    db.commit()
    return {"message": "Test deleted successfully"}

@router.post("/submit")
async def submit_test(submission: SubmissionCreate, request: Request, db: Connection = Depends(get_db)):
    try:
        cursor = db.cursor()
        cursor.execute("INSERT INTO test_submissions (test_id, student_name, ip_address) VALUES (?, ?, ?)",
                       (submission.test_id, submission.student_name, request.client.host))
        submission_id = cursor.lastrowid
        for ans in submission.answers:
            has_det = 1 if len(ans.logs) > 0 else 0
            cursor.execute(
                "INSERT INTO student_answers (submission_id, question_id, answer_text, time_spent, has_detections) VALUES (?, ?, ?, ?, ?)",
                (submission_id, ans.question_id, ans.answer_text, ans.time_spent, has_det))
            for log in ans.logs:
                cursor.execute(
                    "INSERT INTO cheating_logs (submission_id, question_id, event_type, details) VALUES (?, ?, ?, ?)",
                    (submission_id, ans.question_id, log.event_type, log.details))
        db.commit()
        return {"message": "Submission successful", "submission_id": submission_id}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/submission/{submission_id}/grade")
async def apply_grade(submission_id: int, total_score: int, db: Connection = Depends(get_db)):
    cursor = db.cursor()
    cursor.execute("UPDATE test_submissions SET total_score = ? WHERE id = ?", (total_score, submission_id))
    db.commit()
    return {"message": "Grade applied successfully"}