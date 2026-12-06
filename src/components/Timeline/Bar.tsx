import type { CSSProperties } from 'react';
import type { EventItem, Project } from '../../api/types';
import { HOUR, formatTime } from '../../lib/time';

export interface OverlapInterval {
  start: number;
  end: number;
}

interface Props {
  event: EventItem;
  project?: Project;
  left: number;
  width: number;
  overlaps: OverlapInterval[];
  onClick: (event: EventItem) => void;
  top?: number;
  height?: number;
  compact?: boolean;
}

const SHARED_COLOR = '#a371f7';
const CANCELLED_COLOR = '#f85149';

export function Bar({ event, project, left, width, overlaps, onClick, top, height, compact }: Props) {
  const shared = event.assignee_ids.length === 2;
  const color = event.status === 'cancelled' ? CANCELLED_COLOR : shared ? SHARED_COLOR : project?.color || '#58a6ff';
  const background =
    event.status === 'in_progress'
      ? color
      : event.status === 'planned'
        ? `${color}10`
        : event.status === 'cancelled'
          ? `${color}12`
          : `${color}30`;
  const textColor = event.status === 'in_progress' ? '#0d1117' : '#d7dee7';

  const style: CSSProperties & Record<string, string | number> = {
    left,
    width,
    background,
    borderColor: color,
    color: textColor,
    '--event-color': color,
    ...(top !== undefined ? { top } : {}),
    ...(height !== undefined ? { height } : {}),
  };

  const movedAt = event.moved_from_at ? new Date(event.moved_from_at).getTime() : null;
  const start = new Date(event.start_at).getTime();
  const end = new Date(event.end_at).getTime();
  const hatchLeft =
    event.status === 'partially_done' && movedAt !== null
      ? Math.max(0, ((movedAt - start) / HOUR) * (width / ((end - start) / HOUR)))
      : null;

  return (
    <button
      type="button"
      className={`event-bar status-${event.status}${shared ? ' shared' : ''}${compact ? ' compact' : ''}`}
      style={style}
      onClick={() => onClick(event)}
      title={`${event.title} · ${formatTime(new Date(event.start_at))}–${formatTime(new Date(event.end_at))}`}
    >
      <span className="event-title">{event.title}</span>
      {event.status === 'done' && <span className="event-check">✓</span>}
      {event.status === 'partially_done' && !compact && width > 130 && <span className="event-partial">частично</span>}
      {hatchLeft !== null && (
        <span className="event-hatch" style={{ left: hatchLeft, right: 0 }} />
      )}
      {event.status === 'cancelled' && <span className="event-strike" />}
      {overlaps.map((segment, i) => {
        const segLeft = ((segment.start - start) / HOUR) * (width / ((end - start) / HOUR));
        const segWidth = ((segment.end - segment.start) / HOUR) * (width / ((end - start) / HOUR));
        return (
          <span
            key={i}
            className="event-overlap"
            style={{ left: Math.max(0, segLeft), width: Math.max(0, segWidth) }}
          />
        );
      })}
    </button>
  );
}
