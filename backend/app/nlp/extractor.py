import spacy
from spacy.matcher import PhraseMatcher
import logging

logger = logging.getLogger(__name__)

# Ensure model is downloaded
try:
    nlp = spacy.load("en_core_web_sm")
except OSError:
    logger.info("Downloading spaCy model en_core_web_sm...")
    from spacy.cli import download
    download("en_core_web_sm")
    nlp = spacy.load("en_core_web_sm")

class SkillExtractor:
    """
    Extracts technical skills from text using spaCy PhraseMatcher.
    """
    def __init__(self):
        self.matcher = PhraseMatcher(nlp.vocab, attr="LOWER")
        
        # Hardcoded list of common tech skills for offline matching.
        # In a real scenario, this could be loaded from a CSV/DB.
        self.tech_skills = [
            "python", "java", "c++", "c#", "javascript", "typescript", "react", "angular", "vue",
            "node.js", "django", "flask", "fastapi", "spring boot", "sql", "mysql", "postgresql",
            "mongodb", "redis", "aws", "azure", "gcp", "docker", "kubernetes", "git", "linux",
            "machine learning", "deep learning", "nlp", "computer vision", "tensorflow", "pytorch",
            "scikit-learn", "pandas", "numpy", "matplotlib", "seaborn", "html", "css", "tailwind",
            "graphql", "rest api", "ci/cd", "jenkins", "github actions", "agile", "scrum"
        ]
        
        patterns = [nlp.make_doc(text) for text in self.tech_skills]
        self.matcher.add("TECH_SKILLS", patterns)

    def extract_skills(self, text: str) -> list:
        if not text:
            return []
            
        doc = nlp(text.lower())
        matches = self.matcher(doc)
        
        extracted = set()
        for match_id, start, end in matches:
            span = doc[start:end]
            extracted.add(span.text)
            
        return list(extracted)
