import os
import re

def process_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    # Skip files that don't have JSON.parse
    if 'JSON.parse' not in content:
        return

    # Skip if it's the util file itself
    if filepath.endswith('jsonUtils.js'):
        return

    lines = content.split('\n')
    modified = False
    new_lines = []
    
    # We want to replace JSON.parse(var) with parseJsonSafe(var)
    # where var is clean, cleanJson, jsonStr, dataStr, jsonText, jsonMatch, response, responseText
    target_vars = ['clean', 'cleanJson', 'jsonStr', 'dataStr', 'jsonText', 'jsonMatch ? jsonMatch[0] : response', 'responseText', 'response', 'json']
    
    for line in lines:
        new_line = line
        for var in target_vars:
            # simple string replacement for common patterns
            pattern1 = f'JSON.parse({var})'
            pattern2 = f'JSON.parse( {var} )'
            if pattern1 in new_line or pattern2 in new_line:
                new_line = new_line.replace('JSON.parse(', 'parseJsonSafe(')
                modified = True
                break
        
        # also handle regex replacements for more complex lines if any
        # like JSON.parse(clean.replace(...)) -> parseJsonSafe(clean.replace(...))
        # this is getting complex. Let's just use regex for anything inside JSON.parse that looks like AI stuff
        
        # Another pattern observed in the grep: `const parsed = JSON.parse(clean);`
        new_lines.append(new_line)

    if modified:
        final_content = '\n'.join(new_lines)
        if 'parseJsonSafe' not in final_content:
            # Add import at the top
            import_statement = "import { parseJsonSafe } from '@/utils/jsonUtils';\n"
            final_content = import_statement + final_content
        
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(final_content)
        print(f"Refactored: {filepath}")

for root, dirs, files in os.walk('src'):
    for file in files:
        if file.endswith('.js') or file.endswith('.ts') or file.endswith('.jsx') or file.endswith('.tsx'):
            process_file(os.path.join(root, file))
