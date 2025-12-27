from sentence_transformers import SentenceTransformer, util

# Load model once (IMPORTANT for performance)
model = SentenceTransformer("all-MiniLM-L6-v2")

def ai_match_resume(resume_text: str, job_desc: str):
    # Convert text to embeddings
    resume_embedding = model.encode(resume_text, convert_to_tensor=True)
    job_embedding = model.encode(job_desc, convert_to_tensor=True)

    # Cosine similarity
    similarity_score = util.cos_sim(resume_embedding, job_embedding)

    # Convert to percentage
    ats_score = round(float(similarity_score[0][0]) * 100, 2)

    return ats_score
