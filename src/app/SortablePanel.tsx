"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { XMarkIcon } from "@heroicons/react/24/outline";

export default function SortablePanel({
  panel,
  isOpen,
  onClose,
  isLast,
}: SortablePanelProps) {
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
    transition: transition,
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
