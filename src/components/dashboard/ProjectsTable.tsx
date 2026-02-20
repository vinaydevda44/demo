import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { IProject } from '@/types';
import { formatCurrency } from '@/lib/utils';

interface ProjectsTableProps {
  projects: IProject[];
}

const statusColors = {
  active: 'success',
  completed: 'default',
  'on-hold': 'warning',
} as const;

export default function ProjectsTable({ projects }: ProjectsTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Ongoing Projects</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Project Name</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Status</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-gray-600">Est. Cost</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Progress</th>
              </tr>
            </thead>
            <tbody>
              {projects.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-8 text-sm text-gray-500">
                    No projects found
                  </td>
                </tr>
              ) : (
                projects.map((project) => (
                  <tr key={project._id.toString()} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-4">
                      <Link href={`/projects/${project._id}`} className="text-sm font-medium text-gray-900 hover:text-primary-600">
                        {project.name}
                      </Link>
                      <p className="text-xs text-gray-500">{project.location}</p>
                    </td>
                    <td className="py-4 px-4">
                      <Badge variant={statusColors[project.status]} className="capitalize">
                        {project.status}
                      </Badge>
                    </td>
                    <td className="py-4 px-4 text-right text-sm text-gray-900">
                      {formatCurrency(project.estimatedCost)}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <Progress value={project.progressPercentage} className="flex-1" />
                        <span className="text-sm font-medium text-gray-700 min-w-[40px]">
                          {project.progressPercentage}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
