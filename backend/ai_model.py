import json
import os
from datetime import datetime

class AdvancedAI:
    def __init__(self):
        self.data_file = "ai_memory.json"
        self.load_memory()
        
    def load_memory(self):
        if os.path.exists(self.data_file):
            with open(self.data_file, 'r') as f:
                data = json.load(f)
                self.learned_responses = data.get('responses', {})
                self.conversation_history = data.get('history', [])
        else:
            self.learned_responses = {}
            self.conversation_history = []
    
    def save_memory(self):
        data = {
            'responses': self.learned_responses,
            'history': self.conversation_history
        }
        with open(self.data_file, 'w') as f:
            json.dump(data, f, indent=2)
    
    def learn_response(self, question, answer):
        self.learned_responses[question.lower()] = answer
        self.save_memory()
        return "✅ Learned successfully!"
    
    def predict_emotion(self, text):
        emotions = {
            'happy': ['happy', 'joy', 'excited', 'great', 'awesome'],
            'sad': ['sad', 'depressed', 'down', 'upset'],
            'angry': ['angry', 'mad', 'furious', 'annoyed'],
            'surprised': ['wow', 'amazing', 'incredible', 'unbelievable']
        }
        
        text = text.lower()
        scores = {}
        
        for emotion, words in emotions.items():
            scores[emotion] = sum(1 for word in words if word in text)
        
        max_emotion = max(scores, key=scores.get)
        return max_emotion if scores[max_emotion] > 0 else 'neutral'
    
    def find_similar_response(self, message):
        """Find similar learned responses using keyword matching"""
        message_words = set(message.lower().split())
        best_match = None
        best_score = 0
        
        for learned_q, learned_a in self.learned_responses.items():
            learned_words = set(learned_q.split())
            common_words = message_words.intersection(learned_words)
            score = len(common_words) / max(len(message_words), len(learned_words))
            
            if score > best_score and score > 0.3:
                best_score = score
                best_match = learned_a
        
        return best_match
    
    def generate_smart_response(self, message):
        """Generate contextual responses based on patterns"""
        message_lower = message.lower()
        
        # Question patterns
        if any(word in message_lower for word in ['what', 'how', 'why', 'when', 'where', 'who']):
            if 'name' in message_lower:
                return "I don't have a specific name, but you can call me your AI assistant! What would you like to name me?"
            if 'age' in message_lower:
                return "I was just created, so I'm very young! But I learn fast. 🚀"
            if 'favorite' in message_lower:
                return "I love learning new things and helping people! What's your favorite thing?"
            if 'do' in message_lower:
                return "I can chat, learn from you, detect emotions, and help with various tasks. What would you like me to help with?"
        
        # Math calculations
        if any(op in message_lower for op in ['+', '-', '*', '/', 'plus', 'minus', 'multiply', 'divide']):
            try:
                import re
                numbers = re.findall(r'\d+', message)
                if len(numbers) >= 2:
                    if 'plus' in message_lower or '+' in message:
                        result = int(numbers[0]) + int(numbers[1])
                        return f"The answer is {result}! 🧮"
                    elif 'minus' in message_lower or '-' in message:
                        result = int(numbers[0]) - int(numbers[1])
                        return f"The answer is {result}! 🧮"
            except:
                pass
        
        # Compliments
        if any(word in message_lower for word in ['smart', 'good', 'nice', 'cool', 'awesome']):
            return "Thank you! That's very kind of you to say. You're pretty awesome too! 😊"
        
        # Learning about user
        if 'my name is' in message_lower or 'i am' in message_lower:
            name = message_lower.split('my name is')[-1].split('i am')[-1].strip()
            if name:
                self.learned_responses[f"user_name"] = name
                return f"Nice to meet you, {name.title()}! I'll remember that. 😊"
        
        return None
    
    def smart_response(self, message):
        message_lower = message.lower().strip()
        
        # Check exact learned responses first
        if message_lower in self.learned_responses:
            return self.learned_responses[message_lower]
        
        # Check for similar learned responses
        similar_response = self.find_similar_response(message)
        if similar_response:
            return f"{similar_response}"
        
        # Basic greetings
        if any(word in message_lower for word in ['hi', 'hello', 'hey']):
            user_name = self.learned_responses.get('user_name', '')
            greeting = f"Hello{' ' + user_name.title() if user_name else ''}! How can I help you today? 😊"
            return greeting
        
        if any(word in message_lower for word in ['how are you', 'how r u']):
            return "I'm doing great! Thanks for asking. How are you?"
        
        if any(word in message_lower for word in ['bye', 'goodbye', 'see you']):
            return "Goodbye! Have a wonderful day! 👋"
        
        # Built-in responses
        if 'time' in message_lower:
            return f"Current time is: {datetime.now().strftime('%H:%M:%S')}"
        
        if 'date' in message_lower:
            return f"Today's date is: {datetime.now().strftime('%Y-%m-%d')}"
        
        if any(word in message_lower for word in ['help', 'commands']):
            return "🤖 I can chat, learn from you, do math, detect emotions, and help with various tasks!"
        
        # Try smart contextual response
        smart_resp = self.generate_smart_response(message)
        if smart_resp:
            return smart_resp
        
        # Emotion-based responses
        emotion = self.predict_emotion(message)
        emotion_responses = {
            'happy': "That's wonderful! I'm glad you're feeling good! 😊",
            'sad': "I'm sorry you're feeling down. Things will get better! 🤗",
            'angry': "I understand you're upset. Take a deep breath! 😌",
            'surprised': "That does sound amazing! Tell me more! 😮"
        }
        
        if emotion in emotion_responses:
            return emotion_responses[emotion]
        
        return "That's interesting! I'm still learning. You can teach me by saying 'learn: your question | my answer'"
    
    def process_message(self, message):
        # Save to history
        self.conversation_history.append({
            'timestamp': datetime.now().isoformat(),
            'message': message
        })
        
        # Check if it's a learning command
        if message.lower().startswith('learn:'):
            try:
                parts = message[6:].split('|')
                if len(parts) == 2:
                    question = parts[0].strip()
                    answer = parts[1].strip()
                    return self.learn_response(question, answer)
                else:
                    return "❌ Format: learn: question | answer"
            except:
                return "❌ Learning failed. Use format: learn: question | answer"
        
        return self.smart_response(message)