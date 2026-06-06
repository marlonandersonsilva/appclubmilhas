import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';

interface LinearTask {
  title: string;
  description: string;
  section: string;
  completed: boolean;
}

interface LinearIssue {
  id: string;
  identifier: string;
  title: string;
}

const LINEAR_API_URL = 'https://api.linear.app/graphql';
const LINEAR_API_KEY = process.env.LINEAR_API_KEY || '';
const TEAM_ID = process.env.LINEAR_TEAM_ID || 'MILES'; // Default team ID

async function readTasks(): Promise<LinearTask[]> {
  const tasksPath = path.join(__dirname, '../openspec/changes/airline-miles-agency-system/tasks.md');
  const content = fs.readFileSync(tasksPath, 'utf-8');

  const tasks: LinearTask[] = [];
  const lines = content.split('\n');

  let currentSection = '';

  for (const line of lines) {
    // Detect section headers
    if (line.startsWith('## ')) {
      currentSection = line.replace('## ', '').trim();
    }

    // Parse task lines
    if (line.startsWith('- [')) {
      const completed = line.includes('[x]');
      const title = line.replace(/^- \[.\] /, '').trim();

      tasks.push({
        title,
        description: `Task: ${title}\n\nSection: ${currentSection}\n\nPlatform: Airline Miles Agency System`,
        section: currentSection,
        completed,
      });
    }
  }

  return tasks;
}

async function createLinearIssue(task: LinearTask, index: number): Promise<LinearIssue | null> {
  if (!LINEAR_API_KEY) {
    console.error('LINEAR_API_KEY not set. Please set the environment variable.');
    return null;
  }

  const priority = index < 20 ? 1 : index < 70 ? 2 : 3; // High, Medium, Low
  const state = task.completed ? 'Done' : 'Backlog';

  const mutation = `
    mutation CreateIssue {
      issueCreate(
        input: {
          teamId: "${TEAM_ID}"
          title: "${task.title.replace(/"/g, '\\"')}"
          description: "${task.description.replace(/"/g, '\\"').replace(/\n/g, '\\n')}"
          priority: ${priority}
          stateId: "${state}"
        }
      ) {
        success
        issue {
          id
          identifier
          title
        }
      }
    }
  `;

  try {
    const response = await axios.post(
      LINEAR_API_URL,
      { query: mutation },
      {
        headers: {
          'Authorization': `Bearer ${LINEAR_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (response.data.errors) {
      console.error(`Error creating issue for task "${task.title}":`, response.data.errors);
      return null;
    }

    const issue = response.data.data.issueCreate.issue;
    console.log(`✓ Created: ${issue.identifier} - ${task.title}`);
    return issue;
  } catch (error) {
    console.error(`Error creating issue for task "${task.title}":`, error);
    return null;
  }
}

async function createLinearProject(): Promise<string | null> {
  if (!LINEAR_API_KEY) {
    console.error('LINEAR_API_KEY not set.');
    return null;
  }

  const mutation = `
    mutation CreateProject {
      projectCreate(
        input: {
          teamId: "${TEAM_ID}"
          name: "Airline Miles Agency Platform"
          description: "Microservices platform for managing airline miles redemptions and flight bookings for travel agencies"
        }
      ) {
        success
        project {
          id
          name
        }
      }
    }
  `;

  try {
    const response = await axios.post(
      LINEAR_API_URL,
      { query: mutation },
      {
        headers: {
          'Authorization': `Bearer ${LINEAR_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (response.data.errors) {
      console.warn('Could not create project (may already exist):', response.data.errors);
      return null;
    }

    const project = response.data.data.projectCreate.project;
    console.log(`✓ Project created: ${project.name}`);
    return project.id;
  } catch (error) {
    console.warn('Could not create project (may already exist)');
    return null;
  }
}

async function main() {
  console.log('🚀 Importing tasks to Linear...\n');

  if (!LINEAR_API_KEY) {
    console.error('❌ LINEAR_API_KEY environment variable is not set');
    console.error('Please set it with: export LINEAR_API_KEY="your_api_key"');
    process.exit(1);
  }

  try {
    // Create project
    console.log('Creating Linear project...');
    await createLinearProject();
    console.log('');

    // Read tasks
    console.log('Reading tasks from tasks.md...');
    const tasks = await readTasks();
    console.log(`Found ${tasks.length} tasks\n`);

    // Create issues
    console.log('Creating Linear issues...\n');
    let successCount = 0;
    let failCount = 0;

    for (let i = 0; i < tasks.length; i++) {
      const issue = await createLinearIssue(tasks[i], i);
      if (issue) {
        successCount++;
      } else {
        failCount++;
      }

      // Rate limiting
      if (i % 10 === 0) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }

    console.log(`\n✅ Import complete!`);
    console.log(`   Created: ${successCount} issues`);
    if (failCount > 0) {
      console.log(`   Failed: ${failCount} issues`);
    }
  } catch (error) {
    console.error('Error during import:', error);
    process.exit(1);
  }
}

main();
