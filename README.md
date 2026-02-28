Explainable Policy-Based Authorization Engine (TypeScript)

Overview
This project implements a modular, explainable, policy-based authorization engine built in TypeScript. The system evaluates access control decisions using Role-Based Access Control (RBAC), priority-based conflict resolution, and optional conditional rules.

Unlike traditional authorization systems that return only "allow" or "deny", this engine provides a structured, human-readable explanation of how each decision was made. It also records performance metrics and generates structured JSON audit logs for traceability.

Key Features:
Role-Based Access Control (RBAC)
Priority-based policy resolution
Conditional policy support (e.g., ownership checks)
Explainable decision trace mode
Evaluation metrics reporting
Interactive CLI demo
JSON audit logging (one file per run)
Modular and reusable engine design
Strongly typed TypeScript models

System Architecture:
The system is separated into a reusable engine layer and a demo interface layer.

CLI Demo (demo.ts)
        ↓
AuthorizationEngine
        ↓
Policy Evaluation Pipeline
        ↓
Decision Object
        ↓
Console Output + JSON Audit Log

Design Principles:
Separation of concerns (engine vs interface)
Framework-agnostic core engine
Data-driven policy structure
Extensible architecture
Observability through metrics and logging

Project Structure:
src/
  engine/
    AuthorizationEngine.ts
  models/
    User.ts
    Policy.ts
    Resource.ts
    Decision.ts
  demo/
    demo.ts
logs/
package.json
tsconfig.json
README.md

Component Summary:
AuthorizationEngine – Core authorization logic
Policy – Defines access rules
User – Represents system users and roles
Resource – Represents protected resources
Decision – Structured authorization result
demo.ts – Interactive CLI demonstration

How the Authorization Engine Works:
When an authorization request is made:
The engine filters policies by matching role.
Policies are filtered by resource type.
Policies are filtered by action.
Optional conditions are evaluated.
Remaining policies are sorted by priority.
The highest-priority policy determines the final decision.
A decision object is returned containing:
allowed (boolean)
explanation (step-by-step reasoning)
metrics (evaluation statistics)

Example Policy
{
  name: "StudentOwnAssignmentView",
  role: "student",
  resourceType: "assignment",
  action: "view",
  effect: "allow",
  priority: 20,
  condition: ({ userId, resourceOwnerId }) =>
    userId === resourceOwnerId
}


This policy allows a student to view only their own assignment.

Example Output (Trace Mode)
Step 1: Role filtering → 2 policies matched
Step 2: Resource filtering → 1 policy matched
Step 3: Action filtering → 1 policy matched
Step 4: Condition evaluation → 1 policy passed
Step 5: Priority resolution → Selected StudentOwnAssignmentView
Final Decision: ALLOW

Metrics Example
Total policies evaluated: 4
Matched role: 2
Matched resource: 1
Matched action: 1
Condition passed: 1
Evaluation time (ms): 1.243

Audit Logging

At the end of each session, a JSON log file is automatically created inside the /logs directory.

Each log file contains:
Scenario label
Timestamp
Decision result
Explanation trace
Evaluation metrics

Example log file name:
logs/auth-log-2026-02-14T18-30-45-123Z.json


This enables traceability and auditing of authorization decisions.

Running the Project
Install Dependencies
npm install

Run Using ts-node
npx ts-node src/demo/demo.ts

Or Compile and Run CLI
npm run build
node dist/demo/demo.js

Run Web UI
npm run build
npx ts-node src/web/server.ts

Design Goals:
Provide transparent authorization decisions
Demonstrate modular software design
Simulate real-world policy evaluation
Support extensibility for future policy models
Emphasize observability through trace and metrics

Future Enhancements

Web-based user interface
REST API wrapper (Express)
Persistent policy storage (database)
Attribute-Based Access Control (ABAC)
Time-based access policies
Administrative policy management interface

Educational Purpose

This project demonstrates:
Policy-based authorization modeling
Conflict resolution using priority
Conditional rule evaluation
Modular architecture design
Decision traceability and audit logging

Author
Emmanuel Akeh
Senior Project – CSE 499
2026