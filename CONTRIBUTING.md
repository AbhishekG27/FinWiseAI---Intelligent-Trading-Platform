# Contributing to FinWiseAI

Thank you for your interest in contributing to FinWiseAI! This document provides guidelines and instructions for contributing.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/yourusername/finwiseai.git`
3. Create a branch: `git checkout -b feature/your-feature-name`

## Development Setup

### Backend
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your API keys
python main.py
```

### Frontend
```bash
cd frontend-react
npm install --legacy-peer-deps
npm run dev
```

## Code Style

### Python (Backend)
- Follow PEP 8 style guide
- Use type hints where possible
- Add docstrings to functions and classes
- Maximum line length: 100 characters

### TypeScript/React (Frontend)
- Use TypeScript for type safety
- Follow React best practices
- Use functional components with hooks
- Follow Material-UI component patterns

## Commit Messages

Use clear, descriptive commit messages:
- `feat: Add stock search functionality`
- `fix: Resolve blank screen in Stock Basket`
- `docs: Update README with setup instructions`
- `refactor: Simplify chat message handling`

## Pull Request Process

1. Ensure your code follows the style guidelines
2. Add tests if applicable
3. Update documentation if needed
4. Ensure all tests pass
5. Submit a pull request with a clear description

## Reporting Issues

When reporting issues, please include:
- Description of the problem
- Steps to reproduce
- Expected behavior
- Actual behavior
- Environment details (OS, Python/Node versions)

## Questions?

Open an issue or start a discussion in the repository.

