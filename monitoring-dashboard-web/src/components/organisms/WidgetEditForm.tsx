import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { fetchDataSources } from "@/api/dataSourcesApi";
import { updateWidget } from "@/api/widgetsApi";
import type { WidgetDto } from "@/api/types";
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

export function WidgetEditForm({
  widget,
  dashboardId,
  onClose,
}: {
  widget: WidgetDto;
  dashboardId: string;
  onClose: () => void;
}) {
  const qc = useQueryClient();
  const { data: sources } = useQuery({ queryKey: ["datasources"], queryFn: fetchDataSources });

  const [title, setTitle] = useState(widget.title);
  const [dataSourceId, setDataSourceId] = useState(widget.dataSourceId);
  const [widgetType, setWidgetType] = useState<WidgetTypeN>(widget.widgetType);
  const [refreshIntervalSeconds, setRefreshIntervalSeconds] = useState(widget.refreshIntervalSeconds);
  const [mappingJson, setMappingJson] = useState(widget.mappingJson);
  const [linePreset, setLinePreset] = useState<LineChartPresetId>(() =>
    (widget.widgetType === WidgetType.LineChart || widget.widgetType === WidgetType.BarChart) &&
    (widget.mappingJson.includes("__key__") || widget.mappingJson.includes("Time Series"))
      ? "objectTimeSeries"
      : "arraySeries"
  );
  const [thresholdJson, setThresholdJson] = useState(widget.thresholdJson ?? `{"warn":70,"critical":90}`);

  useEffect(() => {
    setTitle(widget.title);
    setDataSourceId(widget.dataSourceId);
    setWidgetType(widget.widgetType);
    setRefreshIntervalSeconds(widget.refreshIntervalSeconds);
    setMappingJson(widget.mappingJson);
    setLinePreset(
      (widget.widgetType === WidgetType.LineChart || widget.widgetType === WidgetType.BarChart) &&
        (widget.mappingJson.includes("__key__") || widget.mappingJson.includes("Time Series"))
        ? "objectTimeSeries"
        : "arraySeries"
    );
    setThresholdJson(widget.thresholdJson ?? `{"warn":70,"critical":90}`);
  }, [widget]);

  const mut = useMutation({
    mutationFn: () =>
      updateWidget(widget.id, {
        title: title.trim(),
        dataSourceId,
        widgetType,
        refreshIntervalSeconds,
        mappingJson: mappingJson.trim() || defaultMappingByWidgetType[widgetType] || "{}",
        thresholdJson:
          (widgetType === WidgetType.KpiCard || widgetType === WidgetType.GaugeCard) && thresholdJson.trim()
            ? thresholdJson.trim()
            : null,
        sortOrder: widget.sortOrder,
      }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["dashboard", dashboardId] });
      await qc.invalidateQueries({ queryKey: ["dashboards"] });
      onClose();
    },
  });

  return (
    <Card className="mb-2 border border-slate-600">
      <CardBody className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-white">Edit widget</h3>
          <Button variant="ghost" className="text-xs" type="button" onClick={onClose}>
            Cancel
          </Button>
        </div>
        <p className="text-xs text-slate-500">
          Point this widget at a data source you configured under Data sources (REST URL is stored there, not in
          appsettings).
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
                if (next === WidgetType.LineChart || next === WidgetType.BarChart) {
                  setLinePreset("arraySeries");
                  setMappingJson(lineChartMappingPresets.arraySeries);
                } else {
                  setMappingJson(defaultMappingByWidgetType[next] ?? "{}");
                }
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
        {widgetType === WidgetType.LineChart ? (
          <p className="text-xs text-slate-500">{lineChartMappingHint}</p>
        ) : null}
        {widgetType === WidgetType.BarChart ? (
          <p className="text-xs text-slate-500">{barChartMappingHint}</p>
        ) : null}
        {widgetType === WidgetType.KpiCard || widgetType === WidgetType.GaugeCard ? (
          <FormField label="Threshold JSON (optional — warn / critical for KPI & gauge colors)">
            <Textarea rows={2} className="font-mono text-xs" value={thresholdJson} onChange={(e) => setThresholdJson(e.target.value)} />
          </FormField>
        ) : null}
        <Button onClick={() => mut.mutate()} disabled={mut.isPending || !dataSourceId}>
          {mut.isPending ? "Saving…" : "Save changes"}
        </Button>
      </CardBody>
    </Card>
  );
}
