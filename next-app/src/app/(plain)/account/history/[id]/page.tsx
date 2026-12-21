import { HistoryDetail } from '@/components/account/PlanView';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <>
      <title>{"Past plan | Love biteee"}</title>
      <HistoryDetail id={id} />
    </>
  );
}
