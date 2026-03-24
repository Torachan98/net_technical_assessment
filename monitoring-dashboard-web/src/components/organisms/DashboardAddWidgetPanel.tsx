import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { fetchDataSources } from "@/api/dataSourcesApi";
import { createWidget } from "@/api/widgetsApi";
import { WidgetType, type WidgetTypeN } from "@/api/types";
import {
  barChartMappingHint,
  defaultMappingByWidgetType,
  gaugeMappingHint,
  lineChartMappingHint,
  lineChartMappingPresets,
  type LineChartPresetId,
} from "@/lib/widgetMappingDefaults";
import { Button } from "@/components/atoms/Button";
import { Input } from "@/components/atoms/Input";
import { Textarea } from "@/components/atoms/Textarea";
import { Card, CardBody } from "@/components/molecules/Card";
import { FormField } from "@/components/molecules/FormField";

export function DashboardAddWidgetPanel({
  dashboardId,
  nextSortOrder,
}: {
  dashboardId: string;
  nextSortOrder: number;
}) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const { data: sources } = useQuery({ queryKey: ["datasources"], queryFn: fetchDataSources });

  const [title, setTitle] = useState("New KPI");
  const [dataSourceId, setDataSourceId] = useState("");
  const [widgetType, setWidgetType] = useState<WidgetTypeN>(WidgetType.KpiCard);
  const [refreshIntervalSeconds, setRefreshIntervalSeconds] = useState(15);
  const [mappingJson, setMappingJson] = useState(defaultMappingByWidgetType[WidgetType.KpiCard]);
  const [linePreset, setLinePreset] = useState<LineChartPresetId>("arraySeries");
  const [thresholdJson, setThresholdJson] = useState(`{"warn":70,"critical":90}`);

  useEffect(() => {
    if (widgetType === WidgetType.LineChart || widgetType === WidgetType.BarChart) {
      setLinePreset("arraySeries");
      setMappingJson(lineChartMappingPresets.arraySeries);
    } else {
      setMappingJson(defaultMappingByWidgetType[widgetType] ?? "{}");
    }
  }, [widgetType]);

  useEffect(() => {
    if (sources?.length && !dataSourceId) setDataSourceId(sources[0].id);
  }, [sources, dataSourceId]);

  const mut = useMutation({
    mutationFn: () =>
      createWidget(dashboardId, {
        title: title.trim(),
        dataSourceId,
        widgetType,
        refreshIntervalSeconds,
        mappingJson: mappingJson.trim() || undefined,
        thresholdJson:
          (widgetType === WidgetType.KpiCard || widgetType === WidgetType.GaugeCard) && thresholdJson.trim()
            ? thresholdJson.trim()
            : null,
        sortOrder: nextSortOrder,
      }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["dashboard", dashboardId] });
      await qc.invalidateQueries({ queryKey: ["dashboards"] });
      setOpen(false);
      setTitle("New KPI");
      setMappingJson(defaultMappingByWidgetType[WidgetType.KpiCard]);
    },
  });

  if (!open) {
    return (
      <div className="mb-4">
        <Button variant="secondary" onClick={() => setOpen(true)}>
          Add widget
        </Button>
      </div>
    );
  }

  return (
    <Card className="mb-6">
      <CardBody className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-white">Add widget</h2>
          <Button variant="ghost" className="text-xs" onClick={() => setOpen(false)}>
            Close
          </Button>
        </div>
        <p className="text-xs text-slate-500">
          Set <strong className="font-medium text-slate-300">mapping JSON</strong> so the widget knows how to read your
          data source <code className="text-slate-400">payload</code> (paths are relative to that object).
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <FormField label="Title">
            <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          </FormField>
          <FormField label="Data source">
            <select
              className="w-full rounded-lg border border-slate-700 bg-surface-muted px-3 py-2 text-sm text-slate-100"
              value={dataSourceId}
              onChange={(e) => setDataSourceId(e.target.value)}
            >
              {sources?.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="Widget type">
            <select
              className="w-full rounded-lg border border-slate-700 bg-surface-muted px-3 py-2 text-sm text-slate-100"
              value={String(widgetType)}
              onChange={(e) => {
                const next = Number(e.target.value) as WidgetTypeN;
                setWidgetType(next);
                if (next === WidgetType.LineChart) setTitle("Monitoring chart");
                if (next === WidgetType.BarChart) setTitle("Bar chart");
                if (next === WidgetType.GaugeCard) setTitle("Gauge");
                if (next === WidgetType.Table) setTitle("New table");
                if (next === WidgetType.StatusCard) setTitle("Service status");
                if (next === WidgetType.KpiCard) setTitle("New KPI");
              }}
            >
              <option value={String(WidgetType.KpiCard)}>KPI card</option>
              <option value={String(WidgetType.LineChart)}>Line chart</option>
              <option value={String(WidgetType.BarChart)}>Bar chart</option>
              <option value={String(WidgetType.GaugeCard)}>Gauge (semi-circle)</option>
              <option value={String(WidgetType.Table)}>Table</option>
              <option value={String(WidgetType.StatusCard)}>Status card</option>
            </select>
          </FormField>
          <FormField label="Refresh interval (s)">
            <Input
              type="number"
              min={5}
              value={refreshIntervalSeconds}
              onChange={(e) => setRefreshIntervalSeconds(Number(e.target.value) || 30)}
            />
          </FormField>
        </div>
        {widgetType === WidgetType.LineChart || widgetType === WidgetType.BarChart ? (
          <div className="space-y-2">
            <FormField label="Series preset (line & bar)">
              <select
                className="w-full rounded-lg border border-slate-700 bg-surface-muted px-3 py-2 text-sm text-slate-100"
                value={linePreset}
                onChange={(e) => {
                  const id = e.target.value as LineChartPresetId;
                  setLinePreset(id);
                  setMappingJson(lineChartMappingPresets[id]);
                }}
              >
                <option value="arraySeries">Auto (infer series path & x/y keys)</option>
                <option value="objectTimeSeries">Object time series (Alpha Vantage–style)</option>
              </select>
            </FormField>
            <p className="text-xs text-slate-500">
              {widgetType === WidgetType.LineChart ? lineChartMappingHint : barChartMappingHint}
            </p>
          </div>
        ) : null}
        {widgetType === WidgetType.GaugeCard ? (
          <p className="text-xs text-slate-500">{gaugeMappingHint}</p>
        ) : null}
        <FormField label="Mapping JSON">
          <Textarea
            rows={
              widgetType === WidgetType.LineChart ||
              widgetType === WidgetType.BarChart ||
              widgetType === WidgetType.GaugeCard
                ? 5
                : 3
            }
            className="font-mono text-xs"
            value={mappingJson}
            onChange={(e) => setMappingJson(e.target.value)}
            spellCheck={false}
          />
        </FormField>
        {widgetType === WidgetType.KpiCard || widgetType === WidgetType.GaugeCard ? (
          <FormField label="Threshold JSON (optional — warn / critical for colors)">
            <Textarea rows={2} className="font-mono text-xs" value={thresholdJson} onChange={(e) => setThresholdJson(e.target.value)} />
          </FormField>
        ) : null}
        <Button onClick={() => mut.mutate()} disabled={mut.isPending || !dataSourceId}>
          {mut.isPending ? "Saving…" : "Create widget"}
        </Button>
      </CardBody>
    </Card>
  );
}
