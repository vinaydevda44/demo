import Link from 'next/link';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Project from '@/models/Project';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, MapPin } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export default async function ProjectsPage() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;
  const userRole = (session?.user as any)?.role;

  await connectDB();

  const query = userRole === 'engineer' ? { engineerId: userId } : { clientId: userId };
  const projects = await Project.find(query).sort({ createdAt: -1 }).lean();

  const activeProjects = projects.filter((p) => p.status === 'active');
  const completedProjects = projects.filter((p) => p.status === 'completed');
  const onHoldProjects = projects.filter((p) => p.status === 'on-hold');

  const statusColors = {
    active: 'success',
    completed: 'default',
    'on-hold': 'warning',
  } as const;

  const ProjectCard = ({ project }: { project: any }) => (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <Link href={`/projects/${project._id}`} className="text-lg font-semibold text-gray-900 hover:text-primary-600">
              {project.name}
            </Link>
            <div className="flex items-center gap-2 mt-1 text-sm text-gray-500">
              <MapPin className="h-4 w-4" />
              <span>{project.location}</span>
            </div>
          </div>
          <Badge variant={statusColors[project.status]} className="capitalize">
            {project.status}
          </Badge>
        </div>

        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-600">Progress</span>
              <span className="font-medium">{project.progressPercentage}%</span>
            </div>
            <Progress value={project.progressPercentage} />
          </div>

          <div className="grid grid-cols-2 gap-4 pt-3 border-t">
            <div>
              <p className="text-xs text-gray-500">Estimated Cost</p>
              <p className="font-medium text-gray-900">{formatCurrency(project.estimatedCost)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Current Phase</p>
              <p className="font-medium text-gray-900 capitalize">{project.currentPhase}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Projects</h1>
          <p className="text-gray-600 mt-1">Manage and track all your construction projects</p>
        </div>
        {userRole === 'engineer' && (
          <Link href="/projects/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Project
            </Button>
          </Link>
        )}
      </div>

      <Tabs defaultValue="all" className="w-full">
        <TabsList>
          <TabsTrigger value="all">All ({projects.length})</TabsTrigger>
          <TabsTrigger value="active">Active ({activeProjects.length})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({completedProjects.length})</TabsTrigger>
          <TabsTrigger value="on-hold">On Hold ({onHoldProjects.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-6">
          {projects.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <p className="text-gray-500 mb-4">No projects found</p>
                {userRole === 'engineer' && (
                  <Link href="/projects/new">
                    <Button>Create Your First Project</Button>
                  </Link>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project) => (
                <ProjectCard key={project._id.toString()} project={project} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="active" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeProjects.map((project) => (
              <ProjectCard key={project._id.toString()} project={project} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="completed" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {completedProjects.map((project) => (
              <ProjectCard key={project._id.toString()} project={project} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="on-hold" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {onHoldProjects.map((project) => (
              <ProjectCard key={project._id.toString()} project={project} />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
