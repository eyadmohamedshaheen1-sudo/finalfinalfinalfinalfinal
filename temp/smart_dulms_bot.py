import json
import os
from rapidfuzz import process, fuzz
from spellchecker import SpellChecker
import re
import random

# تحميل بيانات البوت من ملف static/data/guides.json
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
guides_path = os.path.join(BASE_DIR, "static", "data", "guides.json")

try:
    with open(guides_path, "r", encoding="utf-8") as f:
        guides = json.load(f)
    print(f"[✓] Loaded guides from: {guides_path}")
except FileNotFoundError:
    print(f"[✗] Error: File not found at {guides_path}")
    guides = {}
except json.JSONDecodeError as e:
    print(f"[✗] Error: Invalid JSON in {guides_path} - {e}")
    guides = {}

spell = SpellChecker()  # مصحح الإملاء

# تصحيح الأخطاء الإملائية
def correct_spelling(text):
    words = re.findall(r'\w+', text.lower())
    corrected_words = [spell.correction(word) if spell.unknown([word]) else word for word in words]
    return " ".join(corrected_words)

# البحث عن الموضوعات المطابقة في الملف
def find_topics(user_input):
    user_input_corrected = correct_spelling(user_input)
    parts = re.split(r'\s+(and|or)\s+', user_input_corrected, flags=re.IGNORECASE)
    query_parts = [part.strip() for part in parts if part.lower() not in ['and', 'or'] and part.strip()]
    if not query_parts:
        query_parts = [user_input_corrected]

    all_keywords = [(topic, keyword.lower()) for topic, info in guides.items() for keyword in info.get("keywords", [])]
    matched_topics, all_suggestions = [], []

    for part in query_parts:
        best_match = process.extractOne(part, [k[1] for k in all_keywords], scorer=fuzz.token_set_ratio)
        if best_match and best_match[1] >= 70:
            matched_index = [i for i, k in enumerate(all_keywords) if k[1] == best_match[0]][0]
            matched_topic = all_keywords[matched_index][0]
            if matched_topic not in [t for t, _ in matched_topics]:
                matched_topics.append((matched_topic, guides[matched_topic]))
        else:
            suggestions = process.extract(part, [k[1] for k in all_keywords], limit=3, scorer=fuzz.token_set_ratio)
            all_suggestions.extend([sug for sug in suggestions if sug not in all_suggestions])

    all_suggestions = list(set(all_suggestions))
    return matched_topics, all_suggestions

# رسائل ترحيب عشوائية
def get_welcome_message():
    messages = [
        "Hello! Let's find what you need ",
        "Hi there! I can help you with your DULMS queries.",
        "Hey! Let's see how I can assist you today.",
        "Welcome back! I’m ready to help you with your questions."
    ]
    return random.choice(messages)

# البرنامج الرئيسي (للاختبار من الـTerminal)
if __name__ == "__main__":
    print("Welcome to DULMS Helper Bot! Type 'exit' to quit.")

    while True:
        user_input = input("\nEnter your query: ")
        if user_input.lower() in ["exit", "quit"]:
            print("Goodbye! Have a great day")
            break

        results, suggestions = find_topics(user_input)

        if results:
            print("\n" + get_welcome_message())
            for topic, result in results:
                print(f"\n**{topic}:**")
                for step in result.get("answer", []):
                    print("-", step)
        else:
            print("No exact match found. Did you mean:")
            for sug in suggestions:
                print("-", sug[0])

# الدالة اللي يستخدمها السيرفر
def get_smart_dulms_answer(message, completed_courses=None, chat_history=None):
    if completed_courses is None:
        completed_courses = []
    if chat_history is None:
        chat_history = []

    # دمج السياق في الاستعلام (اختياري)
    context = ""
    if completed_courses:
        context += f" The student has completed: {', '.join(completed_courses)}."
    if chat_history:
        history_text = " ".join([f"{msg['sender']}: {msg['text']}" for msg in chat_history])
        context += f" Conversation history: {history_text}."

    full_input = message + context

    results, suggestions = find_topics(message)  # نستخدم الرسالة الأصلية

    # تخصيص الرد بناءً على المواد المكتملة
    if results:
        response = get_welcome_message() + "\n"
        for topic, result in results:
            response += f"\n**{topic}:**\n"
            for step in result.get("answer", []):
                response += f"- {step}\n"
        
        #  إضافة ذكاء شخصي
        if "course" in message.lower() or "recommend" in message.lower():
            if completed_courses:
                response += f"\n💡 Based on your completed courses ({len(completed_courses)} courses), you're on the right track!"
            else:
                response += "\n💡 Tip: Save your completed courses in 'Choose Resolution' to get personalized advice!"
        return response.strip()
    
    else:
        # رد ذكي لو مفيش نتيجة
        if completed_courses and ("next" in message.lower() or "after" in message.lower()):
            return f"You have completed {len(completed_courses)} courses. Try using 'Analyze' in 'Choose Resolution' to see your recommended courses!"
        elif not completed_courses:
            return "I see you haven't saved any completed courses yet. Go to 'Choose Resolution' to select your courses and get personalized guidance!"
        else:
            if suggestions:
                sug_list = ", ".join([sug[0] for sug in suggestions])
                return f"No exact match found. Did you mean: {sug_list}?"
            else:
                return "Sorry, I couldn't find anything related to your question."