import { Policy } from "../models/Policy";
import { User } from "../models/User";
import { Resource } from "../models/Resource";
import { performance } from "perf_hooks";

export interface AuthorizationOptions {
  trace?: boolean;
}

export interface AuthorizationMetrics {
  totalPolicies: number;
  matchedRole: number;
  matchedResource: number;
  matchedAction: number;
  conditionPassed: number;
  evaluationTimeMs: number;
}

export interface AuthorizationDecision {
  allowed: boolean;
  explanation: string[];
  metrics: AuthorizationMetrics;
}

export class AuthorizationEngine {
  constructor(private policies: Policy[]) {}

  authorize(
    user: User,
    resource: Resource,
    action: string,
    options?: AuthorizationOptions
  ): AuthorizationDecision {
    const startTime = performance.now();
    const explanation: string[] = [];
    const trace = options?.trace ?? false;

    if (trace) explanation.push("Starting authorization process...");

    const totalPolicies = this.policies.length;

    // STEP 1 — Role Match
    const roleMatched = this.policies.filter(policy =>
      user.roles.includes(policy.role)
    );

    if (trace)
      explanation.push(
        `Step 1: Role filtering → ${roleMatched.length} policies matched`
      );

    // STEP 2 — Resource Match
    const resourceMatched = roleMatched.filter(
      policy => policy.resourceType === resource.type
    );

    if (trace)
      explanation.push(
        `Step 2: Resource filtering → ${resourceMatched.length} policies matched`
      );

    // STEP 3 — Action Match
    const actionMatched = resourceMatched.filter(
      policy => policy.action === action
    );

    if (trace)
      explanation.push(
        `Step 3: Action filtering → ${actionMatched.length} policies matched`
      );

    // STEP 4 — Condition Evaluation
    const conditionPassed = actionMatched.filter(policy => {
      if (!policy.condition) return true;

      const result = policy.condition({
        userId: user.id,
        resourceOwnerId: (resource as any).ownerId,
      });

      if (trace) {
        explanation.push(
          `Evaluating condition for ${policy.name}: ${result ? "PASSED" : "FAILED"}`
        );
      }

      return result;
    });

    if (trace)
      explanation.push(
        `Step 4: Condition evaluation → ${conditionPassed.length} policies passed`
      );

    // DEFAULT DENY if no policy passed
    if (conditionPassed.length === 0) {
      explanation.push("No applicable policies found → DENY by default");
      const endTime = performance.now();

      return {
        allowed: false,
        explanation,
        metrics: {
          totalPolicies,
          matchedRole: roleMatched.length,
          matchedResource: resourceMatched.length,
          matchedAction: actionMatched.length,
          conditionPassed: conditionPassed.length,
          evaluationTimeMs: Number((endTime - startTime).toFixed(3)),
        },
      };
    }

    // STEP 5 — Priority Sort
    // Higher priority first. Deny policies take precedence over allow if same priority
    const sorted = conditionPassed.sort((a, b) => {
      if (b.priority === a.priority) {
        if (a.effect === "deny") return -1;
        if (b.effect === "deny") return 1;
        return 0;
      }
      return b.priority - a.priority;
    });

    const selectedPolicy = sorted[0];

    if (trace)
      explanation.push(
        `Step 5: Priority resolution → Selected ${selectedPolicy.name} (priority ${selectedPolicy.priority}, effect ${selectedPolicy.effect})`
      );

    const allowed = selectedPolicy.effect === "allow";

    explanation.push(
      `Final Decision: ${allowed ? "ALLOW" : "DENY"} (based on ${selectedPolicy.name})`
    );

    const endTime = performance.now();

    return {
      allowed,
      explanation,
      metrics: {
        totalPolicies,
        matchedRole: roleMatched.length,
        matchedResource: resourceMatched.length,
        matchedAction: actionMatched.length,
        conditionPassed: conditionPassed.length,
        evaluationTimeMs: Number((endTime - startTime).toFixed(3)),
      },
    };
  }
}

// Only for browser global
if (typeof window !== "undefined") {
  (window as any).AuthorizationEngine = AuthorizationEngine;
}