import { useState } from 'react';
import { AUTOMATIONS, DEPTS } from '../data';
import { KpiCard, KpiGrid } from '../components/KpiCard';
import { card, cardTitle, h1, h1Strong, lead } from '../components/styles';
import { revealT, rv } from '../lib/anim';
import { useMobile } from '../lib/useMobile';
import { EMPS } from '../lib/talent';
import { useApp } from '../state/store';

type Status = 'Pendiente' | 'En curso' | 'Resuelto';
interface Item { id: string; title: string; detail: string; owner: string }
const STATUSES: Status[] = ['Pendiente', 'En curso', 'Resuelto'];
const COLOR: Record<Status, string> = { 'Pendiente': 'var(--tu-grey-500)', 'En curso': 'var(--tu-warning)', 'Resuelto': 'var(--tu-success)' };

const GROUPS: { name: string; items: Item[] }[] = [
  { name: 'Duplicidades', items: [
    { id: 'dup-piso', title: 'Separar o unificar Jefe(a) de piso y Supervisor(a) de turno', detail: 'Comparten 70% de sus responsabilidades en 4 de 6 sucursales.', owner: 'Marisol Quintero' },
  ] },
  { name: 'Cambios de organigrama', items: [
    { id: 'org-ops', title: 'Integrar la Dirección de operaciones', detail: 'Operaciones, almacén y CEDIS y mantenimiento bajo una dirección.', owner: 'Marisol Quintero' },
    { id: 'org-zonas', title: 'Crear dos gerencias de zona', detail: 'Zona norte y zona sur para agrupar sucursales.', owner: 'Marisol Quintero' },
    { id: 'org-daf', title: 'Ampliar la Dirección de administración y finanzas', detail: 'Suma compras y sistemas.', owner: 'Héctor Valenzuela' },
    { id: 'org-dch', title: 'Abrir la Dirección de capital humano', detail: 'Nómina, atracción, desarrollo y relaciones laborales.', owner: 'Lucía Moreno' },
  ] },
  { name: 'Planes de 90 días · Operaciones', items: EMPS.filter((x) => x.dept === 'ops' && x.status !== 'Cumple').map((x) => ({ id: 'plan-' + x.name, title: x.name + ' · ' + x.role, detail: x.site + ' · cumple ' + x.perf + '%' + (x.kpi ? ' · indicador: ' + x.kpi : ''), owner: x.mentor || 'Por asignar' })) },
  { name: 'Asistentes IA', items: AUTOMATIONS.map((a) => ({ id: 'ai-' + a.activity, title: a.assistant, detail: a.activity, owner: 'Por asignar' })) },
];
const ALL = GROUPS.flatMap((g) => g.items);

const KEY = 'teamup-seguimiento-v1';
const load = (): Record<string, Status> => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };

export function Seguimiento() {
  const s = useApp();
  const mobile = useMobile();
  const on = s.entered;
  const [state, setState] = useState(load);
  const of = (id: string): Status => state[id] ?? 'Pendiente';
  const setStatus = (id: string, v: Status) => {
    const next = { ...state, [id]: v };
    setState(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* sin almacenamiento */ }
  };
  const done = ALL.filter((i) => of(i.id) === 'Resuelto').length;
  const doing = ALL.filter((i) => of(i.id) === 'En curso').length;
  const ops = DEPTS.find((d) => d.id === 'ops')!;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, transition: revealT(), ...rv(on) }}>
        <h1 style={mobile ? { ...h1, fontSize: 26 } : h1}>Del diagnóstico a <strong style={h1Strong}>cambios resueltos</strong>.</h1>
        <p style={lead()}>Actualiza el estado de cada duplicidad, cambio de estructura y plan. Lo que marques se guarda en este navegador.</p>
      </div>
      <KpiGrid>
        <KpiCard on={on} index={0} value={Math.round((done / ALL.length) * 100) + '%'} label="Avance del plan" note={done + ' de ' + ALL.length + ' acciones resueltas'} />
        <KpiCard on={on} index={1} value={String(doing)} label="En curso" note={(ALL.length - done - doing) + ' pendientes'} valueColor="var(--tu-warning)" />
        <KpiCard on={on} index={2} value={String(GROUPS[0].items.filter((i) => of(i.id) !== 'Resuelto').length)} label="Duplicidades abiertas" note="Piso de venta" valueColor="var(--tu-danger)" />
        <KpiCard on={on} index={3} value={ops.perf + '%'} label="Cumplimiento de Operaciones" note="Línea base, septiembre 2026 · meta 80%" />
      </KpiGrid>
      {GROUPS.map((g) => {
        const n = g.items.filter((i) => of(i.id) === 'Resuelto').length;
        return (
          <div key={g.name} style={{ ...card(16), overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--tu-grey-200)', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <span style={cardTitle}>{g.name}</span>
              <span style={{ flex: 1 }} />
              <div style={{ width: 120, height: 6, borderRadius: 999, background: 'var(--tu-grey-100)', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: (n / g.items.length) * 100 + '%', background: 'var(--tu-success)', transition: 'width 300ms' }} />
              </div>
              <span style={{ fontSize: 12, color: 'var(--tu-grey-500)' }}>{n}/{g.items.length}</span>
            </div>
            {g.items.map((i) => (
              <div key={i.id} style={{ padding: '12px 20px', borderBottom: '1px solid var(--tu-grey-100)', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <div style={{ flex: '1 1 260px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--tu-navy-600)' }}>{i.title}</span>
                  <span style={{ fontSize: 12, color: 'var(--tu-grey-500)' }}>{i.detail}</span>
                </div>
                <span style={{ flex: '0 0 170px', fontSize: 13, color: 'var(--tu-grey-600)' }}>{i.owner}</span>
                <select
                  aria-label={'Estado de ' + i.title}
                  value={of(i.id)}
                  onChange={(ev) => setStatus(i.id, ev.target.value as Status)}
                  style={{ fontFamily: 'inherit', fontSize: 13, fontWeight: 600, padding: '6px 8px', borderRadius: 8, border: '1px solid var(--tu-grey-300)', background: '#fff', color: COLOR[of(i.id)], minHeight: 36, width: 128 }}
                >
                  {STATUSES.map((x) => <option key={x}>{x}</option>)}
                </select>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
