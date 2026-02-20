'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { calculateProjectCost, MaterialType } from '@/lib/calculations';
import { formatCurrency } from '@/lib/utils';

interface CostEstimatePanelProps {
  plotSize: number;
  floors: number;
  materialType: MaterialType;
}

export default function CostEstimatePanel({ plotSize, floors, materialType }: CostEstimatePanelProps) {
  const [estimate, setEstimate] = useState(() =>
    calculateProjectCost(plotSize || 1000, floors || 1, materialType || 'standard')
  );

  useEffect(() => {
    if (plotSize > 0 && floors > 0 && materialType) {
      const result = calculateProjectCost(plotSize, floors, materialType);
      setEstimate(result);
    }
  }, [plotSize, floors, materialType]);

  return (
    <Card className="sticky top-6">
      <CardHeader>
        <CardTitle>Cost Estimate</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <p className="text-sm text-gray-600 mb-2">Total Estimated Cost</p>
          <h3 className="text-4xl font-bold text-primary-600">{formatCurrency(estimate.totalCost)}</h3>
          <p className="text-sm text-gray-500 mt-1">
            {formatCurrency(estimate.costPerSqFt)}/sq ft
          </p>
        </div>

        <div className="space-y-3 border-t pt-4">
          <h4 className="font-medium text-gray-900">Cost Breakdown</h4>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Cement</span>
              <span className="font-medium">{formatCurrency(estimate.breakdown.cement)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Steel</span>
              <span className="font-medium">{formatCurrency(estimate.breakdown.steel)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Bricks</span>
              <span className="font-medium">{formatCurrency(estimate.breakdown.bricks)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Sand</span>
              <span className="font-medium">{formatCurrency(estimate.breakdown.sand)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Labor</span>
              <span className="font-medium">{formatCurrency(estimate.breakdown.labor)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Other</span>
              <span className="font-medium">{formatCurrency(estimate.breakdown.other)}</span>
            </div>
          </div>
        </div>

        <div className="bg-primary-50 p-4 rounded-lg">
          <p className="text-xs text-primary-700">
            This is an estimated cost based on standard rates. Actual costs may vary depending on market conditions
            and specific requirements.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
