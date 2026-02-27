import google.generativeai as genai
from PIL import Image
import pyttsx3 

genai.configure(api_key="AIzaSyBPeMJSYMHmjKa8aK7gjzd0qj8CMKAiRCQ")

model = genai.GenerativeModel("gemini-2.5-flash")

image_path = "img/earth.jpg"
image = Image.open(image_path)

prompt = "Describe this image in simple, friendly language suitable for someone who is blind."
response = model.generate_content([prompt, image])

print("\n--- Description ---\n")
print(response.text)

engine = pyttsx3.init()
engine.setProperty("rate", 150)
engine.say(response.text)
engine.runAndWait()
