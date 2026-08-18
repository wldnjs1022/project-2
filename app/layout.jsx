import '../src/styles.css'

export const metadata = {
  title: '이슈 대응·성과 보고서 초안 생성기',
  description: 'OpenAI와 Gemini 검색을 활용한 이슈 대응 보고서 초안 생성기',
}

export default function RootLayout({ children }) {
  return <html lang="ko"><body>{children}</body></html>
}
