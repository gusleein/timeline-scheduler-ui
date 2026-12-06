import { useEffect, useMemo, useRef } from 'react';
import type {
  EventItem,
  LayoutMode,
  OverlapMode,
  Project,
  TimelineData,
  ZoomMode,
} from '../../api/types';
import { buildGroups, rowsForEvent, type Group, type Row } from '../../lib/layout';
import {
  HOUR,
  buildTicks,
  dayMarkers,
  formatDateLong,
  hoursBetween,
  pxPerHour,
} from '../../lib/time';
import { Bar, type OverlapInterval } from './Bar';

interface Props {
  data: TimelineData;
  layout: LayoutMode;
  overlap: OverlapMode;
  zoom: ZoomMode;
  now: Date;
  focusNowSignal: number;
  onSelect: (event: EventItem) => void;
}

const GROUP_HEIGHT = 30;
const AXIS_HEIGHT = 50;

type Item =
  | { type: 'group'; group: Group }
  | { type: 'row'; group: Group; row: Row };

export function Timeline({ data, layout, overlap, zoom, now, focusNowSignal, onSelect }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const didInitialScroll = useRef(false);
  const from = new Date(data.from);
  const to = new Date(data.to);
  const px = pxPerHour(zoom);
  const totalHours = hoursBetween(from, to);
  const canvasWidth = totalHours * px;

  const isOverlay = layout === 'overlay';
  const rowHeight = isOverlay ? 68 : 56;

  const groups = useMemo(
    () => buildGroups(layout, data.projects, data.participants, data.tracks),
    [layout, data.projects, data.participants, data.tracks],
  );

  const projectLane = useMemo(
    () => new Map(data.projects.map((p, i) => [p.id, Math.min(i, 2)])),
    [data.projects],
  );

  const projectMap = useMemo(
    () => new Map(data.projects.map((p) => [p.id, p])),
    [data.projects],
  );

  const items = useMemo(() => {
    const out: Item[] = [];
    for (const group of groups) {
      out.push({ type: 'group', group });
      for (const row of group.rows) out.push({ type: 'row', group, row });
    }
    return out;
  }, [groups]);

  const placements = useMemo(() => {
    const map = new Map<string, EventItem[]>();
    for (const event of data.events) {
      for (const row of rowsForEvent(layout, groups, event)) {
        const list = map.get(row.key) ?? [];
        list.push(event);
        map.set(row.key, list);
      }
    }
    return map;
  }, [data.events, groups, layout]);

  const overlapIntervals = useMemo(() => {
    const cache = new Map<string, OverlapInterval[]>();
    for (const event of data.events) {
      if (overlap === 'off') {
        cache.set(event.id, []);
        continue;
      }
      const intervals = data.overlaps
        .filter((o) => o.event_ids.includes(event.id))
        .filter((o) => overlap === 'all' || o.shared_assignee_ids.length > 0)
        .map((o) => ({ start: new Date(o.start_at).getTime(), end: new Date(o.end_at).getTime() }))
        .sort((a, b) => a.start - b.start);
      const merged: OverlapInterval[] = [];
      for (const interval of intervals) {
        const last = merged[merged.length - 1];
        if (last && interval.start <= last.end) {
          last.end = Math.max(last.end, interval.end);
        } else {
          merged.push({ ...interval });
        }
      }
      cache.set(event.id, merged);
    }
    return cache;
  }, [data.events, data.overlaps, overlap]);

  const ticks = useMemo(() => buildTicks(from, to, zoom), [from, to, zoom]);
  const days = useMemo(() => dayMarkers(from, to, px), [from, to, px]);

  const nowX = ((now.getTime() - from.getTime()) / HOUR) * px;
  const nowVisible = nowX >= 0 && nowX <= canvasWidth;
  const rowsHeight = items.reduce(
    (sum, item) => sum + (item.type === 'group' ? GROUP_HEIGHT : rowHeight),
    0,
  );
  const canvasHeight = AXIS_HEIGHT + rowsHeight;

  useEffect(() => {
    if (!didInitialScroll.current && scrollRef.current) {
      didInitialScroll.current = true;
      const target = Math.max(0, nowX - scrollRef.current.clientWidth / 2);
      scrollRef.current.scrollLeft = target;
    }
  }, [nowX]);

  useEffect(() => {
    if (focusNowSignal > 0 && scrollRef.current) {
      scrollRef.current.scrollTo({
        left: Math.max(0, nowX - scrollRef.current.clientWidth / 2),
        behavior: 'smooth',
      });
    }
  }, [focusNowSignal, nowX]);

  return (
    <div className="timeline-shell">
      <div className="timeline-main">
        <div className="track-column">
          <div className="track-axis" style={{ height: AXIS_HEIGHT }}>
            <span>{formatDateLong(from)}</span>
          </div>
          {items.map((item) =>
            item.type === 'group' ? (
              <div key={`g:${item.group.key}`} className="track-group" style={{ height: GROUP_HEIGHT }}>
                <span className="group-dot" style={{ background: item.group.color }} />
                <span>{item.group.label}</span>
              </div>
            ) : (
              <div key={`r:${item.row.key}`} className="track-label" style={{ height: rowHeight }}>
                <span className="row-dot" style={{ background: item.row.color }} />
                <span className="row-text">
                  <span>{item.row.label}</span>
                  {item.row.sublabel && <small>{item.row.sublabel}</small>}
                </span>
              </div>
            ),
          )}
        </div>

        <div className="timeline-scroll" ref={scrollRef}>
          <div className="timeline-canvas" style={{ width: canvasWidth, height: canvasHeight }}>
            <div className="axis" style={{ height: AXIS_HEIGHT }}>
              {days.map((day) => (
                <div
                  key={`day:${day.x}`}
                  className={`day-head ${day.weekend ? 'weekend' : ''}`}
                  style={{ left: day.x, width: day.width }}
                >
                  <span>{day.label}</span>
                </div>
              ))}
              {ticks.map((tick) => (
                <div
                  key={`tick:${tick.x}`}
                  className={`tick ${tick.major ? 'major' : ''}`}
                  style={{ left: tick.x }}
                >
                  <span>{tick.label}</span>
                </div>
              ))}
            </div>

            <div className="grid-layer" style={{ top: AXIS_HEIGHT, height: rowsHeight }}>
              {days.map((day) => (
                <div
                  key={`bg:${day.x}`}
                  className={`day-bg ${day.weekend ? 'weekend' : ''}`}
                  style={{ left: day.x, width: day.width }}
                />
              ))}
              {ticks.map((tick) => (
                <div
                  key={`grid:${tick.x}`}
                  className={`grid-line ${tick.major ? 'major' : ''}`}
                  style={{ left: tick.x }}
                />
              ))}
            </div>

            <div className="rows-layer" style={{ top: AXIS_HEIGHT, height: rowsHeight }}>
              {items.map((item) => {
                if (item.type === 'group') {
                  return (
                    <div
                      key={`rg:${item.group.key}`}
                      className="row-group"
                      style={{ height: GROUP_HEIGHT }}
                    />
                  );
                }
                const events = placements.get(item.row.key) ?? [];
                return (
                  <div key={`rr:${item.row.key}`} className="row-strip" style={{ height: rowHeight }}>
                    {events.map((event) => {
                      const start = new Date(event.start_at).getTime();
                      const end = new Date(event.end_at).getTime();
                      const left = ((start - from.getTime()) / HOUR) * px;
                      const width = Math.max(8, ((end - start) / HOUR) * px);
                      if (left > canvasWidth || left + width < 0) return null;
                      const lane = isOverlay
                        ? event.assignee_ids.length === 2
                          ? 3
                          : projectLane.get(event.project_id) ?? 0
                        : 0;
                      return (
                        <Bar
                          key={`${item.row.key}:${event.id}`}
                          event={event}
                          project={projectMap.get(event.project_id)}
                          left={left}
                          width={width}
                          overlaps={overlapIntervals.get(event.id) ?? []}
                          onClick={onSelect}
                          top={isOverlay ? 4 + lane * 16 : undefined}
                          height={isOverlay ? 15 : undefined}
                          compact={isOverlay}
                        />
                      );
                    })}
                  </div>
                );
              })}
            </div>

            {nowVisible && (
              <div className="now-line" style={{ left: nowX, top: 0, height: canvasHeight }}>
                <span>{new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Moscow' }).format(now)}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="legend">
        <span><i className="legend-bar planned" />запланировано</span>
        <span><i className="legend-bar active" />в работе</span>
        <span><i className="legend-bar done" />выполнено</span>
        <span><i className="legend-bar cancelled" />отменено</span>
        <span><i className="legend-bar partial" />частично</span>
        <span><i className="legend-bar shared" />общая задача</span>
        <span><i className="legend-overlap" />пересечение</span>
        <span className="legend-note">UI только отображает; изменения — через API</span>
      </div>
    </div>
  );
}
