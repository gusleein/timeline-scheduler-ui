import type { LayoutMode, OverlapMode, Project, ZoomMode } from '../../api/types';
import { formatRange } from '../../lib/time';
import { Segmented } from '../Segmented';

interface Props {
  selectedProjects: Project[];
  layout: LayoutMode;
  overlap: OverlapMode;
  zoom: ZoomMode;
  from: Date;
  to: Date;
  loading: boolean;
  onOpenProjects: () => void;
  onLayout: (value: LayoutMode) => void;
  onOverlap: (value: OverlapMode) => void;
  onZoom: (value: ZoomMode) => void;
  onNow: () => void;
  onRefresh: () => void;
}

export function Header({
  selectedProjects,
  layout,
  overlap,
  zoom,
  from,
  to,
  loading,
  onOpenProjects,
  onLayout,
  onOverlap,
  onZoom,
  onNow,
  onRefresh,
}: Props) {
  return (
    <header className="app-header">
      <div className="header-main">
        <div className="brand">
          <span className="brand-mark">T</span>
          <span className="brand-name">Timeline</span>
        </div>
        <button type="button" className="project-button" onClick={onOpenProjects}>
          <span className="project-dots">
            {selectedProjects.slice(0, 3).map((p) => (
              <span key={p.id} className="dot" style={{ background: p.color }} />
            ))}
          </span>
          <span>
            {selectedProjects.length === 0
              ? 'Проекты'
              : selectedProjects.map((p) => p.name).join(' + ')}
          </span>
          <span className="chevron">▾</span>
        </button>
        <span className="date-range">{formatRange(from, to)}</span>
        <button type="button" className="ghost-button now-button" onClick={onNow}>
          Сейчас
        </button>
        {loading && <span className="loading-dot">обновляется…</span>}
      </div>

      <div className="header-controls">
        <Segmented
          label="Раскладка"
          value={layout}
          onChange={onLayout}
          options={[
            { value: 'projects', label: 'По проектам' },
            { value: 'participants', label: 'По участникам' },
            { value: 'overlay', label: 'Наложение' },
          ]}
        />
        <Segmented
          label="Пересечения"
          value={overlap}
          onChange={onOverlap}
          tone="orange"
          options={[
            { value: 'all', label: 'Все' },
            { value: 'member', label: 'По участнику' },
            { value: 'off', label: 'Выкл' },
          ]}
        />
        <Segmented
          label="Масштаб"
          value={zoom}
          onChange={onZoom}
          options={[
            { value: 'hour', label: 'Час' },
            { value: '6h', label: '6 ч' },
            { value: 'day', label: 'День' },
          ]}
        />
        <button type="button" className="icon-button" onClick={onRefresh} title="Обновить">
          ⟳
        </button>
      </div>
    </header>
  );
}
