import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ICostBreakdown } from '@/types';
import { formatCurrency } from '@/lib/utils';

interface CostBreakdownTableProps {
  breakdown: ICostBreakdown;
  totalCost: number;
}

export default function CostBreakdownTable({ breakdown, totalCost }: CostBreakdownTableProps) {
  const items = [
    { label: 'Cement', amount: breakdown.cement, percentage: 18 },
    { label: 'Steel', amount: breakdown.steel, percentage: 25 },
    { label: 'Bricks', amount: breakdown.bricks, percentage: 15 },
    { label: 'Sand', amount: breakdown.sand, percentage: 8 },
    { label: 'Labor', amount: breakdown.labor, percentage: 30 },
    { label: 'Other Materials', amount: breakdown.other, percentage: 4 },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Cost Breakdown</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.label} className="flex items-center justify-between">
              <div className="flex items-center gap-3 flex-1">
                <span className="text-sm text-gray-700">{item.label}</span>
                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary-500"
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
              <div className="ml-4 text-right">
                <p className="text-sm font-medium text-gray-900">{formatCurrency(item.amount)}</p>
                <p className="text-xs text-gray-500">{item.percentage}%</p>
              </div>
            </div>
          ))}

          <div className="pt-3 mt-3 border-t">
            <div className="flex justify-between">
              <span className="text-base font-semibold text-gray-900">Total</span>
              <span className="text-base font-bold text-primary-600">{formatCurrency(totalCost)}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
