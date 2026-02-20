import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Project from '@/models/Project';
import Payment from '@/models/Payment';
import ActivityLog from '@/models/ActivityLog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import ProgressTimeline from '@/components/projects/ProgressTimeline';
import ProgressCircle from '@/components/projects/ProgressCircle';
import CostBreakdownTable from '@/components/projects/CostBreakdownTable';
import { MapPin, Share2, DollarSign } from 'lucide-react';
import { formatCurrency, formatDate, getTimeAgo } from '@/lib/utils';
import { notFound } from 'next/navigation';

export default async function ProjectDetailPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;

  await connectDB();

  const project = await Project.findById(params.id)
    .populate('engineerId', 'name email')
    .populate('clientId', 'name email')
    .lean();

  if (!project) {
    notFound();
  }

  // Check authorization
  const isEngineer = project.engineerId._id.toString() === userId;
  const isClient = project.clientId && project.clientId._id.toString() === userId;

  if (!isEngineer && !isClient) {
    return (
      <div className="flex items-center justify-center h-full">
        <Card className="max-w-md">
          <CardContent className="p-8 text-center">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Access Denied</h2>
            <p className="text-gray-600">You don't have permission to view this project.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Fetch payments
  const payments = await Payment.find({ projectId: params.id }).sort({ createdAt: -1 }).lean();

  const totalPaid = payments.filter((p) => p.status === 'paid').reduce((sum, p) => sum + p.amount, 0);
  const totalPending = payments.filter((p) => p.status === 'pending').reduce((sum, p) => sum + p.amount, 0);
  const balanceDue = project.estimatedCost - totalPaid;

  // Fetch activity logs
  const activityLogs = await ActivityLog.find({ projectId: params.id })
    .sort({ timestamp: -1 })
    .limit(10)
    .populate('userId', 'name')
    .lean();

  const statusColors = {
    active: 'success',
    completed: 'default',
    'on-hold': 'warning',
  } as const;

  const publicUrl = `${process.env.NEXTAUTH_URL}/project/public/${project.publicToken}`;

  return (
    <div className="space-y-6">
      {/* Project Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold text-gray-900">{project.name}</h1>
                <Badge variant={statusColors[project.status]} className="capitalize">
                  {project.status}
                </Badge>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <MapPin className="h-4 w-4" />
                <span>{project.location}</span>
              </div>
            </div>
            {isEngineer && (
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <Share2 className="h-4 w-4 mr-2" />
                  Share Link
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Progress Timeline */}
      <Card>
        <CardContent className="p-8">
          <ProgressTimeline
            currentPhase={project.currentPhase}
            progressPercentage={project.progressPercentage}
          />
        </CardContent>
      </Card>

      {/* Progress Circle and Cost Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Overall Progress</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-center p-8">
            <ProgressCircle percentage={project.progressPercentage} />
          </CardContent>
        </Card>

        <CostBreakdownTable breakdown={project.costBreakdown} totalCost={project.estimatedCost} />
      </div>

      {/* Payment Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-4 bg-green-50 rounded-lg">
              <p className="text-sm text-green-700 mb-1">Total Paid</p>
              <p className="text-2xl font-bold text-green-900">{formatCurrency(totalPaid)}</p>
            </div>
            <div className="p-4 bg-orange-50 rounded-lg">
              <p className="text-sm text-orange-700 mb-1">Pending</p>
              <p className="text-2xl font-bold text-orange-900">{formatCurrency(totalPending)}</p>
            </div>
            <div className="p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-700 mb-1">Balance Due</p>
              <p className="text-2xl font-bold text-blue-900">{formatCurrency(balanceDue)}</p>
            </div>
          </div>

          {payments.length > 0 && (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 text-sm font-medium text-gray-600">Amount</th>
                    <th className="text-left py-2 text-sm font-medium text-gray-600">Date</th>
                    <th className="text-left py-2 text-sm font-medium text-gray-600">Status</th>
                    <th className="text-left py-2 text-sm font-medium text-gray-600">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.slice(0, 5).map((payment) => (
                    <tr key={payment._id.toString()} className="border-b border-gray-100">
                      <td className="py-3 text-sm font-medium">{formatCurrency(payment.amount)}</td>
                      <td className="py-3 text-sm text-gray-600">{formatDate(payment.paymentDate)}</td>
                      <td className="py-3">
                        <Badge variant={payment.status === 'paid' ? 'success' : 'warning'} className="capitalize">
                          {payment.status}
                        </Badge>
                      </td>
                      <td className="py-3 text-sm text-gray-600">{payment.notes || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {activityLogs.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">No activity yet</p>
            ) : (
              activityLogs.map((log: any) => (
                <div key={log._id.toString()} className="flex gap-3 pb-3 border-b border-gray-100 last:border-0">
                  <div className="flex-shrink-0 h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center">
                    <span className="text-xs font-medium text-primary-600">
                      {log.userId?.name?.charAt(0) || 'U'}
                    </span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-900">{log.action}</p>
                    <p className="text-xs text-gray-500">{getTimeAgo(log.timestamp)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Project Details */}
      <Card>
        <CardHeader>
          <CardTitle>Project Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-gray-600">Plot Size</p>
              <p className="font-medium text-gray-900">{project.plotSize} sq ft</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Floors</p>
              <p className="font-medium text-gray-900">{project.floors}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Material Type</p>
              <p className="font-medium text-gray-900 capitalize">{project.materialType}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Created</p>
              <p className="font-medium text-gray-900">{formatDate(project.createdAt)}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
