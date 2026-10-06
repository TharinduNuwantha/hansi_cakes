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

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 font-serif tracking-wide">Products</h1>
          <p className="text-slate-500 mt-1">Manage your catalog, variants, and options.</p>
        </div>
        <Link 
          to="/admin/products/build"
          className="flex items-center px-4 py-2.5 bg-brand-strawberry text-white rounded-xl hover:bg-brand-rose transition-colors font-medium shadow-sm shadow-brand-rose/20"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add Product
        </Link>
      </div>

      <div className="bg-white rounded-2xl shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-brand-rose/20 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="relative w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Search products..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-brand-blush outline-none"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-brand-strawberry" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 text-slate-500 text-sm">
                  <th className="py-3 px-6 font-medium">Product</th>
                  <th className="py-3 px-6 font-medium">Price</th>
                  <th className="py-3 px-6 font-medium">Status</th>
                  <th className="py-3 px-6 font-medium">Availability</th>
                  <th className="py-3 px-6 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.length > 0 ? (
                  filteredProducts.map((product) => (
                    <tr key={product.id} className="border-b last:border-0 border-slate-50 hover:bg-slate-50/50 transition-colors">
                      <td className="py-4 px-6">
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
