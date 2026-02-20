import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Project from '@/models/Project';
import Payment from '@/models/Payment';
import ActivityLog from '@/models/ActivityLog';
import SummaryCard from '@/components/dashboard/SummaryCard';
import CostChart from '@/components/dashboard/CostChart';
import ActivityFeed from '@/components/dashboard/ActivityFeed';
import ProjectsTable from '@/components/dashboard/ProjectsTable';
import { FolderKanban, TrendingUp, CreditCard, Activity } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;
  const userRole = (session?.user as any)?.role;

  await connectDB();

  // Fetch projects
  const query = userRole === 'engineer' ? { engineerId: userId } : { clientId: userId };
  const projects = await Project.find(query).lean();

  // Calculate metrics
  const activeProjects = projects.filter((p) => p.status === 'active');
  const totalEstimatedCost = activeProjects.reduce((sum, p) => sum + p.estimatedCost, 0);
  const averageProgress =
    activeProjects.length > 0
      ? Math.round(activeProjects.reduce((sum, p) => sum + p.progressPercentage, 0) / activeProjects.length)
      : 0;

  // Fetch pending payments
  const projectIds = projects.map((p) => p._id);
  const pendingPayments = await Payment.find({
    projectId: { $in: projectIds },
    status: 'pending',
  }).lean();
  const totalPendingPayments = pendingPayments.reduce((sum, p) => sum + p.amount, 0);

  // Cost chart data - aggregate breakdown across all active projects
  const chartData = [
    { material: 'Cement', cost: activeProjects.reduce((sum, p) => sum + p.costBreakdown.cement, 0) },
    { material: 'Steel', cost: activeProjects.reduce((sum, p) => sum + p.costBreakdown.steel, 0) },
    { material: 'Bricks', cost: activeProjects.reduce((sum, p) => sum + p.costBreakdown.bricks, 0) },
    { material: 'Sand', cost: activeProjects.reduce((sum, p) => sum + p.costBreakdown.sand, 0) },
    { material: 'Labor', cost: activeProjects.reduce((sum, p) => sum + p.costBreakdown.labor, 0) },
    { material: 'Other', cost: activeProjects.reduce((sum, p) => sum + p.costBreakdown.other, 0) },
  ];

  // Fetch recent activity
  const recentActivity = await ActivityLog.find({ projectId: { $in: projectIds } })
    .sort({ timestamp: -1 })
    .limit(10)
    .populate('userId', 'name')
    .lean();

  const activities = recentActivity.map((activity) => ({
    ...activity,
    _id: activity._id,
    projectId: activity.projectId,
    userId: activity.userId,
    user: { name: (activity.userId as any)?.name || 'Unknown' },
    action: activity.action,
    timestamp: activity.timestamp,
  }));

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Welcome back, {session?.user?.name}</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <SummaryCard
          title="Active Projects"
          value={activeProjects.length}
          icon={<FolderKanban className="h-6 w-6" />}
        />
        <SummaryCard
          title="Total Estimated Cost"
          value={formatCurrency(totalEstimatedCost)}
          icon={<TrendingUp className="h-6 w-6" />}
        />
        <SummaryCard
          title="Pending Payments"
          value={formatCurrency(totalPendingPayments)}
          icon={<CreditCard className="h-6 w-6" />}
        />
        <SummaryCard
          title="Overall Progress"
          value={`${averageProgress}%`}
          icon={<Activity className="h-6 w-6" />}
        />
      </div>

      {/* Charts and Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <CostChart data={chartData} />
        </div>
        <div>
          <ActivityFeed activities={activities} />
        </div>
      </div>

      {/* Projects Table */}
      <ProjectsTable projects={activeProjects.slice(0, 5)} />
    </div>
  );
}
