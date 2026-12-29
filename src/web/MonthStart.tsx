// 한 달 시작일 고르기 — 설치 첫 화면과 설정 '한 달 시작일' 탭에서 같이 씀
import { useState } from 'react';
import { addDays, addMonths, monthOf, monthRange, PERIOD_SLACK, shortDate, startDayIn } from '../shared/dates';
import { api } from './api';
import { DateInput } from './DateInput';

const md = (m: string, d: number) => `${Number(m.slice(5, 7))}/${d}`;

/** 고른 시작일로 '이번 달력 달에 시작하는 기간' 예시: 12/25 ~ 1/24 */
function example(today: string, start: number) {
  const s = today.slice(0, 7);
  const e = addMonths(s, 1);
  const to = addDays(`${e}-${String(startDayIn(e, start)).padStart(2, '0')}`, -1);
  return { range: `${md(s, startDayIn(s, start))} ~ ${md(to.slice(0, 7), Number(to.slice(8)))}`, endName: `${Number(e.slice(5))}월`, startName: `${Number(s.slice(5))}월` };
}

export function MonthStartPicker({ today, start, label, onChange }: { today: string; start: number; label: 'end' | 'start'; onChange: (start: number, label: 'end' | 'start') => void }) {
  const ex = example(today, Math.max(2, start));
  return (
    <div className="ms-pick">
      <div className="ms-row">
        <select className="text sm" value={start} onChange={(e) => onChange(Number(e.target.value), label)}>
          {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <span>일부터 한 달로 셉니다</span>
      </div>
      <div className="muted small">{start === 1 ? '1일~말일. 월급날이 1일이 아니면 월급날에 맞추면 편해요.' : start >= 29 ? `${start}일이 없는 달은 그 달 말일부터 셉니다.` : '1~31일 중에서 고를 수 있어요.'}</div>
      {start !== 1 && (
        <>
          <div className="ms-q">이 기간을 몇 월로 부를까요?</div>
          {(
            [
              ['end', ex.endName, '월급으로 사는 달 이름'],
              ['start', ex.startName, '월급 받은 달 이름'],
            ] as const
          ).map(([k, name, why]) => (
            <button key={k} type="button" className={`ms-opt ${label === k ? 'on' : ''}`} onClick={() => onChange(start, k)}>
              <span className="ms-dot" />
              <b>{name}</b>
              <span className="num">{ex.range}</span>
              <span className="muted small ms-why">{why}</span>
            </button>
          ))}
        </>
      )}
    </div>
  );
}

const mName = (m: string) => `${Number(m.slice(5))}월`;
const days = (a: string, b: string) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000) + 1;
const lastOf = (m: string) => addDays(`${addMonths(m, 1)}-01`, -1);

/** B. 달마다 기간 직접 정하기 — 한 달 기간 바꾸기 창 (홈·설정에서 같이 씀) */
export function MonthPeriodPop({ month, today, onClose, onSaved, onError }: { month: string; today: string; onClose: () => void; onSaved: () => void; onError: (e: unknown) => void }) {
  const cur = monthRange(month);
  const [from, setFrom] = useState(cur.from);
  const [to, setTo] = useState(cur.to);
  const [busy, setBusy] = useState(false);
  const prev = addMonths(month, -1);
  const next = addMonths(month, 1);
  const n = from <= to ? days(from, to) : 0;
  const prevTo = addDays(from, -1);
  const nextFrom = addDays(to, 1);
  const prevR = monthRange(prev);
  const nextR = monthRange(next);
  const side: string[] = [];
  if (prevTo !== prevR.to) side.push(`${mName(prev)} 끝 → ${shortDate(prevTo)} (${shortDate(prevR.from)} ~ ${shortDate(prevTo)})`);
  if (nextFrom !== nextR.from) side.push(`${mName(next)} 시작 → ${shortDate(nextFrom)}`);
  // 지난 달 기간이 바뀌면 그 달 결산 숫자가 다시 계산됨
  const nowM = monthOf(today);
  const past = [prev, month].filter((m) => m < nowM && ((m === prev && prevTo !== prevR.to) || (m === month && (from !== cur.from || to !== cur.to))));
  const changed = from !== cur.from || to !== cur.to;
  async function save() {
    setBusy(true);
    try {
      await api('/month-period', { month, from, to });
      onSaved();
    } catch (e) {
      onError(e);
    } finally {
      setBusy(false);
    }
  }
  const lo = addDays(`${month}-01`, -PERIOD_SLACK);
  const hi = addDays(`${next}-01`, PERIOD_SLACK - 1);
  return (
    <div className="pop-bg" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="card pop mp-pop">
        <h3>{month.slice(0, 4)}년 {mName(month)} 기간</h3>
        <div className="vform">
          <label>시작</label>
          <DateInput className="text" value={from} onChange={setFrom} min={lo} max={addDays(`${month}-01`, PERIOD_SLACK)} />
          <label>끝</label>
          <DateInput className="text" value={to} onChange={setTo} min={from} max={hi} />
        </div>
        <div className="mp-len">{n > 0 ? `${n}일${n % 7 === 0 ? ` · ${n / 7}주` : ''}` : '끝이 시작보다 빨라요'}</div>
        {side.length > 0 && (
          <div className="mp-side">
            함께 바뀌어요
            {side.map((t) => (
              <div key={t}>· {t}</div>
            ))}
          </div>
        )}
        {past.length > 0 && <div className="mp-warn">{past.map(mName).join('·')}은 지난 달이에요. 바꾸면 결산 숫자가 새 기간으로 다시 계산돼요. 적어 둔 거래는 그대로예요.</div>}
        <div className="row pop-actions" style={{ marginTop: 14 }}>
          <button className="btn main" disabled={!changed || n <= 0 || busy} onClick={save}>
            {past.length > 0 ? '그래도 저장' : '저장'}
          </button>
          <button className="btn" onClick={onClose}>
            취소
          </button>
          <span className="spacer" />
          <button className="btn" onClick={() => (setFrom(`${month}-01`), setTo(lastOf(month)))}>
            1일~말일로 되돌리기
          </button>
        </div>
      </div>
    </div>
  );
}
