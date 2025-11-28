"use client";

import { useState, useCallback } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  horizontalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  MapIcon,
  MusicalNoteIcon,
  ChatBubbleBottomCenterIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

type PanelId = "map" | "music" | "chat";

interface PanelConfig {
  id: PanelId;
  title: string;
  icon: typeof MapIcon;
}

const panelConfigs: PanelConfig[] = [
  { id: "map", title: "Map", icon: MapIcon },
  { id: "music", title: "Music", icon: MusicalNoteIcon },
  { id: "chat", title: "Chat", icon: ChatBubbleBottomCenterIcon },
];

interface SortablePanelProps {
  panel: PanelConfig;
  isOpen: boolean;
  onClose: () => void;
  isLast: boolean;
}

function SortablePanel({ panel, isOpen, onClose, isLast }: SortablePanelProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: panel.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: transition || "transform 300ms cubic-bezier(0.25, 1, 0.5, 1)",
  };

  if (!isOpen) return null;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        flex-shrink-0 w-[320px] md:w-auto md:flex-1 min-w-[280px]
        bg-white flex flex-col
        ${isDragging ? "opacity-50 z-50" : "opacity-100"}
        ${!isLast ? "border-r border-neutral-200" : ""}
      `}
    >
      <div
        {...attributes}
        {...listeners}
        className="
          flex items-center justify-between px-4 py-3
          border-b border-neutral-100
          cursor-grab active:cursor-grabbing
          select-none
          hover:bg-neutral-50
          transition-colors duration-150
        "
      >
        <div className="flex-1" />
        <span className="font-medium text-neutral-800 text-sm tracking-wide">
          {panel.title}
        </span>
        <div className="flex-1 flex justify-end">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="
              p-1 rounded-md
              text-neutral-400 hover:text-neutral-600
              hover:bg-neutral-100
              transition-all duration-150
            "
          >
            <XMarkIcon className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div className="flex-1 p-4"></div>
    </div>
  );
}

function DragOverlayPanel({ panel }: { panel: PanelConfig }) {
  return (
    <div
      className="
        w-[320px] h-[200px]
        bg-white rounded-lg shadow-2xl
        border border-neutral-200
        opacity-95
      "
    >
      <div
        className="
          flex items-center justify-between px-4 py-3
          border-b border-neutral-100
        "
      >
        <div className="flex-1" />
        <span className="font-medium text-neutral-800 text-sm tracking-wide">
          {panel.title}
        </span>
        <div className="flex-1 flex justify-end">
          <XMarkIcon className="w-4 h-4 text-neutral-400" />
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [panelOrder, setPanelOrder] = useState<PanelId[]>([
    "map",
    "music",
    "chat",
  ]);
  const [openPanels, setOpenPanels] = useState<Set<PanelId>>(
    new Set(["map", "music", "chat"])
  );
  const [activeId, setActiveId] = useState<PanelId | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveId(event.active.id as PanelId);
  }, []);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (over && active.id !== over.id) {
      setPanelOrder((items) => {
        const oldIndex = items.indexOf(active.id as PanelId);
        const newIndex = items.indexOf(over.id as PanelId);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  }, []);

  const togglePanel = useCallback((panelId: PanelId) => {
    setOpenPanels((prev) => {
      const next = new Set(prev);
      if (next.has(panelId)) {
        next.delete(panelId);
      } else {
        next.add(panelId);
      }
      return next;
    });
  }, []);

  const orderedPanels = panelOrder.map(
    (id) => panelConfigs.find((p) => p.id === id)!
  );

  const openPanelIds = panelOrder.filter((id) => openPanels.has(id));
  const activePanel = activeId
    ? panelConfigs.find((p) => p.id === activeId)
    : null;

  return (
    <div className="h-screen w-screen flex bg-neutral-50 font-sans overflow-hidden">
      <div
        className="
          w-16 flex-shrink-0
          bg-white border-r border-neutral-200
          flex flex-col items-center
          py-4 gap-1
        "
      >
        {orderedPanels.map((panel) => {
          const Icon = panel.icon;
          const isOpen = openPanels.has(panel.id);

          return (
            <button
              key={panel.id}
              onClick={() => togglePanel(panel.id)}
              className={`
                w-12 h-14 flex flex-col items-center justify-center gap-1
                rounded-lg
                transition-all duration-300 ease-out
                ${
                  isOpen
                    ? "text-neutral-800 hover:bg-neutral-100"
                    : "text-neutral-300 hover:text-neutral-400 hover:bg-neutral-50"
                }
              `}
            >
              <Icon
                className={`
                  w-5 h-5
                  transition-all duration-300 ease-out
                  ${isOpen ? "stroke-2" : "stroke-1"}
                `}
              />
              <span
                className={`
                  text-[10px] font-medium
                  transition-opacity duration-300
                  ${isOpen ? "opacity-100" : "opacity-50"}
                `}
              >
                {panel.title}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-x-auto overflow-y-hidden">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={openPanelIds}
            strategy={horizontalListSortingStrategy}
          >
            <div
              className="
                h-full flex
                min-w-max md:min-w-0
              "
            >
              {orderedPanels.map((panel) => {
                const openOrderedPanels = orderedPanels.filter((p) =>
                  openPanels.has(p.id)
                );
                const isLast =
                  openOrderedPanels[openOrderedPanels.length - 1]?.id ===
                  panel.id;

                return (
                  <SortablePanel
                    key={panel.id}
                    panel={panel}
                    isOpen={openPanels.has(panel.id)}
                    onClose={() => togglePanel(panel.id)}
                    isLast={isLast}
                  />
                );
              })}
            </div>
          </SortableContext>

          <DragOverlay
            dropAnimation={{
              duration: 300,
              easing: "cubic-bezier(0.25, 1, 0.5, 1)",
            }}
          >
            {activePanel ? <DragOverlayPanel panel={activePanel} /> : null}
          </DragOverlay>
        </DndContext>
      </div>
    </div>
  );
}
