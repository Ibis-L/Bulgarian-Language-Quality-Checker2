import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.utils import secure_filename
import traceback

from analyzer import analyze_bulgarian_text, process_audio_pipeline

app = Flask(__name__)
CORS(app)

UPLOAD_FOLDER = 'uploads'
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

@app.route('/api/analyze', methods=['POST'])
def analyze_text():
    try:
        data = request.json
        text = data.get('text', '')
        if not text:
            return jsonify({"error": "No text provided"}), 400
            
        report = analyze_bulgarian_text(text)
        return jsonify(report)
    except Exception as e:
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

@app.route('/api/analyze-file', methods=['POST'])
def analyze_file():
    try:
        if 'file' not in request.files:
            return jsonify({"error": "No file uploaded"}), 400
            
        file = request.files['file']
        if file.filename == '':
            return jsonify({"error": "No file selected"}), 400
            
        filename = secure_filename(file.filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        file_ext = os.path.splitext(filename)[1].lower()
        audio_extensions = ['.wav', '.mp3', '.ogg', '.flac', '.m4a']
        
        if file_ext in audio_extensions:
            report = process_audio_pipeline(filepath)
        elif file_ext == '.pdf':
            try:
                import PyPDF2
                text_content = ""
                with open(filepath, "rb") as f:
                    reader = PyPDF2.PdfReader(f)
                    for page in reader.pages:
                        text_content += page.extract_text() + "\n"
                report = analyze_bulgarian_text(text_content)
            except Exception as e:
                report = {"error": f"Failed to read PDF file: {str(e)}"}
        else:
            try:
                with open(filepath, "r", encoding="utf-8") as f:
                    text_content = f.read()
                report = analyze_bulgarian_text(text_content)
            except Exception as e:
                report = {"error": f"Failed to read text file: {str(e)}"}
                
        
        try:
            os.remove(filepath)
        except:
            pass
            
        return jsonify(report)
    except Exception as e:
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    print("Starting server on port 5000...")
    app.run(debug=True, port=5000)
