import { Card, CardContent } from '@/components/ui/card';

export default function ClientsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Clients</h1>
        <p className="text-gray-600 mt-1">Manage your client relationships</p>
      </div>

      <Card>
        <CardContent className="p-12 text-center">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Client Management Coming Soon</h3>
          <p className="text-gray-500">This feature will allow you to manage client accounts and permissions.</p>
        </CardContent>
      </Card>
    </div>
  );
}
