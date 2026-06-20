import { auth } from "@/lib/auth";
import { KpiWidget } from "@/components/app/kpi-widget";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
  TableWrapper,
} from "@/components/ui/table";
import {
  DollarSign,
  Target,
  Percent,
  BarChart3,
  TrendingUp,
  Inbox,
} from "lucide-react";

export default async function DashboardPage() {
  const session = await auth();
  const firstName = session?.user?.name?.split(" ")[0] ?? "Trader";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold text-fg">
          Welcome, {firstName}
        </h1>
        <p className="text-sm text-fg-muted">
          Here&apos;s your trading overview.
        </p>
      </div>

      {/* KPI row — empty state for M1 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiWidget label="Net Profit" icon={DollarSign} value="—" loading />
        <KpiWidget label="Win Rate" icon={Target} value="—" loading />
        <KpiWidget label="Profit Factor" icon={Percent} value="—" loading />
        <KpiWidget label="Total Trades" icon={BarChart3} value="—" loading />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Equity curve — empty */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Equity Curve</CardTitle>
            <TrendingUp className="h-4 w-4 text-fg-subtle" />
          </CardHeader>
          <CardContent>
            <EmptyState
              icon={Inbox}
              title="No equity data yet"
              description="Your equity curve will appear here once you start journaling trades."
            />
          </CardContent>
        </Card>

        {/* Recent trades — empty with header visible */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Trades</CardTitle>
          </CardHeader>
          <CardContent>
            <TableWrapper>
              <Table>
                <THead>
                  <TR>
                    <TH>Symbol</TH>
                    <TH>Direction</TH>
                    <TH>P&amp;L</TH>
                  </TR>
                </THead>
                <TBody>
                  <TR>
                    <TD colSpan={3} className="text-center text-fg-subtle">
                      No trades recorded yet
                    </TD>
                  </TR>
                </TBody>
              </Table>
            </TableWrapper>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
