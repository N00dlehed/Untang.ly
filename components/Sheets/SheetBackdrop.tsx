export function SheetBackdrop({ open, onClose }: { open: boolean; onClose: () => void }) {
  return <div className={"sheet-backdrop" + (open ? " open" : "")} onClick={onClose} />;
}
