import json
import re

# Read the malformed JSON file
with open('backend/logs.json', 'r') as f:
    content = f.read().strip()

# Remove the outer [[ and ]]
if content.startswith('[[') and content.endswith(']]'):
    content = content[2:-2]

# Use regex to find all JSON objects
objects = re.findall(r'\{[^{}]*\}', content)

# Validate and collect valid objects
valid_objects = []
for obj in objects:
    try:
        json.loads(obj)
        valid_objects.append(obj)
    except:
        continue

# Create valid JSON array
fixed_content = '[' + ','.join(valid_objects) + ']'

# Write back
with open('backend/logs.json', 'w') as f:
    f.write(fixed_content)

print(f"Fixed logs.json with {len(valid_objects)} entries")
