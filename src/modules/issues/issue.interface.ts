export interface IIssue {
  title: string;
  description: string;
  type: "bug" | "feature_request";
  status: "open" | "in_progress" | "resolved";
}

export interface IUpdateIssue {
  title: string;
  description: string;
  type: "bug" | "feature_request";
}

export interface IIssueFilter {
  sort?: "newest" | "oldest";
  type?: "bug" | "feature_request";
  status?: "open" | "in_progress" | "resolved";
}

export interface IIssueResponse {
  id: number;
  title: string;
  description: string;
  type: string;
  status: string;
  reporter: {
    id: number;
    name: string;
    role: string;
  };
  created_at: Date;
  updated_at: Date;
}
