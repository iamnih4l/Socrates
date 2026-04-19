const STORAGE_KEY = 'socrates_workspace_state';

export interface WorkspaceState {
  projectDescription: string;
  steps: any[];
  activeStepIndex: number;
  code: string;
}

export function saveWorkspaceState(state: WorkspaceState) {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
}

export function loadWorkspaceState(): WorkspaceState | null {
  if (typeof window !== 'undefined') {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      try {
        return JSON.parse(data);
      } catch (e) {
        console.error("Failed to parse stored state");
        return null;
      }
    }
  }
  return null;
}

export function clearWorkspaceState() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(STORAGE_KEY);
  }
}
