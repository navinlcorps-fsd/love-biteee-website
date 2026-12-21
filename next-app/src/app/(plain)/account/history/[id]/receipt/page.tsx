import { ReceiptView } from '@/components/account/PlanView';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <>
      <title>{"Payment receipt | Love biteee"}</title>
      <ReceiptView id={id} />
    </>
  );
}
