
import { History } from 'lucide-react';

import { Card, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

import { useLeaveBalanceHistory } from '../../hooks/useLeaves';

interface LeaveBalanceHistoryProps {
  employeeId: string;
}

export default function LeaveBalanceHistory({
  employeeId,
}: LeaveBalanceHistoryProps) {
  const {
    data: history = [],
    isLoading,
    isError,
  } = useLeaveBalanceHistory(employeeId);

  return (
    <Card>
      <CardContent className="space-y-4 p-5">
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-slate-500" />
          <div>
            <h2 className="font-semibold text-slate-900">Adjustment History</h2>
            <p className="text-sm text-slate-500">
              Previous leave balance changes
            </p>
          </div>
        </div>

        {isLoading && (
          <p className="text-sm text-slate-500">
            Loading adjustment history...
          </p>
        )}

        {isError && (
          <p className="text-sm text-red-600">
            Unable to load adjustment history.
          </p>
        )}

        {!isLoading && !isError && history.length === 0 && (
          <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
            No balance adjustments have been made for this employee.
          </p>
        )}

        {history.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="px-3 py-3">Date</th>
                  <th className="px-3 py-3">Adjustment</th>
                  <th className="px-3 py-3">Reason</th>
                  <th className="px-3 py-3">Adjusted by</th>
                </tr>
              </thead>

              <tbody>
                {history.map((item) => (
                  <tr key={item._id} className="border-b border-slate-100">
                    <td className="whitespace-nowrap px-3 py-3 text-slate-600">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </td>

                    <td className="px-3 py-3">
                      <Badge
                        variant={item.adjustment > 0 ? "success" : "warning"}
                      >
                        {item.adjustment > 0 ? "+" : ""}
                        {item.adjustment} days
                      </Badge>
                    </td>

                    <td className="px-3 py-3 text-slate-700">{item.reason}</td>

                    <td className="px-3 py-3 text-slate-500">
                      {typeof item.adjustedBy === "string"
                        ? item.adjustedBy
                        : `${item.adjustedBy.firstName} ${item.adjustedBy.lastName}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
