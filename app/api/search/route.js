export const runtime = 'nodejs'

const OPENAI_MODEL = 'gpt-5.6-luna'
const GEMINI_MODEL = 'gemini-3.5-flash-lite'
const REQUEST_TIMEOUT_MS = 35_000

const SOURCE_DOMAINS = {
  public: ['go.kr', 'gov.kr', 'korea.kr', 'kostat.go.kr'],
  academic: ['kci.go.kr', 'riss.kr', 'pubmed.ncbi.nlm.nih.gov', 'nature.com', 'science.org'],
  news: ['yna.co.kr', 'reuters.com', 'apnews.com', 'bbc.com'],
  company: ['dart.fss.or.kr', 'sec.gov'],
  international: ['oecd.org', 'worldbank.org', 'imf.org', 'un.org'],
}

const SOURCE_LABELS = {
  public: '정부·공공기관', academic: '연구·학술', news: '뉴스', company: '기업', international: '국제기구',
}

const KOREAN_REPORT_STYLE = `업로드 양식은 한국 공공기관 성과 발굴 보고서의 개조식 서식입니다. 아래 계층과 기호를 반드시 유지하세요.
1. 최상단: 보고서 제목 / 작성일·부서명
2. 단위 구분: 표 또는 한 줄의 번호 + 단명 (예: 1  AI반도체·SW단)
3. 주제: ① 또는 ② + 괄호 속 분야 + 성과 제목
4. 배경·추진내용: ◇ 로 시작하는 한 문단
5. 종합 성과: ㅇ 로 시작하는 한 문단
6. 세부 성과: ○ 로 시작하고, 기업·기관명은 (기관명)으로 표시
7. 세부 근거·수치·용어 설명: * 또는 ** 로 시작하는 주석 문단
8. 하위 사례: 필요한 경우 - 로 시작하는 문단

각 기호 수준 사이에는 빈 줄을 두고, 한 문단에 여러 내용을 억지로 합치지 마세요. 일반적인 Markdown 제목(#), 표준적인 '핵심 요약/현황/문제점' 목차로 바꾸지 말고 업로드 양식의 기호와 문단 순서를 우선하세요. 수치·날짜·기업명·사업명은 검색 근거가 있을 때만 쓰고, 근거가 없는 내용은 [확인 필요]로 표시하세요.`

const KOREAN_REPORT_SKELETON = `다음 골격을 그대로 복사해 채우세요. 대괄호 설명은 실제 내용으로 바꾸고, 골격에 없는 Markdown 헤딩은 만들지 마세요.

[보고서 제목]
([작성일], [부서명])

1  [단위명]

① ([분야]) [성과를 한 문장으로 요약한 제목]

◇ [추진 배경 또는 현황을 한 문단으로 작성]

ㅇ [핵심 성과와 의미를 한 문단으로 작성]

 ○ ([기업·기관명]) [세부 성과, 수치, 일정]

   * [수치·용어·추가 근거 설명]

 ○ ([기업·기관명]) [세부 성과, 수치, 일정]

② ([분야]) [다음 성과 제목]

◇ [추진 배경]

ㅇ [핵심 성과]

 ○ ([기업·기관명]) [세부 성과]

※ '효과성'과 '시사점'은 별도 일반 목차로 만들지 말고, 각 ㅇ 또는 ○ 문단 안에서 성과의 효과와 정책적 의미로 작성하세요.
참고 출처는 본문 근거 문장 뒤에 [1], [2]로 표시하고 문서 마지막에 [1] 제목 - 링크 형식으로 정리하세요.`

function hasNonAscii(value) {
  return /[^\x00-\x7F]/.test(value)
}

function extractFormatOutline(templateAnalysis) {
  if (!templateAnalysis) return ''
  let source = templateAnalysis
  try { source = JSON.parse(templateAnalysis).markdown || templateAnalysis } catch { /* raw analysis is also supported */ }
  return String(source).split(/\r?\n/).map((line) => line.trimEnd()).filter((line) => /^(?:\s*(?:\d+\s+|[①②③④⑤⑥⑦⑧⑨⑩]|◇|ㅇ|○|\*{1,2}|-\s))/.test(line)).slice(0, 120).join('\n')
}

function createAbortSignal() {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
  return { signal: controller.signal, clear: () => clearTimeout(timeout) }
}

function createPrompt({ query, reportType, dateRange, sources, templateAnalysis }) {
  const sourceLabels = sources.map((source) => SOURCE_LABELS[source] || source).join(', ') || '제한 없음'
  const formatOutline = extractFormatOutline(templateAnalysis)
  return `당신은 한국어 정책·이슈 대응 보고서 작성자입니다.
주제 또는 원문:
${query}

검색 기간: ${dateRange}
검색 소스 유형: ${sourceLabels}
보고서 유형: ${reportType === 'status-issue' ? '현황-문제점-대응방향' : '보고용 1장 페이퍼'}

위 조건을 반영해 최신 웹 검색을 수행하세요.

보고서 출력에는 제목, 현황·배경, 문제점, 대응방향, 효과성, 시사점, 참고 출처의 내용이 들어가야 하지만, 이것들을 별도 표준 목차로 만들지 말고 아래 개조식 골격에 자연스럽게 배치하세요.

${KOREAN_REPORT_STYLE}

${KOREAN_REPORT_SKELETON}

${templateAnalysis ? `업로드 양식 분석 결과:
${templateAnalysis}

반드시 업로드 양식의 제목·단위 구분·항목 기호·문단 순서를 최대한 유지하고, 원본이 사용하는 개조식 표현과 줄바꿈을 따르세요.

업로드 양식에서 추출한 형식 골격(내용이 아니라 기호·순서만 참고):
${formatOutline || '(기호 골격을 추출하지 못했으므로 위의 고정 골격을 사용)'}

위 형식 골격의 각 줄이 시작하는 기호와 들여쓰기 수준을 그대로 유지하세요. 업로드 문서의 기존 사례·기업명·수치를 그대로 복사하지 말고, 이번 검색 결과로 교체하세요.` : '업로드된 양식 없음. 위의 공공 보고서식 개조식 구조를 기본 양식으로 사용하세요.'}

각 문단은 한국 공공 보고서 문체로 작성하고, 근거가 있는 문장 뒤에 검색 출처 번호를 [1], [2] 형식으로 표시하세요. 확인되지 않은 사실은 단정하지 말고, 자료의 기준 시점과 불확실성을 밝혀 주세요.`
}

async function parseResponse(response) {
  const json = await response.json().catch(() => ({}))
  if (!response.ok) {
    const message = json?.error?.message || json?.message || `HTTP ${response.status}`
    throw new Error(message)
  }
  return json
}

function getOpenAIText(data) {
  if (typeof data.output_text === 'string') return data.output_text
  return (data.output || []).flatMap((item) => item.content || []).map((item) => item.text || '').filter(Boolean).join('\n')
}

function collectOpenAICitations(data) {
  const found = []
  const visit = (value) => {
    if (!value || typeof value !== 'object') return
    if ((value.type === 'url_citation' || value.type === 'url_citation_preview') && value.url) found.push({ url: value.url, title: value.title || value.url })
    Object.values(value).forEach(visit)
  }
  visit(data.output)
  return found
}

function getGeminiText(data) {
  return (data.candidates || []).flatMap((candidate) => candidate.content?.parts || []).map((part) => part.text || '').filter(Boolean).join('\n')
}

function collectGeminiCitations(data) {
  const chunks = data.candidates?.flatMap((candidate) => candidate.groundingMetadata?.groundingChunks || candidate.grounding_metadata?.groundingChunks || []) || []
  return chunks.map((chunk) => ({ url: chunk.web?.uri || chunk.web?.url || chunk.uri, title: chunk.web?.title || chunk.title || chunk.web?.uri })).filter((source) => source.url)
}

function normalizeUrl(rawUrl) {
  try {
    const url = new URL(rawUrl)
    ;['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'fbclid', 'gclid'].forEach((key) => url.searchParams.delete(key))
    url.hash = ''
    url.pathname = url.pathname.replace(/\/+$/, '') || '/'
    return url.toString()
  } catch {
    return null
  }
}

function dedupeSources(sources) {
  const seen = new Set()
  return sources.filter((source) => {
    const normalized = normalizeUrl(source.url)
    if (!normalized || seen.has(normalized)) return false
    seen.add(normalized)
    return true
  }).slice(0, 20).map((source, index) => ({ ...source, url: normalizeUrl(source.url), index: index + 1 }))
}

function addCitationMarkers(text, citations) {
  if (!text || !citations.length) return text
  const sentences = text.split(/(?<=[.!?。！？])\s+/)
  return sentences.map((sentence, index) => sentence ? `${sentence} [${citations[index % citations.length].index || ((index % citations.length) + 1)}]` : sentence).join(' ')
}

async function callOpenAI(apiKey, prompt, sources) {
  const domains = [...new Set(sources.flatMap((source) => SOURCE_DOMAINS[source] || []))]
  const tool = { type: 'web_search', search_context_size: 'high' }
  if (domains.length) tool.filters = { allowed_domains: domains }
  const request = createAbortSignal()
  try {
    const response = await fetch('https://api.openai.com/v1/responses', { method: 'POST', signal: request.signal, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` }, body: JSON.stringify({ model: OPENAI_MODEL, tools: [tool], input: prompt }) })
    const data = await parseResponse(response)
    const citations = collectOpenAICitations(data)
    return { provider: 'openai', model: OPENAI_MODEL, text: getOpenAIText(data), citations }
  } finally { request.clear() }
}

async function callGemini(apiKey, prompt) {
  const request = createAbortSignal()
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`, { method: 'POST', signal: request.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], tools: [{ google_search: {} }] }) })
    const data = await parseResponse(response)
    const citations = collectGeminiCitations(data)
    return { provider: 'gemini', model: GEMINI_MODEL, text: getGeminiText(data), citations }
  } finally { request.clear() }
}

export async function POST(request) {
  try {
    const body = await request.json()
    const { query, reportType, dateRange, sources = [], templateAnalysis = '', openaiApiKey = '', geminiApiKey = '' } = body
    if (!query?.trim()) return Response.json({ error: '키워드 또는 기사 본문을 입력해주세요.' }, { status: 400 })
    if (!openaiApiKey.trim() && !geminiApiKey.trim()) return Response.json({ error: 'OpenAI 또는 Gemini API 키를 하나 이상 입력해주세요.' }, { status: 400 })
    if (hasNonAscii(openaiApiKey) || hasNonAscii(geminiApiKey)) return Response.json({ error: 'API 키에 한글 등 비ASCII 문자가 포함되어 있습니다. 발급받은 키를 그대로 다시 입력해주세요.' }, { status: 400 })
    const prompt = createPrompt({ query, reportType, dateRange, sources, templateAnalysis })
    const calls = []
    if (openaiApiKey.trim()) calls.push(callOpenAI(openaiApiKey.trim(), prompt, sources).then((result) => ({ ...result, ok: true })).catch((error) => ({ provider: 'openai', ok: false, error: error.name === 'AbortError' ? '요청 시간이 초과되었습니다.' : error.message })))
    if (geminiApiKey.trim()) calls.push(callGemini(geminiApiKey.trim(), prompt).then((result) => ({ ...result, ok: true })).catch((error) => ({ provider: 'gemini', ok: false, error: error.name === 'AbortError' ? '요청 시간이 초과되었습니다.' : error.message })))
    const results = await Promise.all(calls)
    const allSources = dedupeSources(results.filter((result) => result.ok).flatMap((result) => result.citations || []))
    const sourceIndexByUrl = new Map(allSources.map((source) => [source.url, source.index]))
    const finalResults = results.map((result) => {
      if (!result.ok) return result
      const citations = (result.citations || []).map((citation) => ({ ...citation, index: sourceIndexByUrl.get(normalizeUrl(citation.url)) })).filter((citation) => citation.index)
      return { ...result, citations, text: addCitationMarkers(result.text, citations) }
    })
    return Response.json({ results: finalResults, sources: allSources, templateApplied: Boolean(templateAnalysis) })
  } catch (error) {
    return Response.json({ error: error.message || '검색 요청을 처리하지 못했습니다.' }, { status: 500 })
  }
}
