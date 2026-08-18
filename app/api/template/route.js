import { parse } from 'kordoc'

export const runtime = 'nodejs'

const SUPPORTED_EXTENSIONS = new Set(['hwp', 'hwpx', 'docx', 'pdf', 'xlsx', 'xls', 'txt', 'md'])
const MAX_FILE_SIZE = 20 * 1024 * 1024

function extensionOf(filename) {
  return filename.toLowerCase().split('.').pop() || ''
}

function createTemplateAnalysis(result, filename, extension) {
  const markdown = typeof result.markdown === 'string' ? result.markdown : ''
  const blocks = Array.isArray(result.blocks) ? result.blocks : []
  const metadata = result.metadata || {}
  const preview = markdown.slice(0, 30_000)
  const structure = blocks.slice(0, 100).map((block) => ({ type: block.type, text: block.text || block.content || '', level: block.level, pageNumber: block.pageNumber })).filter((block) => block.text || block.type)
  return {
    filename,
    extension,
    analyzedAt: new Date().toISOString(),
    metadata: { title: metadata.title || '', pageCount: metadata.pageCount || result.pages?.length || null, pageMode: metadata.pageMode || null },
    markdown: preview,
    structure,
    promptInstructions: `업로드된 원본 양식의 제목·항목·문단 순서를 유지하세요. 원본의 개조식 표현과 문단 구분을 우선 사용하고, 원본에 없는 큰 항목을 임의로 추가하지 마세요. 아래 분석 결과를 보고서 생성 형식의 기준으로 사용하세요.`,
  }
}

export async function POST(request) {
  let filename = '업로드 파일'
  let extension = ''
  try {
    const formData = await request.formData()
    const file = formData.get('file')
    if (!file || typeof file.arrayBuffer !== 'function') return Response.json({ error: '분석할 파일을 선택해주세요.' }, { status: 400 })
    filename = file.name || '업로드 파일'
    extension = extensionOf(filename)
    if (!SUPPORTED_EXTENSIONS.has(extension)) return Response.json({ error: `지원하지 않는 파일 형식입니다. 지원 확장자: ${[...SUPPORTED_EXTENSIONS].map((item) => `.${item}`).join(', ')}` }, { status: 415 })
    if (file.size > MAX_FILE_SIZE) return Response.json({ error: '파일 크기가 20MB를 초과했습니다.' }, { status: 413 })
    const buffer = Buffer.from(await file.arrayBuffer())
    const result = extension === 'txt' || extension === 'md'
      ? { success: true, markdown: buffer.toString('utf8'), blocks: [], metadata: {} }
      : await parse(buffer)
    if (!result?.success) return Response.json({ error: `${filename} 분석에 실패했습니다. ${result?.error?.message || result?.error || '문서 내용을 읽을 수 없습니다.'}` }, { status: 422 })
    return Response.json({ success: true, analysis: createTemplateAnalysis(result, filename, extension) })
  } catch (error) {
    const reason = error?.message || '알 수 없는 오류'
    return Response.json({ error: `${filename}(.${extension || '알 수 없음'}) 분석 중 오류가 발생했습니다. 파일 형식과 손상 여부를 확인해주세요. 원인: ${reason}` }, { status: 422 })
  }
}
