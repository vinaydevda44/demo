import { connectDB } from '@/lib/db';
import Project from '@/models/Project';
import Payment from '@/models/Payment';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import ProgressTimeline from '@/components/projects/ProgressTimeline';
import ProgressCircle from '@/components/projects/ProgressCircle';
import { Building2, MapPin } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import { notFound } from 'next/navigation';

export default async function PublicProjectPage({ params }: { params: { token: string } }) {
  await connectDB();

  const project = await Project.findOne({ publicToken: params.token }).lean();

  if (!project) {
    notFound();
  }

  const payments = await Payment.find({ projectId: project._id }).sort({ createdAt: -1 }).lean();

  const totalPaid = payments.filter((p) => p.status === 'paid').reduce((sum, p) => sum + p.amount, 0);
  const totalPending = payments.filter((p) => p.status === 'pending').reduce((sum, p) => sum + p.amount, 0);
  const balanceDue = project.estimatedCost - totalPaid;

  const statusColors = {
    active: 'success',
    completed: 'default',
    'on-hold': 'warning',
  } as const;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Building2 className="h-8 w-8 text-primary-600" />
            <span className="text-xl font-bold text-gray-900">CivilCost Pro</span>
          </div>
          <Badge variant={statusColors[project.status]} className="capitalize">
            {project.status}
          </Badge>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* Project Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-gray-900">{project.name}</h1>
          <div className="flex items-center justify-center gap-2 text-gray-600">
            <MapPin className="h-5 w-5" />
            <span className="text-lg">{project.location}</span>
          </div>
        </div>

        {/* Progress Timeline */}
        <Card>
          <CardContent className="p-8">
            <ProgressTimeline
              currentPhase={project.currentPhase}
              progressPercentage={project.progressPercentage}
            />
          </CardContent>
        </Card>

        {/* Progress Circle */}
        <Card>
          <CardHeader className="text-center">
            <CardTitle>Project Progress</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-center p-8">
            <ProgressCircle percentage={project.progressPercentage} />
          </CardContent>
        </Card>

        {/* Cost Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Cost Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Cement</p>
                <p className="text-lg font-semibold text-gray-900">{formatCurrency(project.costBreakdown.cement)}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Steel</p>
                <p className="text-lg font-semibold text-gray-900">{formatCurrency(project.costBreakdown.steel)}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Bricks</p>
                <p className="text-lg font-semibold text-gray-900">{formatCurrency(project.costBreakdown.bricks)}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Sand</p>
                <p className="text-lg font-semibold text-gray-900">{formatCurrency(project.costBreakdown.sand)}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Labor</p>
                <p className="text-lg font-semibold text-gray-900">{formatCurrency(project.costBreakdown.labor)}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Other</p>
                <p className="text-lg font-semibold text-gray-900">{formatCurrency(project.costBreakdown.other)}</p>
              </div>
            </div>

            <div className="mt-6 p-4 bg-primary-50 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold text-primary-900">Total Estimated Cost</span>
                <span className="text-2xl font-bold text-primary-600">{formatCurrency(project.estimatedCost)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payment History */}
        <Card>
          <CardHeader>
            <CardTitle>Payment Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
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
              <div className="space-y-3">
                <h4 className="font-medium text-gray-900">Payment History</h4>
                {payments.map((payment) => (
                  <div
                    key={payment._id.toString()}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div>
                      <p className="font-medium text-gray-900">{formatCurrency(payment.amount)}</p>
                      <p className="text-sm text-gray-600">{formatDate(payment.paymentDate)}</p>
                    </div>
                    <Badge variant={payment.status === 'paid' ? 'success' : 'warning'} className="capitalize">
                      {payment.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Project Details */}
        <Card>
          <CardHeader>
            <CardTitle>Project Specifications</CardTitle>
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
                <p className="text-sm text-gray-600">Started</p>
                <p className="font-medium text-gray-900">{formatDate(project.createdAt)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-6xl mx-auto px-4 py-6 text-center text-sm text-gray-600">
          Powered by <span className="font-semibold text-primary-600">CivilCost Pro</span>
        </div>
      </footer>
    </div>
  );
}
