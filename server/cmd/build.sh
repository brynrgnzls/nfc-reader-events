#!/usr/bin/env bash
set -e

echo "🚀 Starting build & launcher setup..."

##########################
# 1️⃣ Ensure NVM
##########################
export NVM_DIR="$HOME/.nvm"
if [ -s "$NVM_DIR/nvm.sh" ]; then
  \. "$NVM_DIR/nvm.sh"
else
  echo "🔧 Installing nvm..."
  curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
  [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
  echo "✔️ nvm installed"
fi

if ! command -v nvm >/dev/null 2>&1; then
  echo "❌ nvm failed to install or load"
  exit 1
fi

echo "♻️  nvm is ready"

##########################
# 2️⃣ Ensure Node v22
##########################
if ! nvm ls | grep -q "v22."; then
  echo "⬇️  Installing Node.js v22..."
  nvm install 22
else
  echo "♻️  Node.js v22 already installed"
fi

nvm use 22
NODE_PATH_WIN="$(nvm which 22 | sed 's|/c/|C:/|' | sed 's|/|\\|g')"

##########################
# 3️⃣ Ensure pnpm
##########################
if ! command -v pnpm >/dev/null 2>&1; then
    echo "📦 Installing pnpm..."
    npm install -g pnpm
else
    echo "♻️  pnpm already installed"
fi

##########################
# 4️⃣ Install Embedded Python (No UI)
##########################
echo "🐍 Setting up embedded Python..."

PYTHON_DIR="$PWD/python-embed"
PYTHON_ZIP="python-3.11.9-embed-amd64.zip"
PYTHON_URL="https://www.python.org/ftp/python/3.11.9/$PYTHON_ZIP"

if [ ! -d "$PYTHON_DIR" ]; then
    echo "⬇️  Downloading embedded Python..."
    curl -LO "$PYTHON_URL"

    echo "📂 Extracting..."
    mkdir -p "$PYTHON_DIR"
    unzip -q "$PYTHON_ZIP" -d "$PYTHON_DIR"
    rm -f "$PYTHON_ZIP"

    echo "⚙️  Configuring python._pth..."
    echo -e "python311.zip\n.\nimport site" > "$PYTHON_DIR/python311._pth"

    echo "🧪 Checking embedded Python..."
    "$PYTHON_DIR/python.exe" --version
fi

##########################
# 5️⃣ Install & Build
##########################
echo "📦 Installing dependencies..."
PYTHON="$PYTHON_DIR/python.exe" pnpm install
PYTHON="$PYTHON_DIR/python.exe" pnpm rebuild

