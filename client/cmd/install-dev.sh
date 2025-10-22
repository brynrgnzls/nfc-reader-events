#!/bin/bash

# Step 1: Run pnpm install in the current directory
echo "📦 Installing dependencies..."
pnpm install

# Step 2: Convert WSL path (e.g., /mnt/c/Users/brynr/Desktop/project)
# into Windows path (e.g., C:\Users\brynr\Desktop\project)
WIN_PATH="$(pwd | sed -E 's|^/([a-z])/|\U\1:/|' | sed 's|/|\\|g')"

# Step 3: Create .bat file on Windows Desktop
cat <<EOF > "$HOME/Desktop/nfc-event-ui.bat"
@echo off
cd /d "$WIN_PATH"
echo Running pnpm dev...
pnpm dev

echo.
pause
EOF

# Step 4: Optional – ensure CRLF line endings for Windows
if command -v unix2dos >/dev/null 2>&1; then
  unix2dos "$HOME/Desktop/reader-ui.bat" >/dev/null 2>&1
fi

echo "✅ pnpm install complete."
echo "✅ Created reader-ui.bat on your Windows Desktop."
