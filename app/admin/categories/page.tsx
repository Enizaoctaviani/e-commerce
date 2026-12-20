'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2 } from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { useDummyAuth } from '@/components/auth/DummyAuthProvider';
import {
  createCategoryAdmin,
  deleteCategoryAdmin,
  fetchCategories,
} from '@/lib/api-client';
import { Category } from '@/lib/types';

type AdminCategory = Category & { productCount?: number };

export default function AdminCategoriesPage() {
  const router = useRouter();
  const { currentUser, ready, isAdmin } = useDummyAuth();
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loadedUid, setLoadedUid] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const cats = await fetchCategories();
    setCategories(cats);
  };

  useEffect(() => {
    if (!ready) return;
    if (!currentUser || !isAdmin) {
      router.replace('/admin/login');
      return;
    }
    let active = true;
    const uid = currentUser.id;
    fetchCategories()
      .then((cats) => {
        if (!active) return;
        setCategories(cats);
      })
      .finally(() => {
        if (active) setLoadedUid(uid);
      });
    return () => {
      active = false;
    };
  }, [ready, currentUser, isAdmin, router]);

  const loading = !ready || !currentUser || !isAdmin || loadedUid !== currentUser.id;

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2) {
      setError('Nama kategori minimal 2 karakter.');
      return;
    }
    setSaving(true);
    try {
      await createCategoryAdmin(name, description);
      setName('');
      setDescription('');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menambah kategori.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat: AdminCategory) => {
    setError(null);
    if ((cat.productCount ?? 0) > 0) {
      setError(`Kategori "${cat.name}" masih digunakan oleh ${cat.productCount} produk.`);
      return;
    }
    try {
      await deleteCategoryAdmin(cat.id);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kategori tidak dapat dihapus.');
    }
  };

  return (
    <AdminShell title="Manajemen Kategori">
      {error ? (
        <div className="p-3 rounded bg-[#FFDAD6] text-[#93000A] border border-[#BA1A1A] text-xs font-semibold">
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleAdd}
          className="lg:col-span-4 bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md p-6 shadow-brutal-md flex flex-col gap-4"
        >
          <h2 className="font-bold text-lg text-[#211A1B]">Tambah Kategori</h2>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-[#211A1B]">Nama Kategori</span>
            <input
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Mis. Sepatu & Sandal"
              className="px-3 py-2 rounded border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-[#211A1B]">Deskripsi Singkat</span>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Keterangan singkat koleksi..."
              className="px-3 py-2 rounded border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-sm"
            />
          </label>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded bg-[#8E4959] text-white border-2 border-[#211A1B] text-sm font-semibold hover:bg-[#D48495] disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            <span>{saving ? 'Menyimpan...' : 'Simpan Kategori'}</span>
          </button>
        </form>

        <div className="lg:col-span-8 bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FEF0F1] border-b-2 border-[#D7C1C4]">
                <th className="px-4 py-3 text-xs font-semibold text-[#211A1B]">Kategori</th>
                <th className="px-4 py-3 text-xs font-semibold text-[#211A1B]">Slug</th>
                <th className="px-4 py-3 text-xs font-semibold text-[#211A1B] text-right">Produk</th>
                <th className="px-4 py-3 text-xs font-semibold text-[#211A1B] text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D7C1C4]">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-sm text-[#524345]">
                    Memuat kategori dari backend Next.js...
                  </td>
                </tr>
              ) : categories.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-sm text-[#524345]">
                    Belum ada kategori.
                  </td>
                </tr>
              ) : (
                categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-[#FEF0F1]/60">
                    <td className="px-4 py-3.5">
                      <p className="text-sm font-semibold text-[#211A1B]">{cat.name}</p>
                      <p className="text-xs text-[#524345]">{cat.description}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-mono text-[#524345]">
                      {cat.slug}
                    </td>
                    <td className="px-4 py-3.5 text-sm font-semibold text-right tabular-nums">
                      {cat.productCount ?? 0}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(cat)}
                        aria-label={`Hapus ${cat.name}`}
                        className="p-1.5 rounded border border-[#D7C1C4] text-[#857375] hover:text-[#BA1A1A] hover:border-[#BA1A1A]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
