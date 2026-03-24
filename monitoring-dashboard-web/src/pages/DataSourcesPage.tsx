import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  createDataSource,
  deleteDataSource,
  fetchDataSources,
  testDataSource,
  updateDataSource,
  type UpsertDataSourceBody,
} from "@/api/dataSourcesApi";
import type { DataSourceDto } from "@/api/types";
import { DataSourceType } from "@/api/types";
import { Button } from "@/components/atoms/Button";
import { Input } from "@/components/atoms/Input";
import { Spinner } from "@/components/atoms/Spinner";
import { Textarea } from "@/components/atoms/Textarea";
import { Card, CardBody } from "@/components/molecules/Card";
import { EmptyState } from "@/components/molecules/EmptyState";
import { FormField } from "@/components/molecules/FormField";
import { AppShellTemplate } from "@/components/templates/AppShellTemplate";

const defaultMock = `{\n  "value": 42,\n  "status": "ok"\n}`;

const defaultMappingRules = `{
  "labelField": "title",
  "valueField": "id",
  "timestampField": ""
}`;

const schema = z
  .object({
    name: z.string().min(1),
    description: z.string().optional(),
    isEnabled: z.boolean(),
    type: z.coerce.number(),
    endpointUrl: z.string().optional(),
    headersJson: z.string().optional(),
    refreshIntervalSeconds: z.coerce.number().min(5).max(3600),
    fieldMappingJson: z.string().min(1),
    mappingRulesJson: z.string().min(1),
    mockPayloadJson: z.string().optional(),
  })
  .superRefine((val, ctx) => {
    if (val.type === DataSourceType.RestJson && !val.endpointUrl?.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "URL required for REST", path: ["endpointUrl"] });
    }
    if (val.type === DataSourceType.Mock && !val.mockPayloadJson?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "JSON payload required for mock",
        path: ["mockPayloadJson"],
      });
    }
  });

type FormValues = z.infer<typeof schema>;

const emptyForm: FormValues = {
  name: "",
  description: "",
  isEnabled: true,
  type: DataSourceType.RestJson,
  endpointUrl: "",
  headersJson: "",
  refreshIntervalSeconds: 15,
  fieldMappingJson: "{}",
  mappingRulesJson: defaultMappingRules,
  mockPayloadJson: defaultMock,
};

type HeaderRow = { name: string; value: string };

export function DataSourcesPage() {
  const qc = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [headerRows, setHeaderRows] = useState<HeaderRow[]>([]);
  const [lastTestedId, setLastTestedId] = useState<string | null>(null);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["datasources"],
    queryFn: fetchDataSources,
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: emptyForm,
  });

  const createMut = useMutation({
    mutationFn: (body: UpsertDataSourceBody) => createDataSource(body),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["datasources"] });
      form.reset(emptyForm);
      setHeaderRows([]);
    },
  });

  const updateMut = useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpsertDataSourceBody }) => updateDataSource(id, body),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["datasources"] });
      setEditingId(null);
      form.reset(emptyForm);
      setHeaderRows([]);
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => deleteDataSource(id),
    onSuccess: async () => await qc.invalidateQueries({ queryKey: ["datasources"] }),
  });

  const testMut = useMutation({
    mutationFn: (id: string) => testDataSource(id),
  });

  const onSubmit = form.handleSubmit((values) => {
    const headers = headerRows.filter((h) => h.name.trim()).map((h) => ({ name: h.name.trim(), value: h.value }));
    const body: UpsertDataSourceBody = {
      name: values.name.trim(),
      description: values.description?.trim() || null,
      isEnabled: values.isEnabled,
      type: values.type,
      endpointUrl: values.endpointUrl?.trim() || null,
      httpMethod: 0,
      headersJson: values.headersJson?.trim() || null,
      headers,
      refreshIntervalSeconds: values.refreshIntervalSeconds,
      fieldMappingJson: values.fieldMappingJson.trim() || "{}",
      mappingRulesJson: values.mappingRulesJson.trim() || "{}",
      mockPayloadJson: values.type === DataSourceType.Mock ? values.mockPayloadJson ?? null : null,
    };
    if (editingId) updateMut.mutate({ id: editingId, body });
    else createMut.mutate(body);
  });

  function startEdit(ds: DataSourceDto) {
    setEditingId(ds.id);
    setHeaderRows(ds.headers?.length ? ds.headers.map((h) => ({ name: h.name, value: h.value })) : []);
    form.reset({
      name: ds.name,
      description: ds.description ?? "",
      isEnabled: ds.isEnabled,
      type: ds.type,
      endpointUrl: ds.endpointUrl ?? "",
      headersJson: ds.headersJson ?? "",
      refreshIntervalSeconds: ds.refreshIntervalSeconds,
      fieldMappingJson: ds.fieldMappingJson,
      mappingRulesJson: ds.mappingRulesJson || defaultMappingRules,
      mockPayloadJson: ds.mockPayloadJson ?? defaultMock,
    });
  }

  function cancelEdit() {
    setEditingId(null);
    form.reset(emptyForm);
    setHeaderRows([]);
  }

  const busy = createMut.isPending || updateMut.isPending;

  return (
    <AppShellTemplate
      title="Data sources"
      subtitle="Public JSON GET endpoints only. URLs and snapshots are stored in SQL Server; the background job polls and SignalR pushes updates to open dashboards."
    >
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-1">
          <CardBody className="space-y-4">
            <h2 className="text-sm font-semibold text-white">{editingId ? "Edit source" : "New source"}</h2>
            <form className="space-y-3" onSubmit={onSubmit}>
              <FormField label="Name" error={form.formState.errors.name?.message}>
                <Input {...form.register("name")} />
              </FormField>
              <FormField label="Description" error={form.formState.errors.description?.message}>
                <Textarea rows={2} placeholder="Optional" {...form.register("description")} />
              </FormField>
              <FormField label="Enabled">
                <label className="flex items-center gap-2 text-sm text-slate-300">
                  <input type="checkbox" {...form.register("isEnabled")} />
                  Collect on schedule when enabled
                </label>
              </FormField>
              <FormField label="Type">
                <select
                  className="w-full rounded-lg border border-slate-700 bg-surface-muted px-3 py-2 text-sm text-slate-100"
                  {...form.register("type", { valueAsNumber: true })}
                >
                  <option value={DataSourceType.Mock}>Mock / demo JSON</option>
                  <option value={DataSourceType.RestJson}>REST JSON (GET only)</option>
                </select>
              </FormField>
              {Number(form.watch("type")) === DataSourceType.RestJson ? (
                <FormField label="API URL" error={form.formState.errors.endpointUrl?.message}>
                  <Input placeholder="https://api.example.com/metrics" {...form.register("endpointUrl")} />
                </FormField>
              ) : (
                <FormField label="Mock JSON body" error={form.formState.errors.mockPayloadJson?.message}>
                  <Textarea rows={8} className="font-mono text-xs" {...form.register("mockPayloadJson")} />
                </FormField>
              )}
              <FormField label="HTTP method">
                <Input value="GET" readOnly className="opacity-70" title="MVP supports GET only for REST" />
              </FormField>
              <div className="space-y-2">
                <p className="text-xs font-medium text-slate-400">Optional headers (key / value)</p>
                {headerRows.map((row, i) => (
                  <div key={i} className="flex gap-2">
                    <Input
                      placeholder="Name"
                      value={row.name}
                      onChange={(e) => {
                        const next = [...headerRows];
                        next[i] = { ...next[i], name: e.target.value };
                        setHeaderRows(next);
                      }}
                    />
                    <Input
                      placeholder="Value"
                      value={row.value}
                      onChange={(e) => {
                        const next = [...headerRows];
                        next[i] = { ...next[i], value: e.target.value };
                        setHeaderRows(next);
                      }}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      className="shrink-0 text-xs"
                      onClick={() => setHeaderRows((r) => r.filter((_, j) => j !== i))}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
                <Button type="button" variant="secondary" className="text-xs" onClick={() => setHeaderRows((r) => [...r, { name: "", value: "" }])}>
                  Add header
                </Button>
              </div>
              <FormField label="Legacy headers JSON (optional)" error={form.formState.errors.headersJson?.message}>
                <Textarea
                  rows={2}
                  className="font-mono text-xs"
                  placeholder='{"Accept":"application/json"}'
                  {...form.register("headersJson")}
                />
              </FormField>
              <FormField label="Polling interval (seconds)" error={form.formState.errors.refreshIntervalSeconds?.message}>
                <Input type="number" {...form.register("refreshIntervalSeconds", { valueAsNumber: true })} />
              </FormField>
              <FormField label="Widget field mapping (JSON)" error={form.formState.errors.fieldMappingJson?.message}>
                <Textarea rows={2} className="font-mono text-xs" {...form.register("fieldMappingJson")} />
              </FormField>
              <FormField label="Collector mapping rules (JSON)" error={form.formState.errors.mappingRulesJson?.message}>
                <Textarea rows={5} className="font-mono text-xs" {...form.register("mappingRulesJson")} />
                <p className="mt-1 text-xs text-slate-500">
                  Dot paths into the JSON root: labelField, valueField, timestampField (e.g. &quot;data.price&quot;).
                </p>
              </FormField>
              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={busy}>
                  {busy ? "Saving…" : editingId ? "Update" : "Create"}
                </Button>
                {editingId ? (
                  <Button type="button" variant="ghost" onClick={cancelEdit}>
                    Cancel
                  </Button>
                ) : null}
              </div>
            </form>
          </CardBody>
        </Card>

        <div className="space-y-4 xl:col-span-2">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Spinner className="h-8 w-8" />
            </div>
          ) : isError ? (
            <p className="text-sm text-red-400">{(error as Error).message}</p>
          ) : !data?.length ? (
            <EmptyState title="No data sources" description="Create a REST URL or mock JSON. The server stores snapshots and notifies the UI over SignalR." />
          ) : (
            <ul className="space-y-3">
              {data.map((ds) => (
                <li key={ds.id}>
                  <Card>
                    <CardBody className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <h3 className="font-medium text-slate-100">{ds.name}</h3>
                        {ds.description ? <p className="mt-1 text-xs text-slate-500">{ds.description}</p> : null}
                        <p className="mt-1 text-xs text-slate-500">
                          {ds.isEnabled ? "Enabled" : "Disabled"} · {ds.type === DataSourceType.Mock ? "Mock" : "REST GET"} ·
                          every {ds.refreshIntervalSeconds}s
                        </p>
                        {ds.endpointUrl ? (
                          <p className="mt-1 break-all text-xs text-slate-400">{ds.endpointUrl}</p>
                        ) : null}
                        {ds.lastFetchedAt ? (
                          <p className="mt-1 text-xs text-slate-500">
                            Last fetch: {new Date(ds.lastFetchedAt).toLocaleString()}
                            {ds.lastSuccessAt ? ` · Last OK: ${new Date(ds.lastSuccessAt).toLocaleString()}` : ""}
                          </p>
                        ) : null}
                        {ds.lastErrorMessage ? (
                          <p className="mt-1 text-xs text-amber-300">{ds.lastErrorMessage}</p>
                        ) : null}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="secondary"
                          className="text-xs"
                          disabled={testMut.isPending}
                          onClick={() => {
                            setLastTestedId(ds.id);
                            testMut.mutate(ds.id);
                          }}
                        >
                          {testMut.isPending && lastTestedId === ds.id ? "Testing…" : "Test"}
                        </Button>
                        <Button variant="secondary" className="text-xs" onClick={() => startEdit(ds)}>
                          Edit
                        </Button>
                        <Button
                          variant="danger"
                          className="text-xs"
                          onClick={() => {
                            if (confirm(`Delete “${ds.name}”?`)) deleteMut.mutate(ds.id);
                          }}
                          disabled={deleteMut.isPending}
                        >
                          Delete
                        </Button>
                      </div>
                    </CardBody>
                  </Card>
                  {lastTestedId === ds.id && testMut.data ? (
                    <Card className="mt-2 border border-slate-700">
                      <CardBody className="text-xs font-mono text-slate-300">
                        {testMut.data.error ? (
                          <p className="text-amber-300">{testMut.data.error}</p>
                        ) : (
                          <pre className="max-h-40 overflow-auto whitespace-pre-wrap break-all">
                            {JSON.stringify(testMut.data.payload ?? testMut.data.mappedValues, null, 2)}
                          </pre>
                        )}
                      </CardBody>
                    </Card>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </AppShellTemplate>
  );
}
