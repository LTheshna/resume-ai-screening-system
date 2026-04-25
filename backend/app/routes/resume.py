from typing import Annotated
from fastapi import Form
from fastapi import APIRouter, UploadFile, File
from app.services.parser import extract_text, is_valid_resume
from app.services.parser import extract_text, extract_skills
from app.services.matcher import (
    match_resume,
    rank_resumes,
    score_sections,
    generate_suggestions
)

router = APIRouter(prefix="/resume", tags=["Resume"])


@router.post("/analyze")
async def analyze_resume(
    file: UploadFile = File(...),
    job_desc: str = Form(...)
):
    content = await file.read()
    text = extract_text(content)
    if not is_valid_resume(text):
          return {
        "error": "Uploaded file does not appear to be a valid resume."
    }
    resume_skills = extract_skills(text)
    job_skills = extract_skills(job_desc)

    missing_skills = list(set(job_skills) - set(resume_skills))

    section_scores = score_sections(text, job_desc)

    suggestions = generate_suggestions(
        missing_skills,
        section_scores["experience_score"],
        section_scores["education_score"]
    )

    return {
        **section_scores,
        "resume_skills": resume_skills,
        "job_skills": job_skills,
        "missing_skills": missing_skills,
        "suggestions": suggestions
    }


from fastapi import Form


from fastapi import UploadFile, File, Form

@router.post("/rank")
async def rank_candidates(
    files: list[UploadFile] = File(...),
    job_desc: str = Form(...)
):
    candidates = []
    skipped_files = []

    for file in files:
        content = await file.read()
        text = extract_text(content)

        if not is_valid_resume(text):
            skipped_files.append(file.filename)
            continue

        score = match_resume(text, job_desc)

        resume_skills = extract_skills(text)
        job_skills = extract_skills(job_desc)

        missing_skills = list(
            set(job_skills) - set(resume_skills)
        )

        candidates.append({
            "filename": file.filename,
            "score": score,
            "matched_skills": resume_skills,
            "missing_skills": missing_skills
        })

    rankings = sorted(
        candidates,
        key=lambda x: x["score"],
        reverse=True
    )

    return {
        "rankings": rankings,
        "skipped_files": skipped_files
    }