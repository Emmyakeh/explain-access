import { AuthorizationEngine } from "../engine/AuthorizationEngine";
import { User } from "../models/User";
import { Resource } from "../models/Resource";
import { Policy } from "../models/Policy";
import * as fs from "fs";
import * as path from "path";
import * as readline from "readline";

// ----------------------
// Utility: Sleep
// ----------------------
function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ----------------------
// CLI Setup
// ----------------------
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function ask(question: string): Promise<string> {
  return new Promise(resolve => {
    rl.question(question, answer => resolve(answer));
  });
}

// ----------------------
// Policies
// ----------------------
const policies: Policy[] = [
  {
    name: "DenyStudentsGrades",
    role: "student",
    resourceType: "grades",
    action: "view",
    effect: "deny",
    priority: 100
  },
  {
    name: "InstructorGradesView",
    role: "instructor",
    resourceType: "grades",
    action: "view",
    effect: "allow",
    priority: 50
  },
  {
    name: "AdminDashboardAccess",
    role: "admin",
    resourceType: "dashboard",
    action: "view",
    effect: "allow",
    priority: 10
  },
  {
    name: "StudentOwnAssignmentView",
    role: "student",
    resourceType: "assignment",
    action: "view",
    effect: "allow",
    priority: 20,
    condition: ({ userId, resourceOwnerId }) => userId === resourceOwnerId
  }
];

const engine = new AuthorizationEngine(policies);

// ----------------------
// Logging Setup
// ----------------------
const logsDir = path.join(process.cwd(), "logs");
if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir);

const runTimestamp = new Date().toISOString().replace(/[:.]/g, "-");
const logFilePath = path.join(logsDir, `auth-log-${runTimestamp}.json`);

const sessionLogs: any[] = [];

function logDecision(label: string, decision: any) {
  sessionLogs.push({
    scenario: label,
    timestamp: new Date().toISOString(),
    decision
  });
}

function saveLogs() {
  fs.writeFileSync(logFilePath, JSON.stringify(sessionLogs, null, 2));
  console.log("\nLog saved to:", logFilePath);
}

// ----------------------
// Predefined Users
// ----------------------
const users: Record<string, User> = {
  student: { id: "u1", roles: ["student"] },
  instructor: { id: "u2", roles: ["instructor"] },
  admin: { id: "u3", roles: ["admin"] }
};

// ----------------------
// Main Interactive Loop
// ----------------------
async function run() {
  console.log("\n=== Authorization Engine Interactive Mode ===\n");

  let continueRunning = true;

  while (continueRunning) {
    const roleInput = await ask("Enter role (student / instructor / admin): ");
    const resourceType = await ask("Enter resource type (dashboard / grades / assignment): ");
    const action = await ask("Enter action (view): ");

    let resource: Resource = { id: `r-${Math.floor(Math.random() * 1000)}`, type: resourceType };

    // If assignment, ask for owner
    if (resourceType === "assignment") {
      const ownerId = await ask("Enter assignment owner ID (e.g., u1): ");
      resource.ownerId = ownerId;
    }

    const user = users[roleInput];
    if (!user) {
      console.log("\nInvalid role. Please try again.\n");
      continue;
    }

    console.log("\nProcessing authorization...");
    await sleep(500);
    console.log("Matching policies...");
    await sleep(500);
    console.log("Resolving priority...");
    await sleep(500);

    const traceInput = await ask("Enable trace mode? (yes / no): ");
    const trace = traceInput.toLowerCase() === "yes";

    const decision = engine.authorize(user, resource, action, { trace });

    console.log("\n--- Trace ---");
    for (const line of decision.explanation) {
      await sleep(150);
      console.log(line);
    }

    console.log("\n--- Result ---");
    console.log("Allowed:", decision.allowed);

    console.log("\n--- Metrics ---");
    console.log("Total policies:", decision.metrics.totalPolicies);
    console.log("Role matched:", decision.metrics.matchedRole);
    console.log("Resource matched:", decision.metrics.matchedResource);
    console.log("Action matched:", decision.metrics.matchedAction);
    console.log("Condition passed:", decision.metrics.conditionPassed);
    console.log("Evaluation time (ms):", decision.metrics.evaluationTimeMs);

    logDecision("Interactive Scenario", decision);

    const againInput = await ask("\nWould you like to evaluate another scenario? (yes / no): ");
    continueRunning = againInput.toLowerCase() === "yes";
  }

  saveLogs();
  rl.close();
  console.log("\nAuthorization session ended.\n");
}

run();
