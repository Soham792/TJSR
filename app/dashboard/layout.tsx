import { Sidebar } from '@/components/dashboard/sidebar';
import { Topbar } from '@/components/dashboard/topbar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-black">
      <Sidebar />
      <Topbar />
      <main className="md:ml-64 mt-16 p-4 md:p-8">
        {children}
      </main>
    </div>
  );
}
