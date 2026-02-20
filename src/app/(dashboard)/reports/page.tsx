import { Card, CardContent } from '@/components/ui/card';

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Reports</h1>
        <p className="text-gray-600 mt-1">Generate and view project reports</p>
      </div>

      <Card>
        <CardContent className="p-12 text-center">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Reports Coming Soon</h3>
          <p className="text-gray-500">This feature will provide comprehensive project analytics and reports.</p>
        </CardContent>
      </Card>
    </div>
  );
}
