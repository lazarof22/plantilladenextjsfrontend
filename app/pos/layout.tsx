import AppLayout from '@/components/Layout/AppLayout';

export default function PosLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppLayout>{children}</AppLayout>;
}