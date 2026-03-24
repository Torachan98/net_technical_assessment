import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  createDashboard,
  deleteDashboard,
  fetchDashboards,
  renameDashboard,
} from "@/api/dashboardsApi";
import { Button } from "@/components/atoms/Button";
import { Input } from "@/components/atoms/Input";
import { Spinner } from "@/components/atoms/Spinner";
import { Card, CardBody } from "@/components/molecules/Card";
import { EmptyState } from "@/components/molecules/EmptyState";
import { FormField } from "@/components/molecules/FormField";
import { AppShellTemplate } from "@/components/templates/AppShellTemplate";

export function DashboardListPage() {
  const qc = useQueryClient();
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["dashboards"],
    queryFn: fetchDashboards,
  });

  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const menuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (menuOpenId == null) return;
    const onDocMouseDown = (e: MouseEvent) => {
      const el = menuRefs.current[menuOpenId];
      if (el && !el.contains(e.target as Node)) setMenuOpenId(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpenId(null);
    };
    document.addEventListener("mousedown", onDocMouseDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocMouseDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpenId]);

  const createMut = useMutation({
    mutationFn: () => createDashboard(newName.trim()),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["dashboards"] });
      setNewName("");
      setCreating(false);
    },
  });

  const renameMut = useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => renameDashboard(id, name),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["dashboards"] });
      setRenamingId(null);
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => deleteDashboard(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["dashboards"] });
    },
  });

  return (
    <AppShellTemplate
      title="Dashboards"
      subtitle="Create and open monitoring boards wired to your data sources."
    >
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500">
          {data?.length ?? 0} board{(data?.length ?? 0) === 1 ? "" : "s"}
        </p>
        <Button className="w-full shrink-0 sm:w-auto" onClick={() => setCreating(true)}>
          New dashboard
        </Button>
      </div>

      {creating ? (
        <Card className="mb-6">
          <CardBody className="space-y-3">
            <FormField label="Dashboard name">
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Production health"
                autoFocus
              />
            </FormField>
            <div className="flex gap-2">
              <Button
                onClick={() => createMut.mutate()}
                disabled={!newName.trim() || createMut.isPending}
              >
                {createMut.isPending ? "Creating…" : "Create"}
              </Button>
              <Button variant="ghost" onClick={() => setCreating(false)}>
                Cancel
              </Button>
            </div>
          </CardBody>
        </Card>
      ) : null}

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Spinner className="h-8 w-8" />
        </div>
      ) : isError ? (
        <p className="text-sm text-red-400">{(error as Error).message}</p>
      ) : !data?.length ? (
        <EmptyState
          title="No dashboards yet"
          description="Create a dashboard to arrange KPIs, charts, tables, and status cards."
          action={<Button onClick={() => setCreating(true)}>New dashboard</Button>}
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data.map((d) => (
            <li key={d.id}>
              <Card className="relative transition hover:border-slate-600">
                <CardBody className="space-y-3">
                  {renamingId === d.id ? (
                    <div className="space-y-2">
                      <Input
                        value={renameValue}
                        onChange={(e) => setRenameValue(e.target.value)}
                        autoFocus
                      />
                      <div className="flex gap-2">
                        <Button
                          className="text-xs"
                          onClick={() =>
                            renameMut.mutate({ id: d.id, name: renameValue.trim() || d.name })
                          }
                          disabled={renameMut.isPending}
                        >
                          Save
                        </Button>
                        <Button variant="ghost" className="text-xs" onClick={() => setRenamingId(null)}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start gap-2">
                        <Link to={`/app/dashboards/${d.id}`} className="min-w-0 flex-1">
                          <h2 className="text-base font-semibold text-white hover:text-accent">{d.name}</h2>
                          <p className="mt-1 text-xs text-slate-500">
                            {d.widgetCount} widget{d.widgetCount === 1 ? "" : "s"} · Updated{" "}
                            {new Date(d.updatedAt).toLocaleString()}
                          </p>
                        </Link>
                        <div
                          ref={(el) => {
                            menuRefs.current[d.id] = el;
                          }}
                          className="relative shrink-0"
                        >
                          <Button
                            type="button"
                            variant="ghost"
                            className="h-8 w-8 shrink-0 rounded-lg p-0 text-slate-400 hover:bg-slate-800 hover:text-white"
                            aria-label="Dashboard actions"
                            aria-haspopup="menu"
                            aria-expanded={menuOpenId === d.id}
                            onClick={() => setMenuOpenId((cur) => (cur === d.id ? null : d.id))}
                          >
                            <svg
                              className="mx-auto h-5 w-5"
                              viewBox="0 0 24 24"
                              fill="currentColor"
                              aria-hidden
                            >
                              <circle cx="12" cy="5" r="2" />
                              <circle cx="12" cy="12" r="2" />
                              <circle cx="12" cy="19" r="2" />
                            </svg>
                          </Button>
                          {menuOpenId === d.id ? (
                            <div
                              role="menu"
                              className="absolute right-0 top-full z-10 mt-1 min-w-[10rem] rounded-lg border border-slate-700 bg-surface py-1 shadow-lg shadow-black/40"
                            >
                              <button
                                type="button"
                                role="menuitem"
                                className="flex w-full px-3 py-2 text-left text-sm text-slate-100 hover:bg-slate-800"
                                onClick={() => {
                                  setMenuOpenId(null);
                                  setRenamingId(d.id);
                                  setRenameValue(d.name);
                                }}
                              >
                                Rename
                              </button>
                              <button
                                type="button"
                                role="menuitem"
                                className="flex w-full px-3 py-2 text-left text-sm text-red-300 hover:bg-slate-800"
                                disabled={deleteMut.isPending}
                                onClick={() => {
                                  setMenuOpenId(null);
                                  if (confirm(`Delete “${d.name}” and its widgets?`)) deleteMut.mutate(d.id);
                                }}
                              >
                                Delete
                              </button>
                            </div>
                          ) : null}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Link to={`/app/dashboards/${d.id}`}>
                          <Button variant="ghost" className="text-xs">
                            Open
                          </Button>
                        </Link>
                      </div>
                    </>
                  )}
                </CardBody>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </AppShellTemplate>
  );
}
