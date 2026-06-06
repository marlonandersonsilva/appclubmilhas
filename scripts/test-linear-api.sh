#!/bin/bash

# Test Linear API connection and create a test issue
# Usage: ./test-linear-api.sh "your_api_key"

if [ -z "$1" ]; then
    echo "Usage: ./test-linear-api.sh \"your_api_key\" [team_id]"
    echo ""
    echo "Example:"
    echo "  ./test-linear-api.sh \"lin_xxxxxxxxxxxx\" \"MILES\""
    echo ""
    echo "Get your API key from: https://linear.app/settings/api"
    exit 1
fi

API_KEY="$1"
TEAM_ID="${2:-MILES}"

echo "🔍 Testing Linear API Connection..."
echo ""
echo "API Key: ${API_KEY:0:10}..."
echo "Team ID: $TEAM_ID"
echo ""

# Test 1: Get current user
echo "Test 1: Fetching user information..."

RESPONSE=$(curl -s -X POST https://api.linear.app/graphql \
  -H "Authorization: Bearer $API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "query { viewer { id email name } }"
  }')

echo "$RESPONSE" | jq '.'

if echo "$RESPONSE" | jq -e '.data.viewer' > /dev/null; then
    echo "✓ Authentication successful!"
    echo ""
else
    echo "✗ Authentication failed!"
    echo ""
    exit 1
fi

# Test 2: Get team
echo "Test 2: Fetching team information..."

RESPONSE=$(curl -s -X POST https://api.linear.app/graphql \
  -H "Authorization: Bearer $API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "query { team(id: \"'$TEAM_ID'\") { id name key } }"
  }')

echo "$RESPONSE" | jq '.'

if echo "$RESPONSE" | jq -e '.data.team' > /dev/null; then
    echo "✓ Team found!"
    echo ""
else
    echo "✗ Team not found!"
    echo ""
    echo "Troubleshooting:"
    echo "1. Check your team ID at: https://linear.app/settings/teams"
    echo "2. The team key is shown in the team selector"
    exit 1
fi

# Test 3: Create a test issue
echo "Test 3: Creating a test issue..."

RESPONSE=$(curl -s -X POST https://api.linear.app/graphql \
  -H "Authorization: Bearer $API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "mutation { issueCreate(input: { teamId: \"'$TEAM_ID'\", title: \"Test Issue - Delete me\" }) { success issue { id identifier title } } }"
  }')

echo "$RESPONSE" | jq '.'

if echo "$RESPONSE" | jq -e '.data.issueCreate.success' > /dev/null; then
    ISSUE_ID=$(echo "$RESPONSE" | jq -r '.data.issueCreate.issue.identifier')
    echo ""
    echo "✓ Test issue created: $ISSUE_ID"
    echo ""
    echo "You can delete it from Linear dashboard"
    echo ""
else
    echo "✗ Failed to create test issue!"
    exit 1
fi

echo "✅ All tests passed! Your Linear API key is valid."
echo ""
echo "Next steps:"
echo "  1. Export your API key: export LINEAR_API_KEY=\"$API_KEY\""
echo "  2. Set team ID: export LINEAR_TEAM_ID=\"$TEAM_ID\""
echo "  3. Run: python3 scripts/import_tasks_to_linear.py"
