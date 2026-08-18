'use client'

import { useEffect, useState } from 'react'
import { SavedReportPage } from '../../../src/components/SavedReportPage'
import { getSavedReport } from '../../../src/state/reportStorage'

export default function SavedReportRoute({ params }) {
  const [report, setReport] = useState(undefined)
  useEffect(() => { Promise.resolve(params).then(({ id }) => setReport(getSavedReport(id))) }, [params])
  if (report === undefined) return <div className="saved-loading">저장된 보고서를 불러오는 중...</div>
  return <SavedReportPage report={report} />
}
