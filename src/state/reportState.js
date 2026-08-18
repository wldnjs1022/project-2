export const REPORT_TYPES = [
  { id: 'one-page', label: '보고용 1장 페이퍼', description: '핵심만 빠르게 공유' },
  { id: 'status-issue', label: '현황-문제점-대응방향', description: '이슈를 구조적으로 정리' },
]

export const DATE_RANGES = [
  { id: '7d', label: '최근 7일' },
  { id: '30d', label: '최근 30일' },
  { id: '1y', label: '최근 1년' },
  { id: 'all', label: '전체 기간' },
]

export const SOURCES = [
  { id: 'public', label: '정부·공공기관' },
  { id: 'academic', label: '연구·학술' },
  { id: 'news', label: '뉴스' },
  { id: 'company', label: '기업' },
  { id: 'international', label: '국제기구' },
]

export const initialReportState = {
  query: '',
  reportType: 'one-page',
  dateRange: '30d',
  sources: ['public', 'academic', 'news'],
  generated: false,
}

export function createTitleSuggestions(state) {
  const topic = state.query.trim() || '최근 주요 산업 이슈'
  if (state.reportType === 'status-issue') {
    return [
      `${topic} 현황 및 대응방향`,
      `${topic} 관련 주요 동향과 대응 과제`,
      `${topic} 이슈 대응 검토 보고`,
    ]
  }
  return [
    `${topic} 관련 핵심 동향 및 대응 제안`,
    `${topic} 이슈 검토 1장 보고`,
    `${topic} 현황과 향후 대응 방향`,
  ]
}

const EXAMPLE_SOURCE_INFO = {
  public: { name: '정부·공공기관', publisher: '국가통계포털 KOSIS', title: '관련 정책·통계 공개자료', url: 'https://kosis.kr' },
  academic: { name: '연구·학술', publisher: '한국학술지인용색인 KCI', title: '관련 연구·학술자료', url: 'https://www.kci.go.kr' },
  news: { name: '뉴스', publisher: '연합뉴스', title: '관련 최신 뉴스 보도', url: 'https://www.yna.co.kr' },
  company: { name: '기업', publisher: 'DART 전자공시시스템', title: '관련 기업 공시·발표자료', url: 'https://dart.fss.or.kr' },
  international: { name: '국제기구', publisher: 'OECD iLibrary', title: '관련 국제 동향·보고서', url: 'https://www.oecd-ilibrary.org' },
}

export function createExampleSources(state) {
  const topic = state.query.trim() || '최근 주요 산업 이슈'
  return state.sources.map((sourceId, index) => {
    const source = EXAMPLE_SOURCE_INFO[sourceId]
    return { ...source, id: sourceId, title: `${topic} ${source.title}`, date: `${index + 1}일 전` }
  })
}

export function createExampleReport(state) {
  const topic = state.query.trim() || '최근 주요 산업 이슈'
  const titleSuggestions = createTitleSuggestions(state)
  const sources = createExampleSources(state)
  const selectedSources = SOURCES.filter((source) => state.sources.includes(source.id))
  const sourceText = selectedSources.length ? selectedSources.map((source) => source.label).join(', ') : '선택된 소스 없음'
  const range = DATE_RANGES.find((item) => item.id === state.dateRange)?.label

  if (state.reportType === 'status-issue') {
    return {
      title: `${topic} 대응 검토 보고서`,
      titleSuggestions,
      sources,
      summary: `${range} 동안의 공개 자료를 바탕으로 이슈의 현황과 문제점, 대응방향, 추진일정 및 성과관리 방안을 구조적으로 정리했습니다.`,
      sections: [
        { title: '현황', body: [`${topic} 관련 공개 논의가 이어지고 있음`, '이해관계자별 관심도와 대응 속도에 차이가 있음', '최근 자료에서 관련 변화 가능성이 반복적으로 언급되고 있음', '핵심 변화에 대한 주기적 모니터링이 필요한 상황'] },
        { title: '문제점', body: ['자료가 여러 출처에 분산되어 사실관계 파악이 어려움', '단기 대응과 중장기 성과지표가 함께 정리되지 않음', '출처별 기준 시점과 표현이 달라 교차 확인이 필요함', '부서별 역할과 보고 기준이 명확하지 않아 대응이 지연될 수 있음'] },
        { title: '대응방향', body: ['핵심 사실과 최신 수치를 원문 기준으로 우선 확인', '관련 부서의 역할과 실행 일정을 명확히 지정', '대외 문의에 대비한 공통 메시지와 Q&A를 마련', '주간 단위로 진행 상황과 성과를 점검'] },
        { title: '추진일정', body: ['1단계: 핵심 자료와 수치 확인 및 쟁점 확정', '2단계: 부서별 실행 과제와 담당자 지정', '3단계: 주간 점검을 통해 이슈 변화와 대응 결과 공유'] },
        { title: '성과관리', body: ['핵심 지표: 관련 문의 건수, 대응 소요시간, 조치 완료율', '점검 주기: 실무 주간 점검 및 경영진 월간 보고', '성과 결과에 따라 대응 과제와 우선순위를 재조정'] },
      ],
      meta: `검색 기간 ${range} · 소스 ${sourceText}`,
    }
  }

  return {
    title: `${topic} 1장 페이퍼`,
    titleSuggestions,
    sources,
    summary: `${range} 기준으로 수집한 자료를 바탕으로 이슈의 배경과 현재 영향, 대응 우선순위를 한 장에 정리한 예시 초안입니다. 보고 시 핵심 판단과 후속 실행이 바로 이어지도록 구성했습니다.`,
    sections: [
        { title: '핵심 요약', body: [`${topic}은 현재 조직의 관심과 선제적 대응이 필요한 이슈`, '관련 논의와 이해관계자 반응이 확대되고 있어 사실관계와 파급효과를 함께 검토할 필요', '대응 우선순위와 실행 과제를 정해 관리할 시점'] },
        { title: '배경 및 현황', body: [`최근 ${range} 동안 관련 보도 및 공개자료가 지속적으로 확인됨`, '기관·연구자료·뉴스에서 공통적으로 변화 가능성이 언급됨', '출처별 기준 시점과 표현이 달라 현재 수준과 향후 전망을 구분해 해석할 필요'] },
        { title: '예상 영향', body: ['단기적으로 대외 문의와 내부 업무 조정 수요가 증가할 가능성', '중기적으로 운영 일정과 비용, 이해관계자 신뢰에 영향 가능', '영향 범위를 부서별로 나누어 관리하고 핵심 지표를 설정할 필요'] },
        { title: '대응 제안', body: ['핵심 사실과 최신 수치를 원문 기준으로 재확인', '관련 부서별 담당자와 대외 대응 메시지를 정리', '단기 실행 과제는 1주 단위, 중장기 과제는 월 단위로 점검'] },
        { title: '보고·결정 요청', body: ['우선 대응이 필요한 쟁점과 담당 부서를 확정', '추가 확인이 필요한 자료의 수집 및 분석을 진행', '다음 보고 시 주요 지표 변화와 실행 과제별 진행률을 공유'] },
    ],
    meta: `검색 기간 ${range} · 소스 ${sourceText}`,
  }
}
