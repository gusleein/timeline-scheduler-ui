export type Status =
  | 'planned'
  | 'in_progress'
  | 'done'
  | 'cancelled'
  | 'partially_done';

export type LayoutMode = 'projects' | 'participants' | 'overlay';
export type OverlapMode = 'all' | 'member' | 'off';
export type ZoomMode = 'hour' | '6h' | 'day';

export interface Project {
  id: string;
  name: string;
  color: string;
}

export interface Participant {
  id: string;
  name: string;
  color: string;
  project_ids: string[];
}

export interface Track {
  id: string;
  project_id: string;
  name: string;
  color: string;
  participant_id?: string | null;
  position: number;
}

export interface EventItem {
  id: string;
  project_id: string;
  track_ids: string[];
  title: string;
  start_at: string;
  end_at: string;
  assignee_ids: string[];
  status: Status;
  note: string;
  cancelled_at?: string | null;
  moved_from_id?: string | null;
  moved_to_id?: string | null;
  moved_from_at?: string | null;
}

export interface Overlap {
  event_ids: string[];
  start_at: string;
  end_at: string;
  project_ids: string[];
  shared_assignee_ids: string[];
}

export interface TimelineData {
  from: string;
  to: string;
  projects: Project[];
  participants: Participant[];
  tracks: Track[];
  events: EventItem[];
  overlaps: Overlap[];
}

export interface ExportData {
  projects: Project[];
  participants: Participant[];
  tracks: Track[];
  events: EventItem[];
}
