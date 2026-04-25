import fitz  # PyMuPDF

def extract_text(file_bytes):
    text = ""

    try:
        with fitz.open(stream=file_bytes, filetype="pdf") as doc:
            for page in doc:
                text += page.get_text()
    except Exception as e:
        return f"Error reading PDF: {str(e)}"

    return text
SKILLS_DB = [
    "python", "java", "c++", "machine learning", "deep learning",
    "nlp", "react", "node.js", "mongodb", "sql", "fastapi",
    "django", "flask", "data analysis", "pandas", "numpy"
]

def extract_skills(text):
    text = text.lower()
    found_skills = []

    for skill in SKILLS_DB:
        if skill in text:
            found_skills.append(skill)

    return list(set(found_skills))
def extract_experience_section(text):
    lines = text.lower().split("\n")

    for i, line in enumerate(lines):
        if "experience" in line:
            return " ".join(lines[i:i+15])

    return ""


def extract_education_section(text):
    lines = text.lower().split("\n")

    for i, line in enumerate(lines):
        if "education" in line:
            return " ".join(lines[i:i+10])

    return ""
def is_valid_resume(text):
    resume_keywords = [
        "education",
        "experience",
        "skills",
        "projects",
        "certifications",
        "internship",
        "contact"
    ]

    matches = sum(
        1 for keyword in resume_keywords
        if keyword.lower() in text.lower()
    )

    return matches >= 2