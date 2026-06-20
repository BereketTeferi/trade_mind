import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { type LucideIcon } from "lucide-react";
import { type ReactNode } from "react";

export function KpiWidget({
  label,
  value,
  icon: Icon,
  accent,
  loading,
}: {
  label: string;
  value?: ReactNode;
  icon: LucideIcon;
  accent?: "profit" | "loss" | "neutral";
  loading?: boolean;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{label}</CardTitle>
        <Icon className="h-4 w-4 text-fg-subtle" />
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-8 w-24" />
        ) : (
          <span
            className={
              accent === "profit"
                ? "font-mono text-2xl text-profit"
                : accent === "loss"
                  ? "font-mono text-2xl text-loss"
                  : "font-mono text-2xl text-fg"
            }
          >
            {value}
          </span>
        )}
      </CardContent>
    </Card>
  );
}
