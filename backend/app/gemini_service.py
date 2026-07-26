import os
import json
import logging
import google.generativeai as genai
from .config import settings

logger = logging.getLogger("uvicorn.error")

def get_gemini_model():
    key = settings.GEMINI_API_KEY or os.environ.get("GEMINI_API_KEY")
    if not key or key.strip() == "" or "API_KEY" in key:
        logger.warning("GEMINI_API_KEY is not configured. Running in MOCK Mode.")
        return None
    try:
        genai.configure(api_key=key)
        return genai.GenerativeModel("gemini-1.5-flash")
    except Exception as e:
        logger.error(f"Failed to initialize Gemini Client: {str(e)}")
        return None


def run_gemini_prompt(prompt: str, json_mode: bool = False) -> str:
    model = get_gemini_model()
    if not model:
        raise ValueError("Gemini Model not initialized. Please verify your GEMINI_API_KEY.")
    
    config = {}
    if json_mode:
        config["response_mime_type"] = "application/json"
        
    response = model.generate_content(prompt, generation_config=config)
    return response.text


# --- MOCK FALLBACKS ---

def get_mock_resume_analysis(resume_text: str) -> dict:
    # A high-quality mock analysis that feels realistic based on the text
    is_developer = "software" in resume_text.lower() or "developer" in resume_text.lower() or "code" in resume_text.lower()
    
    tech_skills = ["React", "TypeScript", "Node.js", "Python", "SQL", "Git"] if is_developer else ["Project Management", "Agile", "Excel", "Data Analysis"]
    soft_skills = ["Communication", "Problem Solving", "Collaboration", "Time Management"]
    
    return {
        "score": 78,
        "grammar": [
            "Change passive voice to active voice in experience bullet points (e.g., 'Responsible for writing...' to 'Developed and maintained...').",
            "Ensure consistent past tense for previous jobs."
        ],
        "formatting": [
            "Use a standard, single-column layout for better ATS readability.",
            "Verify that page margins are at least 0.75 inches on all sides."
        ],
        "ats_compatibility": [
            "Convert headers into standard text rather than putting them inside tables or headers/footers.",
            "Make sure your resume is saved as a PDF containing searchable text rather than scanned images."
        ],
        "weak_bullet_points": [
            {
                "original": "Helped team build new features for the web app.",
                "suggestion": "Collaborated with a team of 4 engineers to design, build, and deploy 5 key features of the SaaS web application, reducing user drop-off by 12%.",
                "reason": "The original point lacks metrics and strong action verbs."
            },
            {
                "original": "Responsible for managing database.",
                "suggestion": "Optimized PostgreSQL database schemas and query execution plans, resulting in a 30% reduction in API response latency.",
                "reason": "Needs to demonstrate impact and specific database technologies used."
            }
        ],
        "missing_skills": ["Docker", "AWS", "CI/CD Pipelines", "Jest/Unit Testing"] if is_developer else ["Asana", "Jira", "Risk Management"],
        "missing_keywords": ["Scalability", "Agile Methodologies", "REST APIs", "Unit Testing"] if is_developer else ["KPIs", "Stakeholder Communication", "Resource Allocation"],
        "technical_skills": tech_skills,
        "soft_skills": soft_skills,
        "improved_summary": "Highly motivated Software Engineer with experience designing and developing responsive full-stack applications. Proven track record of optimizing database queries, building reusable React components, and contributing to agile teams to deliver premium SaaS platforms.",
        "improved_projects": [
            {
                "original_project": "E-Commerce App Project",
                "improved_description": "Designed and implemented a full-stack e-commerce solution using React, Node.js, and Express. Created secure JWT authentication protocols, integrated Stripe payment gateway, and established a responsive dashboard layout with Tailwind CSS. Leveraged Redux Toolkit for complex cart state management."
            }
        ]
    }


def get_mock_ats_report(resume_text: str, job_description: str) -> dict:
    return {
        "overall_score": 75,
        "formatting_score": 90,
        "keyword_score": 65,
        "readability_score": 80,
        "skills_score": 70,
        "experience_score": 75,
        "missing_keywords": ["Kubernetes", "Microservices", "System Design", "Distributed Systems"],
        "missing_skills": ["Go", "NoSQL", "Redis"],
        "matched_skills": ["React", "TypeScript", "Python", "SQL", "REST APIs"],
        "recommended_improvements": [
            "Integrate missing keywords such as 'Microservices' and 'System Design' into your project description bullets.",
            "Add a dedicated Skills matrix at the top of your resume matching the target job description keywords.",
            "Quantify your accomplishments in your latest role (e.g. mention the scale of systems handled)."
        ]
    }


def get_mock_questions(resume_text: str, job_description: str, difficulty: str, question_type: str) -> list:
    if question_type == "HR":
        return [
            "Tell me about yourself and what interests you about this role.",
            "Why do you want to work at our company?",
            "What are your greatest strengths and weaknesses?",
            "Describe a time you had to deal with a difficult teammate. How did you resolve it?",
            "Where do you see yourself in five years?"
        ]
    elif question_type == "Behavioural":
        return [
            "Tell me about a time you faced a tight deadline. How did you manage your time to meet it?",
            "Describe a situation where you made a mistake at work. What did you learn from it?",
            "Give me an example of a time when you had to convince others of your design decisions.",
            "Tell me about a project you are particularly proud of. What was your role and impact?",
            "How do you prioritize multiple tasks and handle pressure in an agile environment?"
        ]
    elif question_type == "Coding":
        return [
            "Write a function to check if a given string is a valid palindrome, ignoring spaces and punctuation.",
            "Given an array of integers, find the contiguous subarray with the maximum sum (Kadane's Algorithm).",
            "Implement a function to find the lowest common ancestor of two nodes in a Binary Search Tree.",
            "Explain the difference between synchronous and asynchronous code execution in Node.js/Python, and write a quick promise/async function.",
            "Explain how hash maps work under the hood and how they handle collisions."
        ]
    elif question_type == "System Design":
        return [
            "How would you design a URL shortener service like Bit.ly?",
            "Design a real-time notification service that can scale to millions of users.",
            "Explain how you would architect a rate limiting middleware for a public REST API.",
            "How would you design the database layer and caching strategy for a high-traffic news website?",
            "How do you design a distributed image-sharing platform like Instagram?"
        ]
    else:  # Technical
        return [
            "What is the difference between Virtual DOM and Shadow DOM in frontend development?",
            "Explain the concept of Middlewares in FastAPI and how you would implement one.",
            "What are database indexes, and how do they speed up query lookups? What are their trade-offs?",
            "Explain the difference between SQL and NoSQL databases. When would you use which?",
            "What is CORS and how does a browser handle preflight requests?"
        ]


def get_mock_evaluation(question: str, user_answer: str) -> dict:
    word_count = len(user_answer.split())
    if word_count < 10:
        return {
            "communication_score": 40,
            "technical_score": 30,
            "confidence_score": 50,
            "grammar_feedback": "Your response is extremely short. Try to structure your answers using the STAR method (Situation, Task, Action, Result) for behavioral questions, or expand on technical explanations.",
            "suggested_better_answer": "To answer this effectively, you should state the core definition, explain the underlying mechanism, and give a practical example from your previous work."
        }
    
    return {
        "communication_score": 85,
        "technical_score": 80,
        "confidence_score": 90,
        "grammar_feedback": "Excellent grammar and professional tone. Minor note: ensure you avoid using fillers like 'like' or 'basically' frequently.",
        "suggested_better_answer": f"A comprehensive answer to '{question}' would expand on your point by saying: 'In my experience, resolving this requires a structured approach. I first identify the bottlenecks, then communicate expectations clearly with the team, and implement standard solutions. For example...'"
    }


def get_mock_cover_letter(resume_text: str, company: str, role: str, tone: str) -> str:
    return f"""# Cover Letter for {role} at {company}

[Your Contact Info]
[Date]

Hiring Team,
{company}

Dear Hiring Manager,

I am writing to express my strong interest in the **{role}** position at **{company}**. Having reviewed your job posting and company mission, I am confident that my technical skills and professional background align perfectly with the needs of your engineering team.

In my previous roles, I have developed a strong foundation in full-stack software development, working with modern web technologies including React, TypeScript, Node.js, and databases. I pride myself on writing clean, maintainable code and building responsive user interfaces that deliver exceptional user experiences. 

I am particularly excited about the work {company} is doing in this industry, and I would love the opportunity to contribute to your goals. In a **{tone.lower()}** environment, I bring both my analytical problem-solving skills and a highly collaborative team spirit.

Thank you for your time and consideration. I look forward to the possibility of discussing how my experience and passion can add value to your team.

Sincerely,

[Your Name]
"""


def get_mock_email(email_type: str, company: str, role: str, details: str) -> str:
    details_str = f"Regarding: {details}" if details else ""
    if email_type == "Application":
        return f"""Subject: Application for {role} - [Your Name]

Dear Hiring Manager,

Please find attached my resume for the {role} position at {company}. 

With my experience in building scalable web applications and my background in software engineering, I believe I would be a great addition to your team. I have been following {company}'s growth and would love to contribute to your upcoming projects.

Thank you for your time and consideration.

Best regards,
[Your Name]
[LinkedIn/Portfolio Links]
"""
    elif email_type == "Follow-up":
        return f"""Subject: Follow-up on application for {role} - [Your Name]

Dear Hiring Manager,

I hope you are having a great week. 

I am writing to follow up on my application for the {role} position. I remain highly interested in the opportunity to join {company} and would love to know if there are any updates regarding the next steps in the hiring process.

Thank you again for your time.

Sincerely,
[Your Name]
"""
    elif email_type == "Thank You":
        return f"""Subject: Thank you for the interview - [Your Name]

Dear [Interviewer Name],

Thank you very much for taking the time to speak with me today about the {role} role at {company}. I really enjoyed learning more about the team's goals and projects.

Our conversation about the upcoming product launch further confirmed my enthusiasm for this role. I am confident that my skills in React, TypeScript, and FastAPI can help the team achieve these objectives.

Please let me know if you need any additional information. I look forward to hearing from you.

Best regards,
[Your Name]
"""
    elif email_type == "Confirmation":
        return f"""Subject: Confirmation: Interview for {role} - [Your Name]

Dear [Hiring Coordinator Name],

Thank you for the invitation to interview for the {role} position. I am writing to confirm my availability for the interview on [Date] at [Time].

I look forward to speaking with the team and discussing how I can contribute to {company}.

Best regards,
[Your Name]
"""
    elif email_type == "Offer Acceptance":
        return f"""Subject: Job Offer Acceptance: {role} - [Your Name]

Dear [Hiring Manager Name],

I am thrilled to formally accept the job offer for the {role} position at {company}. 

Thank you for this wonderful opportunity. I am excited to join the team and begin contributing to the company's success. As discussed, my start date will be [Date]. I will complete the necessary onboarding paperwork shortly.

Best regards,
[Your Name]
"""
    else:  # Rejection
        return f"""Subject: Regarding Job Offer: {role} - [Your Name]

Dear [Hiring Manager Name],

Thank you very much for offering me the position of {role} at {company}. I truly appreciate the opportunity and the team's confidence in my abilities.

After careful consideration of my current career path, I have decided to accept another offer that aligns more closely with my long-term goals. This was a difficult decision, as I am very impressed by {company}.

I hope we can stay in touch, and I wish you and the team all the best.

Sincerely,
[Your Name]
"""


def get_mock_career_insights(resume_text: str) -> dict:
    return {
        "missing_skills": ["System Design", "AWS Cloud Services", "Docker & Kubernetes", "CI/CD Orchestration (GitHub Actions)"],
        "certifications": [
            "AWS Certified Developer - Associate",
            "Certified Kubernetes Application Developer (CKAD)",
            "Meta Front-End Developer Professional Certificate"
        ],
        "learning_resources": [
            {"name": "System Design Primer (GitHub)", "type": "Open Source Guide", "link": "https://github.com/donnemartin/system-design-primer"},
            {"name": "Full Stack Open (University of Helsinki)", "type": "Full Course", "link": "https://fullstackopen.com/"},
            {"name": "FastAPI Tutorial (Official Docs)", "type": "Documentation", "link": "https://fastapi.tiangolo.com/"}
        ],
        "roadmap": [
            {
                "phase": "Phase 1: Advanced Frontend & State Management",
                "skills_to_learn": ["React Query / TanStack Query", "Next.js Framework", "Zustand State Store"],
                "milestone": "Build an optimized enterprise-grade Dashboard with data queries caching."
            },
            {
                "phase": "Phase 2: Cloud & DevOps Foundations",
                "skills_to_learn": ["Docker Containerization", "CI/CD deployment automation", "AWS S3 and EC2 instances hosting"],
                "milestone": "Containerize a full-stack project and automate checks on code commit."
            },
            {
                "phase": "Phase 3: System Design & Scaling",
                "skills_to_learn": ["Microservices patterns", "Redis Caching Layers", "Message Queues (RabbitMQ/Kafka)"],
                "milestone": "Architect a distributed message processing system handling concurrent notifications."
            }
        ],
        "salary_insights": {
            "entry": "$75,000 - $95,000",
            "mid": "$105,000 - $135,000",
            "senior": "$150,000 - $190,000"
        },
        "trending_technologies": ["Next.js", "LangChain & LLM Agents", "FastAPI", "Tailwind CSS v4", "Docker", "Supabase Backend"]
    }


# --- SERVICE IMPLEMENTATIONS ---

def analyze_resume_text(resume_text: str) -> dict:
    prompt = f"""
    You are a professional recruiting coordinator. Analyze the following resume text and provide a detailed review in JSON format.
    
    The JSON structure MUST contain the following keys exactly:
    - "score": (integer between 0 and 100 representing the resume strength)
    - "grammar": (array of strings representing grammatical and stylistic critiques)
    - "formatting": (array of strings highlighting layout and visual formatting issues)
    - "ats_compatibility": (array of strings pointing out ATS parsing issues)
    - "weak_bullet_points": (array of objects containing: "original", "suggestion", and "reason" for rewrite)
    - "missing_skills": (array of strings of highly relevant missing skills for the user's role)
    - "missing_keywords": (array of strings of critical industry keywords missing)
    - "technical_skills": (array of technical skills found in the text)
    - "soft_skills": (array of soft skills found in the text)
    - "improved_summary": (a rewritten professional summary matching their background)
    - "improved_projects": (array of objects containing: "original_project", and "improved_description")

    Resume text to analyze:
    {resume_text}
    """
    try:
        response_text = run_gemini_prompt(prompt, json_mode=True)
        return json.loads(response_text)
    except Exception as e:
        logger.error(f"Gemini API call failed, falling back to mock: {str(e)}")
        return get_mock_resume_analysis(resume_text)


def calculate_ats_report(resume_text: str, job_description: str) -> dict:
    prompt = f"""
    You are an Applicant Tracking System (ATS) parsing engine. Compare the user's resume against the target job description.
    Provide a detailed breakdown in JSON format.
    
    The JSON structure MUST contain the following keys exactly:
    - "overall_score": (integer 0-100)
    - "formatting_score": (integer 0-100)
    - "keyword_score": (integer 0-100)
    - "readability_score": (integer 0-100)
    - "skills_score": (integer 0-100)
    - "experience_score": (integer 0-100)
    - "missing_keywords": (array of strings of job description keywords missing in the resume)
    - "missing_skills": (array of strings of skills mentioned in the job description but not in the resume)
    - "matched_skills": (array of strings of matching skills)
    - "recommended_improvements": (array of strings of recommendations to rank higher)

    Resume Text:
    {resume_text}

    Job Description:
    {job_description}
    """
    try:
        response_text = run_gemini_prompt(prompt, json_mode=True)
        return json.loads(response_text)
    except Exception as e:
        logger.error(f"Gemini API call failed, falling back to mock: {str(e)}")
        return get_mock_ats_report(resume_text, job_description)


def generate_interview_questions(resume_text: str, job_description: str, difficulty: str, question_type: str) -> list:
    jd_prompt = f"and targeting the job description:\n{job_description}" if job_description else ""
    prompt = f"""
    You are an expert interviewer. Generate a list of exactly 5 interview questions of type '{question_type}' and difficulty level '{difficulty}'.
    The questions must be tailored to the candidate's resume:
    {resume_text}
    {jd_prompt}

    Format the output as a JSON array of strings:
    ["Question 1", "Question 2", "Question 3", "Question 4", "Question 5"]
    """
    try:
        response_text = run_gemini_prompt(prompt, json_mode=True)
        return json.loads(response_text)
    except Exception as e:
        logger.error(f"Gemini API call failed, falling back to mock: {str(e)}")
        return get_mock_questions(resume_text, job_description, difficulty, question_type)


def evaluate_interview_answer(question: str, user_answer: str, resume_text: str) -> dict:
    prompt = f"""
    You are an interviewer. Evaluate the candidate's answer to the question.
    Candidate's Resume Context:
    {resume_text}

    Question asked:
    {question}

    Candidate's Answer:
    {user_answer}

    Provide feedback in JSON format with the following keys exactly:
    - "communication_score": (integer 0-100 scoring response flow and clarity)
    - "technical_score": (integer 0-100 scoring accuracy and details)
    - "confidence_score": (integer 0-100 scoring tone)
    - "grammar_feedback": (string containing spelling and sentence corrections)
    - "suggested_better_answer": (string writing a high-quality response to this question using STAR methodology)
    """
    try:
        response_text = run_gemini_prompt(prompt, json_mode=True)
        return json.loads(response_text)
    except Exception as e:
        logger.error(f"Gemini API call failed, falling back to mock: {str(e)}")
        return get_mock_evaluation(question, user_answer)


def generate_cover_letter(resume_text: str, company: str, role: str, job_description: str, tone: str) -> str:
    jd_prompt = f"matching the job description:\n{job_description}" if job_description else ""
    prompt = f"""
    You are a professional career writer. Write a customized, polished cover letter for a candidate applying to:
    Company Name: {company}
    Job Role: {role}
    Tone: {tone}
    
    Candidate's Resume:
    {resume_text}
    {jd_prompt}

    Output the cover letter directly in Markdown formatting.
    """
    try:
        return run_gemini_prompt(prompt, json_mode=False)
    except Exception as e:
        logger.error(f"Gemini API call failed, falling back to mock: {str(e)}")
        return get_mock_cover_letter(resume_text, company, role, tone)


def generate_email(email_type: str, company: str, role: str, details: str) -> str:
    prompt = f"""
    Write a professional email template.
    Email Type: {email_type} (e.g. Job Application, Follow-up, Thank You, Interview Confirmation, Offer Acceptance, Offer Rejection)
    Company: {company}
    Role: {role}
    Additional Details: {details}

    Return the email subject and body in plain text format.
    """
    try:
        return run_gemini_prompt(prompt, json_mode=False)
    except Exception as e:
        logger.error(f"Gemini API call failed, falling back to mock: {str(e)}")
        return get_mock_email(email_type, company, role, details)


def recommend_career_insights(resume_text: str) -> dict:
    prompt = f"""
    You are a senior career advisor. Analyze this resume text and provide career insights in JSON format:
    {resume_text}

    The JSON structure MUST contain the following keys exactly:
    - "missing_skills": (array of strings of high-demand skills the candidate lacks)
    - "certifications": (array of top industry certifications that would boost their profile)
    - "learning_resources": (array of objects containing: "name", "type", and "link")
    - "roadmap": (array of roadmap steps containing: "phase", "skills_to_learn", and "milestone")
    - "salary_insights": (object with keys: "entry", "mid", and "senior" describing average annual salary ranges)
    - "trending_technologies": (array of fast-growing tools/technologies in their domain)
    """
    try:
        response_text = run_gemini_prompt(prompt, json_mode=True)
        return json.loads(response_text)
    except Exception as e:
        logger.error(f"Gemini API call failed, falling back to mock: {str(e)}")
        return get_mock_career_insights(resume_text)


def get_mock_tailored_resume(job_description: str, target_role: str) -> dict:
    return {
        "full_name": "Alex Morgan",
        "email": "alex.morgan@email.com",
        "phone": "+1 (555) 019-2834",
        "linkedin": "linkedin.com/in/alex-morgan",
        "github": "github.com/alex-morgan",
        "summary": f"Target-driven {target_role} with 3+ years of experience building resilient cloud applications, RESTful microservices, and modern frontend platforms. Optimized for high ATS match performance against technical requirements.",
        "skills": [
            "React 19 / TypeScript", "Python / FastAPI", "SQLAlchemy / PostgreSQL",
            "Tailwind CSS", "Docker & CI/CD", "REST API Architecture", "Jest & Cypress"
        ],
        "experience": [
            {
                "title": f"Senior Software Engineer ({target_role})",
                "company": "Nexus Tech Solutions",
                "period": "2023 - Present",
                "bullets": [
                    "Architected high-throughput microservices using FastAPI and React, boosting system response speed by 35%.",
                    "Integrated automated test pipelines with GitHub Actions, reducing deployment error rates by 40%.",
                    "Collaborated with cross-functional product teams to deliver ATS-compliant enterprise solutions for over 50,000 active users."
                ]
            },
            {
                "title": "Software Developer",
                "company": "Apex Digital Labs",
                "period": "2021 - 2023",
                "bullets": [
                    "Developed responsive web applications with React, TypeScript, and Tailwind CSS.",
                    "Optimized SQL query execution plans in PostgreSQL databases, decreasing query latency by 50ms."
                ]
            }
        ],
        "projects": [
            {
                "title": "AI Resume & Career Copilot",
                "technologies": "React 19, FastAPI, Gemini API, SQLite, Docker",
                "description": "Full-stack SaaS application providing automated ATS scoring, interactive mock interviews, and tailored CV generation."
            }
        ],
        "education": [
            {
                "degree": "B.S. in Computer Science",
                "institution": "University of Technology",
                "year": "2021"
            }
        ]
    }


def generate_tailored_resume(resume_text: str, job_description: str, target_role: str) -> dict:
    prompt = f"""
    You are a professional resume architect. Rewrite and tailor the following resume text to maximize the ATS score and alignment with the target job description.

    Resume Text:
    {resume_text}

    Target Job Description:
    {job_description}

    Target Role:
    {target_role}

    Return a valid JSON object containing:
    - "full_name": (string)
    - "email": (string)
    - "phone": (string)
    - "linkedin": (string)
    - "github": (string)
    - "summary": (concise 3-sentence professional summary incorporating target keywords)
    - "skills": (array of 8-12 relevant technical skills matching the job description)
    - "experience": (array of objects: "title", "company", "period", "bullets" - array of 2-4 strong action-verb bullet points with metrics)
    - "projects": (array of objects: "title", "technologies", "description")
    - "education": (array of objects: "degree", "institution", "year")
    """
    try:
        response_text = run_gemini_prompt(prompt, json_mode=True)
        return json.loads(response_text)
    except Exception as e:
        logger.error(f"Gemini API call failed for tailored resume, falling back to mock: {str(e)}")
        return get_mock_tailored_resume(job_description, target_role)

