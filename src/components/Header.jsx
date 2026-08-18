import { FileText, Sparkles } from 'lucide-react'

export function Header() {
  return (
    <header className="topbar">
      <div className="brand">
        <div className="brand-mark"><FileText size={19} strokeWidth={2.4} /></div>
        <div><strong>ISSUE BRIEF</strong><span>이슈 대응·성과 보고서</span></div>
      </div>
      <div className="status-pill"><span className="status-dot" /> 예시 모드 <Sparkles size={14} /></div>
    </header>
  )
}
