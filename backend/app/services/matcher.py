from sklearn.metrics.pairwise import cosine_similarity
from app.services.ai_model import model
from app.services.parser import (
    extract_skills,
    extract_experience_section,
    extract_education_section
)


def match_resume(resume_text, job_desc):
    embeddings = model.encode([resume_text, job_desc])

    score = cosine_similarity(
        [embeddings[0]],
        [embeddings[1]]
    )[0][0]

    return round(float(score), 2)


def rank_resumes(resume_texts, job_desc):
    results = []

    for idx, text in enumerate(resume_texts):
        score = match_resume(text, job_desc)

        results.append({
            "candidate_id": idx + 1,
            "score": score
        })

    return sorted(
        results,
        key=lambda x: x["score"],
        reverse=True
    )


def score_sections(resume_text, job_desc):
    resume_skills = " ".join(extract_skills(resume_text))
    job_skills = " ".join(extract_skills(job_desc))

    skills_score = match_resume(resume_skills, job_skills)

    experience_text = extract_experience_section(resume_text)
    experience_score = match_resume(
        experience_text,
        "Relevant professional software development experience"
    )

    education_text = extract_education_section(resume_text)
    education_score = match_resume(
        education_text,
        "Bachelor degree in Computer Science or related field"
    )

    overall_score = round(
        (skills_score * 0.5) +
        (experience_score * 0.3) +
        (education_score * 0.2),
        2
    )

    return {
        "overall_score": overall_score,
        "skills_score": skills_score,
        "experience_score": experience_score,
        "education_score": education_score
    }


def generate_suggestions(
    missing_skills,
    experience_score,
    education_score
):
    suggestions = []

    if missing_skills:
        suggestions.append(
            f"Consider adding experience/projects involving: {', '.join(missing_skills)}"
        )

    if experience_score < 0.5:
        suggestions.append(
            "Expand professional/project experience with more relevant technical details"
        )

    if education_score < 0.5:
        suggestions.append(
            "Clarify educational background and relevant coursework/certifications"
        )

    if not suggestions:
        suggestions.append(
            "Resume aligns well with the job description"
        )

    return suggestions