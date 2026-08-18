import { useEffect, useState } from 'react'
import { Header } from './components/Header'
import { ApiKeySettings } from './components/ApiKeySettings'
import { ApiSearchResults } from './components/ApiSearchResults'
import { TemplateUpload } from './components/TemplateUpload'
import { ReportForm } from './components/ReportForm'
import { ReportResult } from './components/ReportResult'
import { createExampleReport, initialReportState } from './state/reportState'
import { clearSessionApiKeys, emptyApiKeys, hasNonAscii, loadSessionApiKeys, saveSessionApiKeys } from './state/apiKeyStorage'

export function App() {
  const [state, setState] = useState(initialReportState)
  const [apiKeys, setApiKeys] = useState(emptyApiKeys)
  const [keyStatus, setKeyStatus] = useState('idle')
  const [keyError, setKeyError] = useState('')
  const [report, setReport] = useState(null)
  const [liveSearch, setLiveSearch] = useState(null)
  const [searchLoading, setSearchLoading] = useState(false)
  const [template, setTemplate] = useState(null)
  const [templateLoading, setTemplateLoading] = useState(false)
  const [templateError, setTemplateError] = useState('')
  useEffect(() => setApiKeys(loadSessionApiKeys()), [])
  const updateState = (changes) => setState((current) => ({ ...current, ...changes }))
  const updateApiKey = (provider, value) => { setApiKeys((current) => ({ ...current, [provider]: value })); setKeyStatus('idle'); setKeyError('') }
  const validateApiKeys = () => { if (hasNonAscii(apiKeys.openai) || hasNonAscii(apiKeys.gemini)) { setKeyError('API 키에 한글 등 비ASCII 문자가 포함되어 있습니다. 발급받은 키를 그대로 다시 입력해주세요.'); return false } return true }
  const saveKeys = () => { if (!apiKeys.openai.trim() && !apiKeys.gemini.trim()) { setKeyError('OpenAI 또는 Gemini API 키를 하나 이상 입력해주세요.'); setKeyStatus('idle'); return } if (!validateApiKeys()) { setKeyStatus('idle'); return } saveSessionApiKeys(apiKeys); setKeyError(''); setKeyStatus('saved') }
  const clearKeys = () => { clearSessionApiKeys(); setApiKeys(emptyApiKeys); setKeyStatus('idle'); setKeyError('세션의 API 키를 모두 삭제했습니다.') }
  const resetInputAndResult = () => { setState(initialReportState); setReport(null); setLiveSearch(null); setTemplate(null); setTemplateError(''); setKeyError('') }
  const analyzeTemplate = async (file) => { setTemplate(null); setTemplateError(''); setTemplateLoading(true); const body = new FormData(); body.append('file', file); try { const response = await fetch('/api/template', { method: 'POST', body }); const data = await response.json(); if (!response.ok) throw new Error(data.error || '문서 분석에 실패했습니다.'); setTemplate(data.analysis) } catch (error) { setTemplateError(error.message) } finally { setTemplateLoading(false) } }
  const generate = async () => { if (!apiKeys.openai.trim() && !apiKeys.gemini.trim()) { setKeyError('보고서 초안을 생성하려면 OpenAI 또는 Gemini API 키를 먼저 입력해주세요.'); return } if (!validateApiKeys()) return; setKeyError(''); setReport(createExampleReport(state)); setLiveSearch(null); setSearchLoading(true); setState((current) => ({ ...current, generated: true })); try { const response = await fetch('/api/search', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query: state.query, reportType: state.reportType, dateRange: state.dateRange, sources: state.sources, templateAnalysis: template ? JSON.stringify({ filename: template.filename, metadata: template.metadata, structure: template.structure, promptInstructions: template.promptInstructions, markdown: template.markdown }).slice(0, 45_000) : '', openaiApiKey: apiKeys.openai, geminiApiKey: apiKeys.gemini }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error || '검색 요청에 실패했습니다.'); setLiveSearch(data) } catch (error) { setKeyError(error.message.includes('ByteString') ? 'API 키에 한글 등 비ASCII 문자가 포함되어 요청을 보낼 수 없습니다. 발급받은 키를 그대로 다시 입력해주세요.' : error.message) } finally { setSearchLoading(false) } }
  const selectTitle = (title) => setReport((current) => current ? ({ ...current, title }) : current)
  const reset = () => { setReport(null); setState(initialReportState) }

  return <div className="app-shell"><Header /><main><div className="intro"><div><div className="kicker">AI-READY REPORT WORKSPACE</div><h1>이슈 대응·성과 보고서<br /><span>초안 생성기</span></h1><p>흩어진 정보를 빠르게 정리하고, 바로 공유할 수 있는<br className="desktop-break" /> 보고서의 뼈대를 만들어 보세요.</p></div><div className="intro-decoration" aria-hidden="true"><div className="deco-card deco-back" /><div className="deco-card deco-front"><div /><div /><div /></div></div></div><ApiKeySettings apiKeys={apiKeys} status={keyStatus} error={keyError} onChange={updateApiKey} onSave={saveKeys} onClear={clearKeys} onReset={resetInputAndResult} /><TemplateUpload template={template} loading={templateLoading} error={templateError} onAnalyze={analyzeTemplate} onClear={() => { setTemplate(null); setTemplateError('') }} /><div className="workspace"><ReportForm state={state} onChange={updateState} onGenerate={generate} /><ReportResult report={liveSearch ? null : report} onReset={reset} onSelectTitle={selectTitle} /></div><ApiSearchResults data={liveSearch} loading={searchLoading} report={report} state={state} template={template} /></main><footer><span>ISSUE BRIEF</span><span>초안 생성부터 성과 관리까지, 한 곳에서</span></footer></div>
}
