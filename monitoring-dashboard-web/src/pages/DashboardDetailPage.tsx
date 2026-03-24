import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchDashboard } from "@/api/dashboardsApi";
import { deleteWidget } from "@/api/widgetsApi";
import { Button } from "@/components/atoms/Button";
import { Spinner } from "@/components/atoms/Spinner";
import { DashboardAddWidgetPanel } from "@/components/organisms/DashboardAddWidgetPanel";
import { DashboardWidgetsSortable } from "@/components/organisms/DashboardWidgetsSortable";
import { EmptyState } from "@/components/molecules/EmptyState";
import { AppShellTemplate } from "@/components/templates/AppShellTemplate";

export function DashboardDetailPage() {
  const { id } = useParams<{ id: string }>();
  const qc = useQueryClient();
  const [editingWidgetId, setEditingWidgetId] = useState<string | null>(null);
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["dashboard", id],
    queryFn: () => fetchDashboard(id!),
    enabled: !!id,
  });

  const del = useMutation({
    mutationFn: (widgetId: string) => deleteWidget(widgetId),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["dashboard", id] });
      await qc.invalidateQueries({ queryKey: ["dashboards"] });
    },
    onError: (err: Error) => {
      window.alert(err.message || "Could not remove widget. Check your connection and try again.");
    },
  });

  if (!id) return null;

  const nextOrder = data?.widgets.length ?? 0;

  return (
    <AppShellTemplate
      title={data?.name ?? "Dashboard"}
      subtitle="Add REST endpoints under Data sources, then attach them to widgets here. REST widgets update in real time over SignalR; mock JSON uses the refresh interval."
    >
      <div className="mb-4">
        <Link to="/app/dashboards">
          <Button variant="ghost" className="px-0 text-sm text-slate-400 hover:text-white">
            ← Back to dashboards
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Spinner className="h-8 w-8" />
        </div>
      ) : isError ? (
        <p className="text-sm text-red-400">{(error as Error).message}</p>
      ) : data ? (
        <>
          <DashboardAddWidgetPanel dashboardId={id} nextSortOrder={nextOrder} />
          {!data.widgets.length ? (
            <EmptyState
              title="No widgets on this board"
              description="Create a data source with your JSON URL on the Data sources page, then add a widget and map fields to your payload."
            />
          ) : (
            <DashboardWidgetsSortable
              dashboardId={id}
              widgets={data.widgets}
              editingWidgetId={editingWidgetId}
              setEditingWidgetId={setEditingWidgetId}
              onRemove={(w) => {
                if (confirm(`Remove widget “${w.title}”?`)) del.mutate(w.id);
              }}
              removePendingId={del.isPending && del.variables ? del.variables : null}
            />
          )}
        </>
      ) : null}
    </AppShellTemplate>
  );
}
