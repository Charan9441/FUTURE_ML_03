import logging
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

logger = logging.getLogger(__name__)

class SimilarityScorer:
    """
    Calculates TF-IDF cosine similarity between Job Descriptions and Resumes.
    """
    def __init__(self):
        self.vectorizer = TfidfVectorizer(stop_words='english')

    def calculate_similarity(self, jd_text: str, resume_text: str) -> float:
        if not jd_text or not resume_text:
            return 0.0
            
        try:
            # Fit and transform the texts
            tfidf_matrix = self.vectorizer.fit_transform([jd_text, resume_text])
            
            # Calculate cosine similarity between the two documents
            # tfidf_matrix[0] is JD, tfidf_matrix[1] is Resume
            similarity = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0]
            
            # Return as percentage (0 to 100)
            return round(similarity * 100, 2)
        except Exception as e:
            logger.error(f"Error calculating similarity: {e}")
            return 0.0

    @staticmethod
    def identify_missing_skills(jd_skills: list, resume_skills: list) -> list:
        """
        Returns a list of skills present in JD but missing in the resume.
        """
        jd_set = set([s.lower() for s in jd_skills])
        resume_set = set([s.lower() for s in resume_skills])
        
        missing = list(jd_set - resume_set)
        return missing
