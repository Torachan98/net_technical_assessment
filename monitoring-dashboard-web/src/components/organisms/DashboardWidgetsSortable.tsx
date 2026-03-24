import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  type DragEndEvent,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Dispatch, ReactNode, SetStateAction } from "react";
import { updateWidget, upsertBodyFromWidget } from "@/api/widgetsApi";
import type { DashboardDetail } from "@/api/types";
import { WidgetType, type WidgetDto } from "@/api/types";
import { Button } from "@/components/atoms/Button";
import { WidgetEditForm } from "@/components/organisms/WidgetEditForm";
import { WidgetRenderer } from "@/components/organisms/WidgetRenderer";

function DragHandle(props: React.HTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className="touch-none cursor-grab rounded px-1.5 py-1 text-slate-400 hover:bg-slate-700/80 hover:text-slate-200 active:cursor-grabbing"
      title="Drag to reorder"
      aria-label="Drag to reorder"
      {...props}
    >
      <span className="inline-block select-none text-xs leading-none tracking-tighter" aria-hidden>
        ⠿
      </span>
    </button>
  );
}

function SortableWidgetSlot({
  widget,
  dashboardId,
  editingWidgetId,
  setEditingWidgetId,
  onRemove,
  removePending,
}: {
  widget: WidgetDto;
  dashboardId: string;
  editingWidgetId: string | null;
  setEditingWidgetId: Dispatch<SetStateAction<string | null>>;
  onRemove: (w: WidgetDto) => void;
  removePending: boolean;
}) {
  const isEditing = editingWidgetId === widget.id;
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: widget.id,
    disabled: isEditing,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 1 : undefined,
  };

  const spanWide =
    widget.widgetType === WidgetType.LineChart || widget.widgetType === WidgetType.BarChart;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`space-y-2 ${spanWide ? "lg:col-span-2" : ""} ${isDragging ? "opacity-70" : ""}`}
    >
      {isEditing ? (
        <WidgetEditForm widget={widget} dashboardId={dashboardId} onClose={() => setEditingWidgetId(null)} />
      ) : null}
      <WidgetRenderer
        widget={widget}
        headerActions={
          <>
            <DragHandle {...attributes} {...listeners} />
            <Button
              type="button"
              variant="secondary"
              className="px-2 py-1.5 text-xs text-slate-100"
              onClick={() => setEditingWidgetId((cur) => (cur === widget.id ? null : widget.id))}
            >
              {isEditing ? "Close" : "Edit"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="px-2 py-1.5 text-xs text-slate-200 ring-1 ring-slate-600 hover:bg-slate-800 hover:text-red-300"
              onClick={() => onRemove(widget)}
              disabled={removePending}
            >
              {removePending ? "…" : "Remove"}
            </Button>
          </>
        }
      />
    </div>
  );
}

export function DashboardWidgetsSortable({
  dashboardId,
  widgets,
  editingWidgetId,
  setEditingWidgetId,
  onRemove,
  removePendingId,
}: {
  dashboardId: string;
  widgets: WidgetDto[];
  editingWidgetId: string | null;
  setEditingWidgetId: Dispatch<SetStateAction<string | null>>;
  onRemove: (w: WidgetDto) => void;
  removePendingId: string | null;
}) {
  const qc = useQueryClient();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const reorder = useMutation({
    mutationFn: async ({ previous, next }: { previous: WidgetDto[]; next: WidgetDto[] }) => {
      const tasks: Promise<unknown>[] = [];
      for (let i = 0; i < next.length; i++) {
        const w = next[i]!;
        const before = previous.find((p) => p.id === w.id);
        if (before && before.sortOrder !== i) {
          tasks.push(updateWidget(w.id, upsertBodyFromWidget(w, i)));
        }
      }
      await Promise.all(tasks);
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["dashboard", dashboardId] });
      await qc.invalidateQueries({ queryKey: ["dashboards"] });
    },
    onError: () => {
      qc.invalidateQueries({ queryKey: ["dashboard", dashboardId] });
    },
  });

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const previous = widgets;
    const oldIndex = previous.findIndex((w) => w.id === active.id);
    const newIndex = previous.findIndex((w) => w.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;

    const moved = arrayMove(previous, oldIndex, newIndex).map((w, i) => ({ ...w, sortOrder: i }));

    qc.setQueryData<DashboardDetail>(["dashboard", dashboardId], (old) => {
      if (!old) return old;
      return { ...old, widgets: moved };
    });

    reorder.mutate({ previous, next: moved });
  };

  const grid: ReactNode = (
    <div className="grid gap-4 lg:grid-cols-2">
      {widgets.map((w) => (
        <SortableWidgetSlot
          key={w.id}
          widget={w}
          dashboardId={dashboardId}
          editingWidgetId={editingWidgetId}
          setEditingWidgetId={setEditingWidgetId}
          onRemove={onRemove}
          removePending={removePendingId === w.id}
        />
      ))}
    </div>
  );

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={widgets.map((w) => w.id)} strategy={rectSortingStrategy}>
        {grid}
      </SortableContext>
    </DndContext>
  );
}
