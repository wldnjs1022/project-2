import { CalendarDays, Check, FileOutput, Search } from 'lucide-react'
import { DATE_RANGES, REPORT_TYPES, SOURCES } from '../state/reportState'

export function ReportForm({ state, onChange, onGenerate }) {
  const toggleSource = (id) => onChange({ sources: state.sources.includes(id) ? state.sources.filter((source) => source !== id) : [...state.sources, id] })

  return (
    <section className="panel form-panel">
      <div className="section-heading"><div className="step">01</div><div><h2>자료와 형식 설정</h2><p>검색할 주제와 보고서의 기본 구조를 선택하세요.</p></div></div>
      <label className="field-label" htmlFor="query">키워드 또는 기사 본문 <span>필수</span></label>
      <div className="textarea-wrap"><Search size={18} /><textarea id="query" value={state.query} onChange={(event) => onChange({ query: event.target.value })} placeholder="예: 전기차 배터리 공급망 이슈 또는 뉴스 기사 본문을 입력하세요." /><div className="char-count">{state.query.length} / 2,000</div></div>

      <fieldset><legend><FileOutput size={16} /> 보고서 유형</legend><div className="type-grid">{REPORT_TYPES.map((type) => <button type="button" key={type.id} className={`type-card ${state.reportType === type.id ? 'selected' : ''}`} onClick={() => onChange({ reportType: type.id })}><span className="radio"><span /></span><span><b>{type.label}</b><small>{type.description}</small></span>{state.reportType === type.id && <Check className="check" size={17} />}</button>)}</div></fieldset>

      <fieldset><legend><CalendarDays size={16} /> 검색 기간</legend><div className="range-row">{DATE_RANGES.map((range) => <button type="button" key={range.id} className={`range-chip ${state.dateRange === range.id ? 'selected' : ''}`} onClick={() => onChange({ dateRange: range.id })}>{range.label}</button>)}</div></fieldset>

      <fieldset><legend><Search size={16} /> 검색 소스 <em>{state.sources.length}개 선택</em></legend><div className="source-grid">{SOURCES.map((source) => <label className="source-item" key={source.id}><input type="checkbox" checked={state.sources.includes(source.id)} onChange={() => toggleSource(source.id)} /><span className="custom-check">{state.sources.includes(source.id) && <Check size={13} />}</span>{source.label}</label>)}</div></fieldset>
      <button type="button" className="generate-btn" onClick={onGenerate}><SparklesIcon /> 보고서 초안 생성하기 <span>⌘ ↵</span></button>
      <p className="helper">현재는 예시 결과가 표시됩니다. 추후 검색·생성 API를 연결할 수 있습니다.</p>
    </section>
  )
}

function SparklesIcon() { return <span className="button-icon">✦</span> }
