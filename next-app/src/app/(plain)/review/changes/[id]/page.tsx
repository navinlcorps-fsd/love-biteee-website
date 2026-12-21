import { ChangeDetail } from '@/components/staff/Queue';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <>
      <title>{"Change request | Love biteee"}</title>
      <ChangeDetail id={id} />
    </>
  );
}
