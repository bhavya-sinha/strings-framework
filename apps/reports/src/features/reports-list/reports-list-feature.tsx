import { useAppConfig } from '@poc/framework'
import { Card } from '@poc/ui-kit'

import { getReportsString } from '../../strings'

const MOCK_REPORTS = [
  { id: '1', name: 'Weekly Summary', status: 'ready' },
  { id: '2', name: 'Monthly Analytics', status: 'ready' },
  { id: '3', name: 'User Activity', status: 'pending' }
]

export const ReportsListFeature = () => {
  const { appName } = useAppConfig()

  return (
    <Card title={getReportsString('list.title')}>
      <p className="mb-4 text-sm text-gray-500">
        {getReportsString('list.appLabel', { app: appName })}
      </p>
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-border">
            <th className="py-2 font-medium">{getReportsString('list.columns.name')}</th>
            <th className="py-2 font-medium">{getReportsString('list.columns.status')}</th>
          </tr>
        </thead>
        <tbody>
          {MOCK_REPORTS.map(report => (
            <tr key={report.id} className="border-b border-border">
              <td className="py-2">{report.name}</td>
              <td className="py-2 capitalize">{getReportsString(`list.status.${report.status}` as never)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-4 text-sm text-gray-500">
        {getReportsString('list.total', { count: MOCK_REPORTS.length })}
      </p>
    </Card>
  )
}
