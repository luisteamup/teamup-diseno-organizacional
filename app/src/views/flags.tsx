import { useSyncExternalStore } from 'react';
import { PROFILES, SUCCESSION } from '../data';
import { Badge } from '../ds/Badge';
import { EMP_BY_NAME, fitOf, readyLabel } from '../lib/talent';

/** Marcas editables por puesto: criticidad, reemplazo y preparación de relevo. */
export interface Flags { crit: string; repl: string; ready: string }
const EMPTY: Flags = { crit: 'Sin evaluar', repl: 'Sin evaluar', ready: 'Sin evaluar' };
export const OPTIONS: [keyof Flags, string, string[]][] = [
  ['crit', 'Criticidad', ['Sin evaluar', 'Alta', 'Media', 'Baja']],
  ['repl', 'Reemplazo', ['Sin evaluar', 'Con candidato', 'En búsqueda', 'Sin reemplazo', 'Vacante']],
  ['ready', 'Relevo listo', ['Sin evaluar', 'Lista ahora', '1 a 2 años', '3+ años']],
];

/** Punto de partida: lo que ya se sabe de las posiciones clave evaluadas. */
const seed = (id: string): Flags => {
  const sp = SUCCESSION.find((r) => r.position === id || (id.startsWith('Sucursal ') && r.position === 'Gerente de sucursal · ' + id.slice(9)) || (id.startsWith('Gerencia zona') && r.role === 'Gerente de zona' && r.position.endsWith(id.slice(14))));
  if (!sp) return EMPTY;
  const best = Math.max(...sp.successors.map((n) => fitOf(EMP_BY_NAME[n].scores, PROFILES[sp.role])));
  return { crit: 'Sin evaluar', repl: sp.incumbent ? 'Con candidato' : 'Vacante', ready: readyLabel(best) };
};

const KEY = 'teamup-flags-v1';
let data: Record<string, Flags> = {};
try { data = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { /* sin almacenamiento */ }
let version = 0;
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export function useFlags() {
  useSyncExternalStore(subscribe, () => version);
  return {
    get: (id: string): Flags => data[id] ?? seed(id),
    set: (id: string, patch: Partial<Flags>) => {
      data = { ...data, [id]: { ...(data[id] ?? seed(id)), ...patch } };
      version++;
      try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* sin almacenamiento */ }
      listeners.forEach((l) => l());
    },
  };
}

export function FlagBadges({ f }: { f: Flags }) {
  const vacant = f.repl === 'Vacante' || f.repl === 'Sin reemplazo' || f.repl === 'En búsqueda';
  if (f.crit !== 'Alta' && !vacant) return null;
  return (
    <span style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
      {f.crit === 'Alta' && <Badge tone="danger" size="sm">Crítico</Badge>}
      {vacant && <Badge tone="warning" size="sm">{f.repl}</Badge>}
    </span>
  );
}

export function FlagEditor({ id, compact = false }: { id: string; compact?: boolean }) {
  const flags = useFlags();
  const f = flags.get(id);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: compact ? 4 : 8, marginTop: compact ? 6 : 0 }}>
      {OPTIONS.map(([k, label, opts]) => (
        <label key={k} style={{ display: 'flex', flexDirection: compact ? 'column' : 'row', alignItems: compact ? 'stretch' : 'center', justifyContent: 'space-between', gap: compact ? 1 : 8, fontSize: compact ? 11 : 13, color: 'var(--tu-grey-600)' }}>
          <span>{label}</span>
          <select
            value={f[k]}
            onChange={(ev) => flags.set(id, { [k]: ev.target.value })}
            style={{ fontFamily: 'inherit', fontSize: compact ? 12 : 13, padding: '4px 6px', borderRadius: 8, border: '1px solid var(--tu-grey-300)', background: '#fff', color: 'var(--tu-navy-600)', minWidth: 0, width: compact ? '100%' : 180 }}
          >
            {opts.map((o) => <option key={o}>{o}</option>)}
          </select>
        </label>
      ))}
    </div>
  );
}
