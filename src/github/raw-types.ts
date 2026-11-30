// Shapes of the GitHub REST API responses this tool reads. Every field is
// optional because the responses are not validated until they are normalized.

export type GitHubUser = {
  login?: string;
};

export type GitHubOrganization = {
  login?: string;
};

export type GitHubMembership = {
  role?: string;
  organization?: GitHubOrganization;
};

export type GitHubRepository = {
  id?: number;
  name?: string;
  owner?: { login?: string };
  description?: string | null;
  archived?: boolean;
  private?: boolean;
  visibility?: string;
  html_url?: string;
};
