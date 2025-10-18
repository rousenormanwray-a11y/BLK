#!/bin/bash

echo "=== ONESHOT Rebranding Verification Script ==="
echo "Checking for any remaining references to old branding..."
echo

# Check for remaining blvkdot references
echo "1. Checking for remaining 'blvkdot' references:"
find . -type f \( -name "*.js" -o -name "*.jsx" -o -name "*.ts" -o -name "*.tsx" -o -name "*.py" -o -name "*.php" -o -name "*.json" -o -name "*.md" -o -name "*.yml" -o -name "*.yaml" -o -name "*.html" -o -name "*.css" -o -name "*.conf" -o -name "*.txt" \) -not -path "*/node_modules/*" -not -path "*/vendor/*" -not -path "*/build/*" -not -path "*/.cache/*" -exec grep -l -i "blvkdot" {} \; 2>/dev/null

echo
echo "2. Checking for remaining 'blackdot' references:"
find . -type f \( -name "*.js" -o -name "*.jsx" -o -name "*.ts" -o -name "*.tsx" -o -name "*.py" -o -name "*.php" -o -name "*.json" -o -name "*.md" -o -name "*.yml" -o -name "*.yaml" -o -name "*.html" -o -name "*.css" -o -name "*.conf" -o -name "*.txt" \) -not -path "*/node_modules/*" -not -path "*/vendor/*" -not -path "*/build/*" -not -path "*/.cache/*" -exec grep -l -i "blackdot" {} \; 2>/dev/null

echo
echo "3. Verifying new 'oneshot' branding is present:"
echo "   - Docker Compose:"
grep -c "oneshot" docker-compose.yml
echo "   - Frontend Manifest:"
grep -c "ONESHOT" oneshot-frontend/public/manifest.json
echo "   - Backend Composer:"
grep -c "ONESHOT" oneshot-backend/composer.json

echo
echo "4. Directory structure verification:"
ls -la | grep -E "(oneshot|blvkdot|blackdot)"

echo
echo "=== Verification Complete ==="