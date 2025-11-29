declare interface PanelConfig {
  id: PanelId;
  title: string;
  icon: typeof MapIcon;
}

declare interface SortablePanelProps {
  panel: PanelConfig;
  isOpen: boolean;
  onClose: () => void;
  isLast: boolean;
}
