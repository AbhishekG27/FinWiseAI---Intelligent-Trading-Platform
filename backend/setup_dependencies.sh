#!/bin/bash

# FinWiseAI Backend Dependency Setup Script
# This script installs all required dependencies
# Note: NLP processing now uses OpenAI GPT-4.1-mini (no local models needed)

echo "🚀 Setting up FinWiseAI Backend Dependencies..."

# Check if we're in a virtual environment
if [ -z "$VIRTUAL_ENV" ] && [ -z "$CONDA_DEFAULT_ENV" ]; then
    echo "⚠️  Warning: Not in a virtual environment. Consider using one."
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# Install Python packages
echo "📦 Installing Python packages..."
pip install -r requirements.txt

# Verify installation
echo "✅ Verifying installations..."

# Check OpenAI
python -c "from openai import OpenAI; print('✅ OpenAI SDK installed')" 2>/dev/null || {
    echo "❌ OpenAI SDK installation failed"
}

# Check LangChain
python -c "import langchain; print('✅ LangChain installed')" 2>/dev/null || {
    echo "❌ LangChain installation failed"
}

# Check langchain-openai
python -c "import langchain_openai; print('✅ langchain-openai installed')" 2>/dev/null || {
    echo "⚠️  langchain-openai not installed. Some features may not work."
}

# Check langchain-community
python -c "import langchain_community; print('✅ langchain-community installed')" 2>/dev/null || {
    echo "⚠️  langchain-community not installed. Some RAG features may not work."
}

# Check OpenAI API key
if [ -z "$OPENAI_API_KEY" ]; then
    echo ""
    echo "⚠️  Warning: OPENAI_API_KEY environment variable not set"
    echo "   NLP features require OpenAI API key. Set it with:"
    echo "   export OPENAI_API_KEY='your-api-key-here'"
    echo "   Or add it to .env file"
else
    echo "✅ OPENAI_API_KEY is set"
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "📝 Note: NLP processing uses OpenAI GPT-4.1-mini"
echo "   Make sure OPENAI_API_KEY is set in your environment or .env file"
echo ""
echo "To start the backend server:"
echo "  python -m uvicorn main:app --reload --port 8001"
echo ""

