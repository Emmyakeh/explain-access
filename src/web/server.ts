import express from "express";
import path from "path";
import { AuthorizationEngine } from "../engine/AuthorizationEngine";
import { Policy } from "../models/Policy";
import { User } from "../models/User";
import { Resource } from "../models/Resource";

const app = express();
const PORT = 3000;

app.use(express.json());

// Serve static HTML from same folder
app.use(express.static(path.join(__dirname)));

// --- Sample Policies ---
const policies: Policy[] = [
  // ----------------------------
  // ASSIGNMENT POLICIES
  // ----------------------------
  {
    name: "StudentOwnAssignmentView",
    role: "student",
    resourceType: "assignment",
    action: "view",
    effect: "allow",
    priority: 20,
    condition: ({ userId, resourceOwnerId }) =>
      userId === resourceOwnerId
  },
  {
    name: "InstructorViewAllAssignments",
    role: "instructor",
    resourceType: "assignment",
    action: "view",
    effect: "allow",
    priority: 30
  },

  // ----------------------------
  // DASHBOARD POLICIES
  // ----------------------------
  {
    name: "StudentDashboardAccess",
    role: "student",
    resourceType: "dashboard",
    action: "view",
    effect: "allow",
    priority: 10
  },
  {
    name: "InstructorDashboardAccess",
    role: "instructor",
    resourceType: "dashboard",
    action: "view",
    effect: "allow",
    priority: 20
  },

  // ----------------------------
  // GRADES POLICIES
  // ----------------------------
  {
    name: "StudentViewOwnGrades",
    role: "student",
    resourceType: "grades",
    action: "view",
    effect: "allow",
    priority: 20,
    condition: ({ userId, resourceOwnerId }) =>
      userId === resourceOwnerId
  },
  {
    name: "InstructorViewAllGrades",
    role: "instructor",
    resourceType: "grades",
    action: "view",
    effect: "allow",
    priority: 40
  },

  // ----------------------------
  // ADMIN SUPER POLICY
  // ----------------------------
  {
    name: "AdminFullAccess",
    role: "admin",
    resourceType: "assignment",
    action: "view",
    effect: "allow",
    priority: 100
  },
  {
    name: "AdminDashboardAccess",
    role: "admin",
    resourceType: "dashboard",
    action: "view",
    effect: "allow",
    priority: 100
  },
  {
    name: "AdminGradesAccess",
    role: "admin",
    resourceType: "grades",
    action: "view",
    effect: "allow",
    priority: 100
  }
];

const engine = new AuthorizationEngine(policies);

// --- API Endpoint ---
app.post("/authorize", (req, res) => {
  const { role, resourceType, action, ownerId, trace } = req.body;

  const user: User = {
    id: "u1",
    roles: [role]
  };

  const resource: Resource = {
    id: "r1",
    type: resourceType,
    ownerId: ownerId || "u1"
  };

  const decision = engine.authorize(user, resource, action, {
    trace
  });

  res.json(decision);
});

// --- Start Server ---
app.listen(PORT, () => {
  console.log(`🌐 Web UI running at http://localhost:${PORT}`);
});