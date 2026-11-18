import { PosTablesWorkspace } from "@/features/pos/components/pos-tables-workspace";

export default function PosOpenTablePage() {
  return <PosTablesWorkspace initialOverlay="open-table" returnToPosOnClose />;
}
