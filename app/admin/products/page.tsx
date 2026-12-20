'use client';

import { FormEvent, Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Edit2, Eye, EyeOff, Plus, Search, X } from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { ProductImage } from '@/components/ui/ProductImage';
import { useDummyAuth } from '@/components/auth/DummyAuthProvider';
import {
  EnrichedProduct,
  fetchAllProductsAdmin,
  fetchCategories,
  saveProductAdmin,
  toggleProductActiveAdmin,
} from '@/lib/api-client';
import { IMAGE_PRESETS } from '@/lib/client-constants';
import { formatRupiah } from '@/lib/format';
import { Category } from '@/lib/types';

function AdminProductsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { currentUser, ready, isAdmin } = useDummyAuth();

  const [products, setProducts] = useState<EnrichedProduct[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadedUid, setLoadedUid] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<EnrichedProduct | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [sku, setSku] = useState('');
  const [price, setPrice] = useState('250000');
  const [stock, setStock] = useState('10');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState(IMAGE_PRESETS[0].url);

  const loadProducts = async () => {
    const [prodList, catList] = await Promise.all([
      fetchAllProductsAdmin(),
      fetchCategories(),
    ]);
    setProducts(prodList);
    setCategories(catList);
    if (catList.length > 0 && !categoryId) {
      setCategoryId(catList[0].id);
    }
  };

  const openCreate = () => {
    setEditing(null);
    setName('');
    setCategoryId(categories[0]?.id || '');
    setSku(`SE-NEW-${String(products.length + 1).padStart(3, '0')}`);
    setPrice('250000');
    setStock('10');
    setDescription('');
    setImageUrl(IMAGE_PRESETS[5]?.url || IMAGE_PRESETS[0].url);
    setErrorMsg(null);
    setModalOpen(true);
  };

  useEffect(() => {
    if (!ready) return;
    if (!currentUser || !isAdmin) {
      router.replace('/admin/login');
      return;
    }
    let active = true;
    const uid = currentUser.id;
    const shouldOpenNew = searchParams.get('new') === '1';

    Promise.all([fetchAllProductsAdmin(), fetchCategories()])
      .then(([prodList, catList]) => {
        if (!active) return;
        setProducts(prodList);
        setCategories(catList);
        if (catList.length > 0) {
          setCategoryId(catList[0].id);
        }
        if (shouldOpenNew && catList.length > 0) {
          setEditing(null);
          setName('');
          setSku(`SE-NEW-${String(prodList.length + 1).padStart(3, '0')}`);
          setPrice('250000');
          setStock('10');
          setDescription('');
          setImageUrl(IMAGE_PRESETS[5]?.url || IMAGE_PRESETS[0].url);
          setErrorMsg(null);
          setModalOpen(true);
        }
      })
      .finally(() => {
        if (active) setLoadedUid(uid);
      });

    return () => {
      active = false;
    };
  }, [ready, currentUser, isAdmin, router, searchParams]);

  const loading = !ready || !currentUser || !isAdmin || loadedUid !== currentUser.id;

  const openEdit = (product: EnrichedProduct) => {
    setEditing(product);
    setName(product.name);
    setCategoryId(product.categoryId);
    setSku(product.sku);
    setPrice(String(product.price));
    setStock(String(product.stock));
    setDescription(product.description);
    setImageUrl(product.imageUrl);
    setErrorMsg(null);
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cat = categories.find((c) => c.id === categoryId) || categories[0];
    if (!cat) {
      setErrorMsg('Tambahkan kategori terlebih dahulu atau inisialisasi data awal di Dashboard.');
      return;
    }
    if (description.trim().length < 10) {
      setErrorMsg('Deskripsi produk minimal 10 karakter.');
      return;
    }

    setSaving(true);
    try {
      await saveProductAdmin({
        id: editing?.id,
        category: cat,
        name,
        sku,
        price: Number(price),
        stock: Number(stock),
        description,
        imageUrl,
      });
      setModalOpen(false);
      await loadProducts();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menyimpan produk ke server Next.js.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (product: EnrichedProduct) => {
    await toggleProductActiveAdmin(product.id, !product.isActive);
    await loadProducts();
  };

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.sku.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <AdminShell
      title="Manajemen Produk & Stok"
      actionLabel="Tambah Produk"
      onAction={openCreate}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <label className="relative flex items-center w-full sm:w-80">
          <Search className="w-4 h-4 text-[#524345] absolute left-3 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama produk atau SKU..."
            className="w-full pl-9 pr-3 py-2 rounded bg-[#FFFFFF] border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-sm"
          />
        </label>
        <span className="text-xs font-semibold text-[#524345] tabular-nums">
          Total: {filtered.length} produk
        </span>
      </div>

      <div className="w-full bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FEF0F1] border-b-2 border-[#D7C1C4]">
                <th className="px-4 py-3 text-xs font-semibold text-[#211A1B]">Produk</th>
                <th className="px-4 py-3 text-xs font-semibold text-[#211A1B]">SKU</th>
                <th className="px-4 py-3 text-xs font-semibold text-[#211A1B]">Kategori</th>
                <th className="px-4 py-3 text-xs font-semibold text-[#211A1B] text-right">Harga</th>
                <th className="px-4 py-3 text-xs font-semibold text-[#211A1B] text-right">Stok</th>
                <th className="px-4 py-3 text-xs font-semibold text-[#211A1B]">Status</th>
                <th className="px-4 py-3 text-xs font-semibold text-[#211A1B] text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D7C1C4]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-sm text-[#524345]">
                    Memuat data produk dari backend Next.js...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-sm text-[#524345]">
                    Belum ada produk atau tidak sesuai pencarian.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FEF0F1]/60">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-10 shrink-0 rounded overflow-hidden border border-[#D7C1C4]">
                          <ProductImage src={p.imageUrl} alt={p.name} />
                        </div>
                        <span className="text-sm font-semibold text-[#211A1B] whitespace-nowrap">
                          {p.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs font-mono text-[#524345] whitespace-nowrap">
                      {p.sku}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#524345] whitespace-nowrap">
                      {p.category?.name || p.categoryName || '-'}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-[#211A1B] text-right tabular-nums whitespace-nowrap">
                      {formatRupiah(p.price)}
                    </td>
                    <td className="px-4 py-3 text-sm text-right tabular-nums whitespace-nowrap">
                      <span
                        className={
                          p.stock <= 5
                            ? 'font-bold text-[#BA1A1A]'
                            : 'font-semibold text-[#211A1B]'
                        }
                      >
                        {p.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          p.isActive
                            ? 'bg-[#D1E7DD] text-[#0A3622]'
                            : 'bg-[#F4DDE0] text-[#524345]'
                        }`}
                      >
                        {p.isActive ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          aria-label={`Edit ${p.name}`}
                          className="p-1.5 rounded border border-[#D7C1C4] hover:border-[#211A1B] text-[#211A1B]"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleActive(p)}
                          aria-label={p.isActive ? 'Nonaktifkan produk' : 'Aktifkan produk'}
                          className="p-1.5 rounded border border-[#D7C1C4] hover:border-[#211A1B] text-[#524345]"
                        >
                          {p.isActive ? (
                            <EyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modalOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#211A1B]/60"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md shadow-brutal-lg">
            <header className="px-6 py-4 border-b-2 border-[#211A1B] flex items-center justify-between">
              <h2 className="font-bold text-lg text-[#211A1B]">
                {editing ? 'Edit Produk' : 'Tambah Produk Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded border border-[#D7C1C4]"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            <form onSubmit={handleSave} className="p-6 flex flex-col gap-4">
              {errorMsg ? (
                <div className="p-3 rounded bg-[#FFDAD6] text-[#93000A] text-xs font-semibold">
                  {errorMsg}
                </div>
              ) : null}

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#211A1B]">Nama Produk</span>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="px-3 py-2 rounded border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-sm"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#211A1B]">Kategori</span>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="px-3 py-2 rounded border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-sm bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#211A1B]">SKU</span>
                  <input
                    required
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="px-3 py-2 rounded border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-sm font-mono"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#211A1B]">Harga (Rp)</span>
                  <input
                    type="number"
                    required
                    min={1000}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="px-3 py-2 rounded border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-sm tabular-nums"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#211A1B]">Stok</span>
                  <input
                    type="number"
                    required
                    min={0}
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="px-3 py-2 rounded border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-sm tabular-nums"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#211A1B]">Foto Produk</span>
                <select
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="px-3 py-2 rounded border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-sm bg-white"
                >
                  {IMAGE_PRESETS.map((preset) => (
                    <option key={preset.label} value={preset.url}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#211A1B]">
                  Deskripsi (min. 10 karakter)
                </span>
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="px-3 py-2 rounded border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-sm"
                />
              </label>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded border-2 border-[#D7C1C4] text-sm font-semibold text-[#211A1B]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded bg-[#8E4959] text-white border-2 border-[#211A1B] text-sm font-semibold hover:bg-[#D48495] disabled:opacity-50"
                >
                  <Plus className="w-4 h-4" />
                  <span>{saving ? 'Menyimpan...' : 'Simpan Produk'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </AdminShell>
  );
}

export default function AdminProductsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFF8F7]" />}>
      <AdminProductsContent />
    </Suspense>
  );
}
