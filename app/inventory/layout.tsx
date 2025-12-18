import AppLayout from '@/components/Layout/AppLayout';

export default function InventoryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppLayout>{children}</AppLayout>;
}