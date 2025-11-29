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
} from "@dnd-kit/sortable";
import {
  MapIcon,
  MusicalNoteIcon,
  ChatBubbleBottomCenterIcon,
} from "@heroicons/react/24/outline";
import SortablePanel from "./SortablePanel";
import DragOverlayPanel from "./DragOverlayPanel";

type PanelId = "map" | "music" | "chat";

const panelConfigs: PanelConfig[] = [
  { id: "map", title: "Map", icon: MapIcon },
  { id: "music", title: "Music", icon: MusicalNoteIcon },
  { id: "chat", title: "Chat", icon: ChatBubbleBottomCenterIcon },
];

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
    <div className="h-screen w-screen flex bg-neutral-50 overflow-hidden">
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
