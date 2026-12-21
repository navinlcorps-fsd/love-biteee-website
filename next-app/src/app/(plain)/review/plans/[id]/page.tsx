import { PlanDetail } from '@/components/staff/Queue';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <>
      <title>{"Review plan | Love biteee"}</title>
      <PlanDetail id={id} />
    </>
  );
}
