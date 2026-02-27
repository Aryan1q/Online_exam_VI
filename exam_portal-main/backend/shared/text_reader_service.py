import os
import time
from gtts import gTTS
from pydub import AudioSegment
import simpleaudio as sa

TEMP_AUDIO_FILE = "temp_speech.mp3"
LANGUAGE = 'en'

class ExamTTS:
    
    def __init__(self, temp_file=TEMP_AUDIO_FILE, lang=LANGUAGE):
        self.temp_file = temp_file
        self.lang = lang

    def _speak(self, text, slow=False):
        
        
        try:
            print(f"Generating audio for: '{text}'")
            
            tts = gTTS(text=text, lang=self.lang, slow=slow) 
            tts.save(self.temp_file)
            
            
            audio = AudioSegment.from_mp3(self.temp_file)
            
            
            play_obj = sa.play_buffer(
                audio.raw_data,
                num_channels=audio.channels,
                bytes_per_sample=audio.sample_width,
                sample_rate=audio.frame_rate
            )
            
            
            play_obj.wait_done() 
            
            print("Audio played successfully.")

        except Exception as e:
            
            error_message = str(e).lower()
            if "ffmpeg" in error_message or "pydub" in error_message or "audio" in error_message:
                 print(f"An audio processing/playback error occurred (Check FFmpeg/pydub/simpleaudio setup): {e}")
            else:
                 print(f"An unexpected error occurred: {e}")
            
        finally:
             
            if os.path.exists(self.temp_file):
                try:
                    os.remove(self.temp_file)
                except Exception as file_err:
                    print(f"Error during temp file cleanup: {file_err}")


    def read_instructions(self, instructions):
        
        full_text = "Exam Instructions: " + instructions
        self._speak(full_text, slow=True)

    def _play_audio_file(self, audio_path):
        
        if not os.path.exists(audio_path):
            print(f"Error: Attached audio file not found at '{audio_path}'")
            return

        try:
            print(f"Playing attached audio file: '{audio_path}'")
        
            audio = AudioSegment.from_file(audio_path)
            
            
            play_obj = sa.play_buffer(
                audio.raw_data,
                num_channels=audio.channels,
                bytes_per_sample=audio.sample_width,
                sample_rate=audio.frame_rate
            )
            
            play_obj.wait_done() # Wait for playback to finish
            print("Attached audio played successfully.")

        except Exception as e:
            print(f"An error occurred while playing attached audio file '{audio_path}': {e}")
            print("Skipping audio playback and continuing with text reading.")


    def read_mcq_question(self, question_number, question_text, options: dict, attached_audio_path = None):
        
        
        question_header = f"Question number {question_number}. "
        question_body = question_text + ". "
        
        
        question_tts_text = question_header + question_body
        
        
        
        self._speak(question_tts_text)
        
        
        if attached_audio_path:
            
            self._play_audio_file(attached_audio_path)
            # The control will return here after the audio file finishes playing (due to wait_done())
        
        
        options_text = "The options are: "
        
        
        for label in sorted(options.keys()): 
            text = options[label]
            options_text += f"Option {label}, {text}. " 
            
        
        
        self._speak(options_text)    
        
    #def read_mcq_question(self, question_number: int, question_text: str, options: dict):
        
        
        
        #question_header = f"Question number {question_number}. "
        #question_body = question_text + ". "
        
        #options_text = "The options are: "
        
        #for label in sorted(options.keys()): 
            #text = options[label]
            #options_text += f"Option {label}, {text}. " 
            
        #full_text = question_header + question_body + options_text
        #self._speak(fulltext)       

    def read_option(self, option_label, option_text):
        
        full_text = f"Option {option_label} is: {option_text}."
        self._speak(full_text)
        
    def announce_selection(self, option_label):
        
        full_text = f"Selected Option {option_label}."
        self._speak(full_text)

    def announce_deselection(self, option_label):
        
        full_text = f"Deselected Option {option_label}. This question is now unanswered."
        self._speak(full_text)

    def announce_submission(self, final_confirmation = False):
        
        
        if final_confirmation:
            full_text = "You are about to submit the exam. Press enter to confirm, or escape to cancel."
        else:
            full_text = "Submitting exam. Please wait for confirmation."
            
        self._speak(full_text, slow=True)

