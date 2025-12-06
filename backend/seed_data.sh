#!/bin/bash

# Seed Data Script for FinWiseAI
# Creates sample user "Rahul Bharath" with complete financial data

echo "🌱 Seeding sample data for Rahul Bharath..."
cd "$(dirname "$0")"
python -c "from app.seed_data import seed_all_data; seed_all_data()"

echo ""
echo "✅ Seeding complete!"
echo ""
echo "📊 Sample User Created:"
echo "   - Name: Rahul Bharath"
echo "   - Email: rahul.bharath@example.com"
echo "   - User ID: Check database or API response"
echo ""
echo "🚀 Test the application with this user!"



