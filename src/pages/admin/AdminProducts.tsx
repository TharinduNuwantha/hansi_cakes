import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';
import toast from 'react-hot-toast';
import { Loader2, Plus, Search, Edit2, Trash2, CakeSlice } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AdminProducts() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    short_description: '',
    description: '',
    base_price: '',
    availability: 'AVAILABLE',
    is_active: 'true',
    category_id: 'cat_1',
    sizes: '',
    flavor: '',
    weight: '',
    servings: '',
    ingredients: '',
    allergens: '',
    tags: '',
    preparation_time: '',
    delivery_time: '',
    is_customizable: 'true',
    image: null as File | null,
    existing_image_url: ''
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const data = await adminService.getProducts();
      setProducts(data);
    } catch (error) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await adminService.deleteProduct(id);
      toast.success('Product deleted');
      fetchProducts();
    } catch (error) {
      toast.error('Failed to delete product');
    }
  };

  const [statusFilter, setStatusFilter] = useState('');
  
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter ? (statusFilter === 'active' ? p.is_active : !p.is_active) : true;
    return matchesSearch && matchesStatus;
  });

  const handleExportCSV = () => {
    if (filteredProducts.length === 0) {
      toast.error('No products to export');
      return;
    }
    const headers = ['Product ID', 'Name', 'Slug', 'Base Price (LKR)', 'Availability', 'Status'];
    const csvContent = [
      headers.join(','),
      ...filteredProducts.map((p: any) => 
        `"${p.id}","${p.name}","${p.slug}","${p.base_price}","${p.availability}","${p.is_active ? 'Active' : 'Inactive'}"`
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `products_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="flex flex-col sm:flex-row justify-between sm:items-end mb-10 gap-4">
        <div>
          <h1 className="text-4xl font-bold text-brand-brown font-serif tracking-tight mb-2">Products</h1>
          <p className="text-brand-muted font-medium text-lg">Manage your catalog, variants, and options.</p>
        </div>
        <div className="flex space-x-3">
          <button 
            onClick={handleExportCSV}
            className="flex items-center px-4 py-2.5 text-sm font-bold text-brand-charcoal bg-brand-softwhite border border-brand-petal rounded-xl hover:bg-brand-blush hover:text-brand-strawberry transition-all duration-300 shadow-sm"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
            Export CSV
          </button>
          <Link 
            to="/admin/products/build"
            className="flex items-center px-5 py-2.5 bg-brand-strawberry text-white rounded-xl hover:bg-brand-berry transition-all duration-300 font-bold shadow-lg shadow-brand-strawberry/20"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Product
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] shadow-boutique border border-brand-petal/50 overflow-hidden">
        <div className="p-6 border-b border-brand-petal/50 flex flex-wrap gap-4 items-center justify-between bg-white">
          <div className="relative w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Search products..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand-blush outline-none"
            />
          </div>
          <div className="flex items-center space-x-3">
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand-blush outline-none cursor-pointer"
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-brand-strawberry" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-brand-softwhite/50 text-brand-muted text-[11px] uppercase tracking-[0.15em] font-bold">
                  <th className="py-5 px-8">Product</th>
                  <th className="py-5 px-8">Price</th>
                  <th className="py-5 px-8">Status</th>
                  <th className="py-5 px-8">Availability</th>
                  <th className="py-5 px-8 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-petal/50">
                {filteredProducts.length > 0 ? (
                  filteredProducts.map((product) => (
                    <tr key={product.id} className="hover:bg-brand-blush/20 transition-colors duration-200">
                      <td className="py-5 px-8">
                        <div className="flex items-center">
                          {product.image_url ? (
                            <img src={product.image_url} alt={product.name} className="w-10 h-10 rounded-lg object-cover bg-slate-100 mr-4" />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center mr-4">
                              <CakeSlice className="w-5 h-5 text-slate-400" />
                            </div>
                          )}
                          <div>
                            <div className="font-medium text-slate-900">{product.name}</div>
                            <div className="text-slate-500 text-xs truncate max-w-xs">{product.slug}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-sm font-medium text-slate-900">
                        LKR {product.base_price.toLocaleString()}
                      </td>
                      <td className="py-4 px-6 text-sm">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium
                          ${product.is_active ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-600'}`}>
                          {product.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-sm text-slate-500">
                        {product.availability.replace('_', ' ')}
                      </td>
                      <td className="py-4 px-6 text-sm text-right">
                        <Link 
                          to={`/admin/products/build/${product.id}`}
                          className="inline-block p-2 text-slate-400 hover:text-brand-strawberry hover:bg-brand-rose/10 rounded-lg transition-colors mr-2"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Link>
                        <button 
                          onClick={() => handleDelete(product.id)}
                          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-sm text-slate-500">
                      <div className="flex flex-col items-center justify-center">
                        <CakeSlice className="w-12 h-12 text-slate-200 mb-3" />
                        No products found.
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
