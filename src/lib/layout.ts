import type {
  EventItem,
  LayoutMode,
  Participant,
  Project,
  Track,
} from '../api/types';

export interface Row {
  key: string;
  label: string;
  sublabel?: string;
  color: string;
  trackId?: string;
  participantId?: string;
  projectId?: string;
}

export interface Group {
  key: string;
  label: string;
  color: string;
  rows: Row[];
}

export function buildGroups(
  layout: LayoutMode,
  projects: Project[],
  participants: Participant[],
  tracks: Track[],
): Group[] {
  const projectMap = new Map(projects.map((p) => [p.id, p]));
  const sortedTracks = [...tracks].sort(
    (a, b) => a.project_id.localeCompare(b.project_id) || a.position - b.position,
  );

  if (layout === 'projects') {
    return projects
      .map((project) => {
        const rows = sortedTracks
          .filter((t) => t.project_id === project.id)
          .map((t) => ({
            key: `track:${t.id}`,
            label: t.name,
            sublabel: t.participant_id ? 'участник' : 'дорожка',
            color: t.color || project.color,
            trackId: t.id,
            participantId: t.participant_id || undefined,
            projectId: project.id,
          }));
        return { key: `project:${project.id}`, label: project.name, color: project.color, rows };
      })
      .filter((g) => g.rows.length > 0);
  }

  if (layout === 'participants') {
    const groups: Group[] = [];
    for (const participant of participants) {
      const rows: Row[] = [];
      for (const project of projects) {
        if (!participant.project_ids.includes(project.id)) continue;
        const track = sortedTracks.find(
          (t) => t.project_id === project.id && t.participant_id === participant.id,
        );
        if (!track) continue;
        rows.push({
          key: `ptrack:${participant.id}:${track.id}`,
          label: project.name,
          sublabel: 'проект',
          color: project.color,
          trackId: track.id,
          participantId: participant.id,
          projectId: project.id,
        });
      }
      if (rows.length > 0) {
        groups.push({
          key: `participant:${participant.id}`,
          label: participant.name,
          color: participant.color,
          rows,
        });
      }
    }
    const custom = customGroup(sortedTracks, projectMap);
    if (custom) groups.push(custom);
    return groups;
  }

  const groups: Group[] = participants.map((participant) => ({
    key: `overlay:${participant.id}`,
    label: participant.name,
    color: participant.color,
    rows: [
      {
        key: `orow:${participant.id}`,
        label: participant.name,
        sublabel: 'участник',
        color: participant.color,
        participantId: participant.id,
      },
    ],
  }));
  const custom = customGroup(sortedTracks, projectMap);
  if (custom) groups.push(custom);
  return groups;
}

function customGroup(tracks: Track[], projectMap: Map<string, Project>): Group | null {
  const rows = tracks
    .filter((t) => !t.participant_id)
    .map((t) => ({
      key: `ctrack:${t.id}`,
      label: t.name,
      sublabel: projectMap.get(t.project_id)?.name ?? 'дорожка',
      color: t.color,
      trackId: t.id,
      projectId: t.project_id,
    }));
  if (rows.length === 0) return null;
  return { key: 'custom', label: 'Дополнительные дорожки', color: '#8b949e', rows };
}

export function rowsForEvent(layout: LayoutMode, groups: Group[], event: EventItem): Row[] {
  const rows = groups.flatMap((g) => g.rows);
  if (layout === 'overlay') {
    if (event.assignee_ids.length > 0) {
      return rows.filter(
        (r) => r.participantId && event.assignee_ids.includes(r.participantId),
      );
    }
    return rows.filter((r) => r.trackId && event.track_ids.includes(r.trackId));
  }
  return rows.filter((r) => r.trackId && event.track_ids.includes(r.trackId));
}
