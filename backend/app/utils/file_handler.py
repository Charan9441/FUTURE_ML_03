import os
import shutil
from pathlib import Path
from app.core.config import settings

def get_files_in_dir(directory_path: str, extensions: list = None) -> list:
    """Returns a list of absolute file paths in a directory matching the extensions."""
    path = Path(directory_path)
    if not path.exists() or not path.is_dir():
        return []
    
    files = []
    for f in path.iterdir():
        if f.is_file():
            if extensions is None or f.suffix.lower() in extensions:
                files.append(str(f.absolute()))
    return files

def move_to_processed(file_path: str):
    """Moves a processed file to the datasets/processed directory."""
    source = Path(file_path)
    if source.exists():
        dest_dir = Path(settings.PROCESSED_PATH)
        dest_dir.mkdir(parents=True, exist_ok=True)
        dest_path = dest_dir / source.name
        
        # Handle file name collisions
        counter = 1
        while dest_path.exists():
            dest_path = dest_dir / f"{source.stem}_{counter}{source.suffix}"
            counter += 1
            
        shutil.move(str(source), str(dest_path))
        return str(dest_path)
    return None
