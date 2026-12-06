interface Props {
  onOpenProjects: () => void;
  onRefresh: () => void;
}

export function EmptyState({ onOpenProjects, onRefresh }: Props) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <span />
        <span />
        <i />
      </div>
      <h2>Проекты не выбраны</h2>
      <p>Выберите проекты, чтобы увидеть их дорожки на одной шкале.</p>
      <div className="empty-actions">
        <button type="button" className="primary-button" onClick={onOpenProjects}>
          Выбрать проекты
        </button>
        <button type="button" className="ghost-button" onClick={onRefresh}>
          Обновить
        </button>
      </div>
      <small>Выбрано 0 проектов · данные не загружаются</small>
    </div>
  );
}
