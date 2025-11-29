"use client";

import { XMarkIcon } from "@heroicons/react/24/outline";

export default function DragOverlayPanel({ panel }: { panel: PanelConfig }) {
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
