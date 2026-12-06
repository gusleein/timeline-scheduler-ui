import { useEffect, useState } from 'react';
import type { ExportData } from '../../api/types';

interface Props {
  open: boolean;
  data: ExportData | null;
  selected: string[];
  onApply: (ids: string[]) => void;
  onClose: () => void;
}

export function ProjectPicker({ open, data, selected, onApply, onClose }: Props) {
  const [draft, setDraft] = useState<string[]>(selected);

  useEffect(() => {
    if (open) setDraft(selected);
  }, [open, selected]);

  if (!open) return null;

  const toggle = (id: string) => {
    setDraft((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal" onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-head">
          <div>
            <h2>Проекты</h2>
            <p>Выберите проекты, чтобы увидеть их на одной шкале.</p>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Закрыть">
            ×
          </button>
        </div>

        {!data && <div className="modal-empty">Загрузка…</div>}

        {data && (
          <div className="project-list">
            {data.projects.map((project) => {
              const checked = draft.includes(project.id);
              const tracks = data.tracks.filter((t) => t.project_id === project.id);
              const participants = data.participants.filter((p) =>
                p.project_ids.includes(project.id),
              );
              return (
                <label key={project.id} className={`project-row ${checked ? 'checked' : ''}`}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggle(project.id)}
                    style={{ accentColor: project.color }}
                  />
                  <span className="project-color" style={{ background: project.color }} />
                  <span className="project-info">
                    <strong>{project.name}</strong>
                    <small>
                      {tracks.length} дорожек · {participants.length} участников
                    </small>
                  </span>
                  <span className="project-chips">
                    {tracks.slice(0, 4).map((t) => (
                      <i key={t.id}>{t.name}</i>
                    ))}
                  </span>
                </label>
              );
            })}
          </div>
        )}

        <div className="modal-foot">
          <span className="muted">Выбрано {draft.length} из {data?.projects.length ?? 0}</span>
          <div className="modal-actions">
            <button type="button" className="ghost-button" onClick={() => setDraft([])}>
              Сбросить
            </button>
            <button type="button" className="primary-button" onClick={() => onApply(draft)}>
              Применить
            </button>
          </div>
        </div>
        <p className="modal-note">UI только отображает. Проекты и дорожки создаются через API.</p>
      </div>
    </div>
  );
}
