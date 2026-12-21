import subprocess, sys
p = subprocess.run([sys.executable, "/mnt/f/Documents/prose-fundamentals/tools/family_prose_gate.py", "--help"], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
print(p.stdout)
print("exit", p.returncode)
