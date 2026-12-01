export type GitHubProgressEvent =
  | { type: 'loading-user' }
  | { type: 'loaded-user'; username: string }
  | { type: 'loading-personal-repositories' }
  | { type: 'loaded-personal-repositories'; repositoryCount: number }
  | { type: 'loading-organizations' }
  | { type: 'found-organizations'; organizations: string[] }
  | {
      type: 'loaded-organization-repositories';
      organization: string;
      repositoryCount: number;
      position: number;
      total: number;
    };

export type GitHubProgressCallback = (event: GitHubProgressEvent) => void;
