import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
  TableWrapper,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Inbox } from "lucide-react";

export default function DevUIPage() {
  return (
    <main className="mx-auto max-w-4xl space-y-10 p-8">
      <header>
        <h1 className="text-2xl font-semibold text-fg">
          Design System · Terminal Pro
        </h1>
        <p className="text-sm text-fg-muted">
          Internal showcase. Removed from prod concerns — route group is not
          linked anywhere.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-sm font-medium uppercase tracking-wide text-fg-muted">
          Buttons
        </h2>
        <div className="flex flex-wrap gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button loading>Loading</Button>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium uppercase tracking-wide text-fg-muted">
          Badges
        </h2>
        <div className="flex flex-wrap gap-3">
          <Badge variant="profit">+$1,200</Badge>
          <Badge variant="loss">-$400</Badge>
          <Badge variant="accent">Long</Badge>
          <Badge variant="neutral">Open</Badge>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium uppercase tracking-wide text-fg-muted">
          Inputs
        </h2>
        <div className="grid max-w-md gap-3">
          <Input label="Email" placeholder="you@example.com" />
          <Input
            label="Entry Price"
            mono
            placeholder="0.0000"
            hint="Monospace for numerics"
          />
          <Input label="With error" error="Something went wrong" defaultValue="bad" />
          <PasswordInput label="Password" name="pw" />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium uppercase tracking-wide text-fg-muted">
          Card
        </h2>
        <Card>
          <CardHeader>
            <CardTitle>Net Profit</CardTitle>
            <Badge variant="profit">▲ 12.4%</Badge>
          </CardHeader>
          <CardContent>
            <p className="font-mono text-2xl text-fg">+$24,580</p>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium uppercase tracking-wide text-fg-muted">
          Table
        </h2>
        <Card>
          <TableWrapper>
            <Table>
              <THead>
                <TR>
                  <TH>Symbol</TH>
                  <TH>Direction</TH>
                  <TH mono>P&amp;L</TH>
                  <TH>Status</TH>
                </TR>
              </THead>
              <TBody>
                <TR>
                  <TD>EURUSD</TD>
                  <TD>
                    <Badge variant="accent">Long</Badge>
                  </TD>
                  <TD mono className="text-profit">
                    +$320
                  </TD>
                  <TD>
                    <Badge variant="profit">Win</Badge>
                  </TD>
                </TR>
                <TR>
                  <TD>AAPL</TD>
                  <TD>
                    <Badge variant="neutral">Short</Badge>
                  </TD>
                  <TD mono className="text-loss">
                    -$120
                  </TD>
                  <TD>
                    <Badge variant="loss">Loss</Badge>
                  </TD>
                </TR>
              </TBody>
            </Table>
          </TableWrapper>
        </Card>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium uppercase tracking-wide text-fg-muted">
          Skeleton &amp; Empty State
        </h2>
        <div className="flex gap-4">
          <Skeleton className="h-10 w-40" />
          <EmptyState
            icon={Inbox}
            title="No trades yet"
            description="Your stats will appear here once you start journaling."
          />
        </div>
      </section>
    </main>
  );
}
