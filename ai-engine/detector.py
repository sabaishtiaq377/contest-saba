import json
import sys
import os

# Load keywords from keywords.json
current_dir = os.path.dirname(os.path.abspath(__file__))
keywords_path = os.path.join(current_dir, 'keywords.json')

with open(keywords_path, 'r') as f:
    data = json.load(f)

red_flags = data['redFlags']

def analyze_job(job_text):
    job_text = job_text.lower()
    
    found_flags = []
    total_score = 0

    for flag in red_flags:
        if flag['keyword'] in job_text:
            found_flags.append(flag['message'])
            total_score += flag['weight']

    # Cap score at 100
    total_score = min(total_score, 100)

    # Determine verdict
    if total_score <= 15:
        verdict = 'Safe'
    elif total_score <= 45:
        verdict = 'Suspicious'
    else:
        verdict = 'Fake'

    return {
        'score': total_score,
        'verdict': verdict,
        'flags': found_flags
    }

# Run from command line
if __name__ == '__main__':
    job_text = sys.argv[1]
    result = analyze_job(job_text)
    print(json.dumps(result))