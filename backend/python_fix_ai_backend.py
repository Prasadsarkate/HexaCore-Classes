import sys
import re

filepath = r"d:\HexaCore Classes V2\HexaCore Classes\java-backend\src\main\java\com\hexacore\backend\service\AiContentGenerator.java"

new_logic = """        int qCount = 5; // default
        if (instructions != null && instructions.contains("Generate EXACTLY")) {
            java.util.regex.Matcher m = java.util.regex.Pattern.compile("Generate EXACTLY (\\\\d+) independent questions").matcher(instructions);
            if (m.find()) {
                qCount = Integer.parseInt(m.group(1));
            }
        }

        String prompt = "Generate a professional mock test for a platform called " + effectivePlatform + ". "
                + topicPrompt
                + "Category: " + category + ". " +
                "The test should have " + qCount + " multiple-choice questions. " +
                "Return a JSON object with the following structure: " +
                "\"title\": (string), \"description\": (string), \"category\": (string), \"total_questions\": " + qCount + ", \"duration\": " + (qCount * 3) + ", \"passing_score\": 40, "
                +
                "\"questions\": [ { \"question_text\": (string), \"options\": [ (4 strings) ], \"correct_answer\": (index 0-3), \"explanation\": (string) } ]. "
                + customPrompt + ". "
                + "Do not include any other text except the JSON object.";"""

try:
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    # Regex to find the whole generateMockTest body or the prompt construction part
    pattern = r'(String prompt = "Generate a professional mock test for a platform called[\\s\\S]*?Do not include any other text except the JSON object.";)'
    
    if re.search(pattern, content):
        content = re.sub(pattern, new_logic, content)
        with open(filepath, 'w', encoding='utf-8', newline='\n') as f:
            f.write(content)
        print("Success: Updated AiContentGenerator with dynamic question count absolute flawlessly using Regex!")
    else:
        print("Warning: regex pattern match failed in AiContentGenerator.")

except Exception as e:
    print(f"Error: {e}")
