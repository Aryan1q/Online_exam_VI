import subprocess

# Run the service corresponding to the student   // D:\\5th sem\\online_examination_platform\\version_2\\social_media_app\\shared\\venv\\Scripts
# def run_exam_service(): 
#     subprocess.Popen(["/Users/tamsh/sem_3/backend_development_sec/class_version/social_media_app/venv/bin/python", "user_app/app.py"])

def run_exam_service(): 
    subprocess.Popen(["D:\\3rd sem\\version_2_social_media_app\\version_2\\social_media_app\\venv\\Scripts\\python.exe", "user_app/app.py"])


# Run the service corresponding to the instructer
# def run_instructer_service():
#     subprocess.Popen(["/Users/unmesh/Downloads/btech_fot/sem_3/backend_development_sec/class_version/social_media_app/venv/bin/python", "post_app/app.py"])

def run__service():
    subprocess.Popen(["D:\\3rd sem\\version_2_social_media_app\\version_2\\social_media_app\\venv\\Scripts\\python.exe", "post_app/app.py"])


if __name__ == '__main__':
    run_user_service()
    run_post_service()

    # Graceful Termination of the two subprocesses
    try:
        while True:
            pass
    except KeyboardInterrupt:
        print("\nTerminating both the processes. Alvida!")
