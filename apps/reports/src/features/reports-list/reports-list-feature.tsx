import { useAppConfig } from '@poc/framework'
import { useStrings } from '@poc/strings'
import { Card } from '@poc/ui-kit'

const MOCK_REPORTS = [
  { id: '1', name: 'Weekly Summary', status: 'ready' },
  { id: '2', name: 'Monthly Analytics', status: 'ready' },
  { id: '3', name: 'User Activity', status: 'pending' }
]

export const ReportsListFeature = () => {
  const { appName } = useAppConfig()
  const { getString } = useStrings()

  return (
    <Card title={getString('reports.list.title')}>
      <p className="mb-4 text-sm text-gray-500">
        {getString('common.labels.appRunning', { app: appName })}
      </p>
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-border">
            <th className="py-2 font-medium">{getString('reports.list.columns.name')}</th>
            <th className="py-2 font-medium">{getString('reports.list.columns.status')}</th>
          </tr>
        </thead>
        <tbody>
          {MOCK_REPORTS.map(report => (
            <tr key={report.id} className="border-b border-border">
              <td className="py-2">{report.name}</td>
              <td className="py-2 capitalize">{getString(`reports.list.status.${report.status}`)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-4 text-sm text-gray-500">
        {getString('reports.list.total', { count: MOCK_REPORTS.length })}
      </p>
    </Card>
  )
}
