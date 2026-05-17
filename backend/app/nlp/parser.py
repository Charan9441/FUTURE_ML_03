import os
import pdfplumber
import logging

logger = logging.getLogger(__name__)

class DocumentParser:
    """
    Utility class to extract text from different file formats (PDF, TXT)
    using local parsing libraries to avoid any external API dependencies.
    """
    
    @staticmethod
    def extract_text(file_path: str) -> str:
        if not os.path.exists(file_path):
            logger.error(f"File not found: {file_path}")
            return ""
            
        ext = file_path.split('.')[-1].lower()
        
        if ext == 'pdf':
            return DocumentParser._parse_pdf(file_path)
        elif ext == 'txt':
            return DocumentParser._parse_txt(file_path)
        else:
            logger.warning(f"Unsupported file format: {ext}")
            return ""

    @staticmethod
    def _parse_pdf(file_path: str) -> str:
        text = ""
        try:
            with pdfplumber.open(file_path) as pdf:
                for page in pdf.pages:
                    page_text = page.extract_text()
                    if page_text:
                        text += page_text + "\n"
        except Exception as e:
            logger.error(f"Failed to parse PDF {file_path}: {str(e)}")
        
        return text

    @staticmethod
    def _parse_txt(file_path: str) -> str:
        try:
            with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
                return f.read()
        except Exception as e:
            logger.error(f"Failed to read TXT {file_path}: {str(e)}")
            return ""
