import os
import json

# المسار الصحيح للملف بناءً على مكان dulms_bot.py
base_dir = os.path.dirname(__file__)
json_path = os.path.join(base_dir, "static", "data", "guides.json")


if not os.path.exists(json_path):
    json_path = os.path.join(os.path.dirname(base_dir), "static", "data", "guides.json")

# تحقق قبل الفتح
if not os.path.exists(json_path):
    print(f" Error: guides.json not found at {json_path}")
else:
    print(f" Found guides.json at {json_path}")

# تحميل قاعدة المعرفة
knowledge_base = {}
if os.path.exists(json_path):
    with open(json_path, "r", encoding="utf-8") as f:
        knowledge_base = json.load(f)

# دالة الرد على الأسئلة
def get_dulms_answer(user_input):
    if not knowledge_base:
        return "Knowledge base not loaded. Please check guides.json."

    user_input = user_input.lower()

    for key, data in knowledge_base.items():
        for keyword in data["keywords"]:
            if keyword.lower() in user_input:
                return "\n".join(data["answer"])
    return "Sorry, I couldn’t find information related to that in the DULMS system."
