import { TreeApp } from "@/components/TreeApp";

export default async function Page({ params }: { params: Promise<{ treeId: string }> }) {
  const { treeId } = await params;
  return <TreeApp treeId={treeId} />;
}
