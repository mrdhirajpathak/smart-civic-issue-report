export type IssueCategory = 'pothole' | 'garbage' | 'water' | 'infrastructure' | 'other';
export type IssueStatus = 'pending' | 'in-progress' | 'resolved';
export type IssuePriority = 'low' | 'medium' | 'high';

export interface Issue {
  id: string;
  title: string;
  description: string;
  category: IssueCategory;
  location: string;
  status: IssueStatus;
  priority: IssuePriority;
  votes: number;
  createdAt: string;
  updatedAt: string;
  imageUrl?: string;
  authorUid: string;
}

export interface Vote {
  id: string;
  issueId: string;
  userId: string;
  createdAt: string;
}
