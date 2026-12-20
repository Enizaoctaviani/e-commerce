import { CustomerHeader } from '@/components/layout/CustomerHeader';
import { CustomerFooter } from '@/components/layout/CustomerFooter';
import { DummyAccountsCrud } from '@/components/auth/DummyAccountsCrud';

export default function AccountsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FFF8F7]">
      <CustomerHeader />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        <DummyAccountsCrud />
      </main>
      <CustomerFooter />
    </div>
  );
}
