import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from './api/client';
import type { EventItem, ExportData, Project } from './api/types';
import { EmptyState } from './components/EmptyState/EmptyState';
import { EventCard } from './components/EventCard/EventCard';
import { Header } from './components/Header/Header';
import { ProjectPicker } from './components/ProjectPicker/ProjectPicker';
import { Timeline } from './components/Timeline/Timeline';
import { useNow } from './hooks/useNow';
import { useTimelineData } from './hooks/useTimelineData';
import { useViewState } from './hooks/useViewState';

export default function App() {
  const { state, update, setProjects } = useViewState();
  const [projects, setProjectList] = useState<Project[]>([]);
  const [exportData, setExportData] = useState<ExportData | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [focusNowSignal, setFocusNowSignal] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const now = useNow();

  const loadProjects = useCallback(async () => {
    try {
      const list = await api.projects();
      setProjectList(list);
      setLoadError(null);
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : 'Не удалось загрузить проекты');
    }
  }, []);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  useEffect(() => {
    if (!state.hasProjectsParam && state.projectIds.length === 0 && projects.length > 0) {
      setProjects(projects.slice(0, 2).map((p) => p.id));
    }
  }, [projects, state.hasProjectsParam, state.projectIds.length, setProjects]);

  const loadExport = useCallback(async () => {
    try {
      const data = await api.exportData();
      setExportData(data);
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : 'Не удалось загрузить проекты');
    }
  }, []);

  const openPicker = () => {
    setPickerOpen(true);
    void loadExport();
  };

  const selectedProjects = useMemo(
    () => state.projectIds.map((id) => projects.find((p) => p.id === id)).filter((p): p is Project => Boolean(p)),
    [projects, state.projectIds],
  );

  const { data, loading, error } = useTimelineData(
    state.projectIds,
    state.from,
    state.to,
    refreshKey,
  );

  const refresh = () => {
    setRefreshKey((v) => v + 1);
    void loadProjects();
  };

  const openEvent = (event: EventItem) => setSelectedEvent(event);

  return (
    <div className="app">
      <Header
        selectedProjects={selectedProjects}
        layout={state.layout}
        overlap={state.overlap}
        zoom={state.zoom}
        from={state.from}
        to={state.to}
        loading={loading}
        onOpenProjects={openPicker}
        onLayout={(layout) => update({ layout })}
        onOverlap={(overlap) => update({ overlap })}
        onZoom={(zoom) => update({ zoom })}
        onNow={() => setFocusNowSignal((v) => v + 1)}
        onRefresh={refresh}
      />

      {(loadError || error) && <div className="error-banner">{loadError || error}</div>}

      <main className="app-main">
        {state.projectIds.length === 0 ? (
          <EmptyState onOpenProjects={openPicker} onRefresh={refresh} />
        ) : data ? (
          <Timeline
            data={data}
            layout={state.layout}
            overlap={state.overlap}
            zoom={state.zoom}
            now={now}
            focusNowSignal={focusNowSignal}
            onSelect={openEvent}
          />
        ) : (
          <div className="loading-state">{error ? 'Ошибка загрузки' : 'Загрузка таймлайна…'}</div>
        )}
      </main>

      {selectedEvent && data && (
        <EventCard
          event={selectedEvent}
          events={data.events}
          projects={data.projects}
          tracks={data.tracks}
          participants={data.participants}
          onClose={() => setSelectedEvent(null)}
          onOpenEvent={setSelectedEvent}
        />
      )}

      <ProjectPicker
        open={pickerOpen}
        data={exportData}
        selected={state.projectIds}
        onApply={(ids) => {
          setProjects(ids);
          setPickerOpen(false);
        }}
        onClose={() => setPickerOpen(false)}
      />
    </div>
  );
}
