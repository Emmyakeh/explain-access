export interface Policy {
  name: string;
  role: string;
  resourceType: string;
  action: string;

  effect: "allow" | "deny";
  priority: number;

  condition?: (context: {
    userId: string;
    resourceOwnerId?: string;
  }) => boolean;
}

export {};
