'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import ProjectForm from '@/components/projects/ProjectForm';
import CostEstimatePanel from '@/components/projects/CostEstimatePanel';
import { CreateProjectInput } from '@/types';

export default function NewProjectPage() {
  const [formData, setFormData] = useState<Partial<CreateProjectInput>>({
    plotSize: 1000,
    floors: 1,
    materialType: 'standard',
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Create New Project</h1>
        <p className="text-gray-600 mt-1">Enter project details to generate cost estimate</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Project Information</CardTitle>
            </CardHeader>
            <CardContent>
              <ProjectForm onDataChange={setFormData} />
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <CostEstimatePanel
            plotSize={formData.plotSize || 1000}
            floors={formData.floors || 1}
            materialType={(formData.materialType as any) || 'standard'}
          />
        </div>
      </div>
    </div>
  );
}
