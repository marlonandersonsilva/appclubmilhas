#!/usr/bin/env python3
"""
Import tasks from tasks.md to Linear.io project management

Setup:
1. Get your Linear API key from https://linear.app/settings/api
2. Export environment variable: export LINEAR_API_KEY="your_api_key"
3. Set team ID: export LINEAR_TEAM_ID="TEAM" (default: MILES)
4. Run: python3 import_tasks_to_linear.py
"""

import os
import re
import sys
import time
import json
import requests
from typing import List, Dict, Optional

# Configuration
LINEAR_API_URL = "https://api.linear.app/graphql"
LINEAR_API_KEY = os.getenv("LINEAR_API_KEY", "")
TEAM_ID = os.getenv("LINEAR_TEAM_ID", "MILES")

def read_tasks() -> List[Dict]:
    """Parse tasks from tasks.md file"""
    tasks_file = os.path.join(
        os.path.dirname(__file__),
        "../openspec/changes/airline-miles-agency-system/tasks.md"
    )

    tasks = []
    current_section = ""

    with open(tasks_file, 'r') as f:
        for line in f:
            line = line.rstrip()

            # Parse section headers
            if line.startswith("## "):
                current_section = line.replace("## ", "").strip()
                continue

            # Parse task lines
            if line.startswith("- ["):
                completed = "[x]" in line
                title = re.sub(r'^- \[.\] ', '', line).strip()

                tasks.append({
                    "title": title,
                    "section": current_section,
                    "completed": completed,
                    "description": f"Task: {title}\n\nSection: {current_section}\n\nPlatform: Airline Miles Agency System"
                })

    return tasks

def create_linear_issue(task: Dict, index: int) -> Optional[Dict]:
    """Create a single Linear issue"""
    if not LINEAR_API_KEY:
        print("❌ LINEAR_API_KEY not set")
        return None

    # Determine priority based on task index
    if index < 20:
        priority = 1  # Urgent
    elif index < 70:
        priority = 2  # High
    else:
        priority = 3  # Medium

    # Escape quotes and newlines
    title = task["title"].replace('"', '\\"')
    description = task["description"].replace('"', '\\"').replace("\n", "\\n")

    mutation = f"""
    mutation {{
      issueCreate(
        input: {{
          teamId: "{TEAM_ID}"
          title: "{title}"
          description: "{description}"
          priority: {priority}
        }}
      ) {{
        success
        issue {{
          id
          identifier
          title
          url
        }}
      }}
    }}
    """

    headers = {
        "Authorization": f"Bearer {LINEAR_API_KEY}",
        "Content-Type": "application/json",
    }

    try:
        response = requests.post(
            LINEAR_API_URL,
            json={"query": mutation},
            headers=headers,
            timeout=10
        )

        if response.status_code != 200:
            print(f"  ❌ HTTP {response.status_code}: {task['title']}")
            return None

        data = response.json()

        if "errors" in data:
            print(f"  ❌ {data['errors'][0]['message']}: {task['title']}")
            return None

        issue = data["data"]["issueCreate"]["issue"]
        print(f"  ✓ {issue['identifier']} - {task['title']}")
        return issue

    except requests.RequestException as e:
        print(f"  ❌ Error creating issue: {task['title']}")
        print(f"     {str(e)}")
        return None

def create_linear_project() -> Optional[str]:
    """Create a Linear project for the initiative"""
    if not LINEAR_API_KEY:
        return None

    mutation = f"""
    mutation {{
      projectCreate(
        input: {{
          teamId: "{TEAM_ID}"
          name: "Airline Miles Agency Platform"
          description: "Microservices platform for managing airline miles redemptions and flight bookings for travel agencies"
        }}
      ) {{
        success
        project {{
          id
          name
          url
        }}
      }}
    }}
    """

    headers = {
        "Authorization": f"Bearer {LINEAR_API_KEY}",
        "Content-Type": "application/json",
    }

    try:
        response = requests.post(
            LINEAR_API_URL,
            json={"query": mutation},
            headers=headers,
            timeout=10
        )

        if response.status_code == 200:
            data = response.json()
            if "errors" not in data:
                project = data["data"]["projectCreate"]["project"]
                print(f"✓ Project created: {project['name']}")
                return project["id"]

    except requests.RequestException as e:
        pass

    print("ℹ  Project may already exist")
    return None

def main():
    print("🚀 Importing tasks to Linear...\n")

    if not LINEAR_API_KEY:
        print("❌ LINEAR_API_KEY environment variable is not set")
        print("\nSetup:")
        print("1. Get your API key from https://linear.app/settings/api")
        print("2. Export: export LINEAR_API_KEY=\"your_api_key\"")
        print("3. Optionally set team: export LINEAR_TEAM_ID=\"TEAM_ID\"")
        sys.exit(1)

    try:
        # Create project
        print("Creating Linear project...")
        create_linear_project()
        print()

        # Read tasks
        print("Reading tasks from tasks.md...")
        tasks = read_tasks()
        print(f"Found {len(tasks)} tasks\n")

        # Create issues
        print("Creating Linear issues:\n")
        success_count = 0
        fail_count = 0

        for i, task in enumerate(tasks):
            issue = create_linear_issue(task, i)
            if issue:
                success_count += 1
            else:
                fail_count += 1

            # Rate limiting - Linear allows 60 requests per minute
            if i % 10 == 0 and i > 0:
                time.sleep(0.5)

        print(f"\n✅ Import complete!")
        print(f"   Created: {success_count} issues")
        if fail_count > 0:
            print(f"   Failed: {fail_count} issues")

        print(f"\n📊 Visit Linear to see your project:")
        print(f"   https://linear.app/team/{TEAM_ID}/projects")

    except Exception as e:
        print(f"❌ Error during import: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
