import zipfile
import sys

zip_path = r'C:\Users\Dell\Downloads\llamacoder.zip'
dest_path = r'c:\Users\Dell\.gemini\antigravity\playground\magnetic-oort'

try:
    with zipfile.ZipFile(zip_path, 'r') as zip_ref:
        zip_ref.extractall(dest_path)
    print("Extraction successful.")
except Exception as e:
    print(f"Error extracting: {e}")
