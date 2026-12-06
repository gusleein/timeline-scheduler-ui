import type { EventItem, Participant, Project, Track } from '../../api/types';
import { formatDateTime, formatDuration, formatTime, statusLabel } from '../../lib/time';

interface Props {
  event: EventItem;
  events: EventItem[];
  projects: Project[];
  tracks: Track[];
  participants: Participant[];
  onClose: () => void;
  onOpenEvent: (event: EventItem) => void;
}

export function EventCard({ event, events, projects, tracks, participants, onClose, onOpenEvent }: Props) {
  const project = projects.find((p) => p.id === event.project_id);
  const eventTracks = event.track_ids
    .map((id) => tracks.find((t) => t.id === id))
    .filter((t): t is Track => Boolean(t));
  const assignees = event.assignee_ids
    .map((id) => participants.find((p) => p.id === id))
    .filter((p): p is Participant => Boolean(p));
  const linkedFrom = event.moved_from_id
    ? events.find((e) => e.id === event.moved_from_id)
    : undefined;
  const linkedTo = event.moved_to_id ? events.find((e) => e.id === event.moved_to_id) : undefined;

  return (
    <div className="drawer-backdrop" onMouseDown={onClose}>
      <aside className="event-card" onMouseDown={(e) => e.stopPropagation()}>
        <header className="card-head">
          <span>Событие</span>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Закрыть">
            ×
          </button>
        </header>

        <div className="card-body">
          <h2>{event.title}</h2>
          <div className="card-badges">
            {project && <span className="badge" style={{ borderColor: project.color, color: project.color }}>{project.name}</span>}
            <span className={`badge status-badge status-${event.status}`}>{statusLabel(event.status)}</span>
            {event.assignee_ids.length === 2 && <span className="badge shared-badge">общая задача</span>}
          </div>

          <dl className="card-fields">
            <div>
              <dt>Дорожки</dt>
              <dd>{eventTracks.length > 0 ? eventTracks.map((t) => t.name).join(' · ') : '—'}</dd>
            </div>
            <div>
              <dt>Исполнители</dt>
              <dd>{assignees.length > 0 ? assignees.map((p) => p.name).join(', ') : '—'}</dd>
            </div>
            <div>
              <dt>Начало</dt>
              <dd>{formatDateTime(new Date(event.start_at))}</dd>
            </div>
            <div>
              <dt>Конец</dt>
              <dd>{formatDateTime(new Date(event.end_at))}</dd>
            </div>
            <div>
              <dt>Длительность</dt>
              <dd>{formatDuration(new Date(event.start_at), new Date(event.end_at))}</dd>
            </div>
            <div>
              <dt>Заметка</dt>
              <dd>{event.note || '—'}</dd>
            </div>
          </dl>

          {(event.moved_from_id || event.moved_to_id || event.moved_from_at) && (
            <section className="move-block">
              <h3>Перенос</h3>
              {event.moved_from_at && (
                <p className="orange">Отрезано с {formatDateTime(new Date(event.moved_from_at))}</p>
              )}
              {linkedFrom && (
                <button type="button" className="link-button" onClick={() => onOpenEvent(linkedFrom)}>
                  Исходное событие: {linkedFrom.title} →
                </button>
              )}
              {event.moved_from_id && !linkedFrom && (
                <p className="muted">Исходное событие: {event.moved_from_id}</p>
              )}
              {linkedTo && (
                <button type="button" className="link-button" onClick={() => onOpenEvent(linkedTo)}>
                  Перенесённое событие: {formatDateTime(new Date(linkedTo.start_at))}–{formatTime(new Date(linkedTo.end_at))} →
                </button>
              )}
              {event.moved_to_id && !linkedTo && (
                <p className="muted">Перенесённое событие: {event.moved_to_id}</p>
              )}
              <p className="muted small">Связь двусторонняя</p>
            </section>
          )}

          <section className="card-history">
            <h3>История</h3>
            <p className="muted small">ID: {event.id}</p>
            <p className="muted small">Изменения — только через API (POST).</p>
          </section>
        </div>

        <footer className="card-foot">
          <button type="button" className="ghost-button" onClick={onClose}>
            Закрыть
          </button>
        </footer>
      </aside>
    </div>
  );
}
