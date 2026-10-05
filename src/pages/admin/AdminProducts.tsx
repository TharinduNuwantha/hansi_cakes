import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';
import toast from 'react-hot-toast';
import { Loader2, Plus, Search, Edit2, Trash2, X, CakeSlice } from 'lucide-react';

const parseArrayField = (field: any) => {
  if (!field) return '';
  if (Array.isArray(field)) return field.join(', ');
  if (typeof field === 'string') {
    try {
      const parsed = JSON.parse(field);
      return Array.isArray(parsed) ? parsed.join(', ') : field;
    } catch {
      return field;
    }
  }
  return '';
};

export default function AdminProducts() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const [showForm, setShowForm] = useState(false);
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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData(prev => ({ ...prev, image: e.target.files![0] }));
    }
  };

  const openForm = (product?: any) => {
    if (product) {
      setEditId(product.id);
      setFormData({
        name: product.name || '',
        short_description: product.short_description || '',
        description: product.description || '',
        base_price: product.base_price?.toString() || '',
        availability: product.availability || 'AVAILABLE',
        is_active: product.is_active ? 'true' : 'false',
        category_id: product.category_id || 'cat_1',
        sizes: parseArrayField(product.sizes),
        flavor: product.flavor || '',
        weight: product.weight || '',
        servings: product.servings || '',
        ingredients: parseArrayField(product.ingredients),
        allergens: parseArrayField(product.allergens),
        tags: parseArrayField(product.tags),
        preparation_time: product.preparation_time || '',
        delivery_time: product.delivery_time || '',
        is_customizable: product.is_customizable === 1 || product.is_customizable === true || product.is_customizable === 'true' ? 'true' : 'false',
        image: null,
        existing_image_url: product.image_url || ''
      });
    } else {
      setEditId(null);
      setFormData({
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
        image: null,
        existing_image_url: ''
      });
    }
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);

    const data = new FormData();
    data.append('name', formData.name);
    data.append('short_description', formData.short_description);
    data.append('description', formData.description);
    data.append('base_price', formData.base_price);
    data.append('availability', formData.availability);
    data.append('is_active', formData.is_active);
    data.append('category_id', formData.category_id);
    
    // Convert comma separated strings to JSON arrays
    const toArray = (str: string) => JSON.stringify(str.split(',').map(s => s.trim()).filter(Boolean));
    data.append('sizes', toArray(formData.sizes));
    data.append('ingredients', toArray(formData.ingredients));
    data.append('allergens', toArray(formData.allergens));
    data.append('tags', toArray(formData.tags));
    
    data.append('flavor', formData.flavor);
    data.append('weight', formData.weight);
    data.append('servings', formData.servings);
    data.append('preparation_time', formData.preparation_time);
    data.append('delivery_time', formData.delivery_time);
    data.append('is_customizable', formData.is_customizable);

    if (formData.image) {
      data.append('image', formData.image);
    }
    if (formData.existing_image_url) {
      data.append('existing_image_url', formData.existing_image_url);
    }

    try {
      if (editId) {
        await adminService.updateProduct(editId, data);
        toast.success('Product updated successfully');
      } else {
        await adminService.createProduct(data);
        toast.success('Product created successfully');
      }
      closeForm();
      fetchProducts();
    } catch (error) {
      toast.error('Failed to save product');
    } finally {
      setFormLoading(false);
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

  if (showForm) {
    return (
      <div className="max-w-4xl mx-auto pb-12">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-slate-900 font-serif tracking-wide">
            {editId ? 'Edit Product' : 'Add New Product'}
          </h1>
          <button onClick={closeForm} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <X className="w-6 h-6 text-slate-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-brand-rose/20 p-8 space-y-8">
          
          {/* Basic Info */}
          <div>
            <h3 className="text-lg font-semibold text-slate-900 border-b border-brand-rose/20 pb-2 mb-4 font-serif">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">Product Name <span className="text-red-500">*</span></label>
                <input 
                  required
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blush focus:border-brand-blush transition-all bg-slate-50 focus:bg-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Base Price (LKR) <span className="text-red-500">*</span></label>
                <input 
                  required
                  type="number"
                  name="base_price"
                  value={formData.base_price}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blush focus:border-brand-blush transition-all bg-slate-50 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Category <span className="text-red-500">*</span></label>
                <select 
                  name="category_id"
                  value={formData.category_id}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blush focus:border-brand-blush transition-all bg-slate-50 focus:bg-white"
                >
                  <option value="cat_1">Birthday Cakes</option>
                  <option value="cat_2">Chocolate Cakes</option>
                  <option value="cat_3">Bento Cakes</option>
                  <option value="cat_4">Wedding Cakes</option>
                  <option value="cat_5">Anniversary Cakes</option>
                  <option value="cat_6">Cupcakes</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Product Image</label>
                <input 
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-rose/20 file:text-brand-strawberry hover:file:bg-brand-rose/40"
                />
                {formData.existing_image_url && !formData.image && (
                  <div className="mt-2 text-sm text-slate-500 flex items-center">
                    Current: <img src={formData.existing_image_url} alt="Current" className="w-8 h-8 object-cover rounded ml-2" />
                  </div>
                )}
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">Short Description</label>
                <input 
                  name="short_description"
                  value={formData.short_description}
                  onChange={handleInputChange}
                  placeholder="A brief catchy description..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blush focus:border-brand-blush transition-all bg-slate-50 focus:bg-white"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">Detailed Description</label>
                <textarea 
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blush focus:border-brand-blush transition-all bg-slate-50 focus:bg-white resize-none"
                />
              </div>
            </div>
          </div>

          {/* Details & Attributes */}
          <div>
            <h3 className="text-lg font-semibold text-slate-900 border-b border-brand-rose/20 pb-2 mb-4 font-serif">Attributes</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">Sizes (Comma separated)</label>
                <input 
                  name="sizes"
                  value={formData.sizes}
                  onChange={handleInputChange}
                  placeholder="e.g. 6 inch (0.5 kg), 8 inch (1 kg)"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blush focus:border-brand-blush transition-all bg-slate-50 focus:bg-white"
                />
                <p className="text-xs text-slate-500 mt-1">If adding multiple sizes, separate them by commas.</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Flavor</label>
                <input 
                  name="flavor"
                  value={formData.flavor}
                  onChange={handleInputChange}
                  placeholder="e.g. Vanilla Bean, Chocolate Truffle"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blush focus:border-brand-blush transition-all bg-slate-50 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Default Weight</label>
                <input 
                  name="weight"
                  value={formData.weight}
                  onChange={handleInputChange}
                  placeholder="e.g. 1 kg"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blush focus:border-brand-blush transition-all bg-slate-50 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Servings</label>
                <input 
                  name="servings"
                  value={formData.servings}
                  onChange={handleInputChange}
                  placeholder="e.g. 8-10 servings"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blush focus:border-brand-blush transition-all bg-slate-50 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Preparation Time</label>
                <input 
                  name="preparation_time"
                  value={formData.preparation_time}
                  onChange={handleInputChange}
                  placeholder="e.g. 4-6 hours, 2 days"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blush focus:border-brand-blush transition-all bg-slate-50 focus:bg-white"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">Ingredients (Comma separated)</label>
                <input 
                  name="ingredients"
                  value={formData.ingredients}
                  onChange={handleInputChange}
                  placeholder="e.g. Wheat Flour, Sugar, Eggs, Butter"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blush focus:border-brand-blush transition-all bg-slate-50 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Allergens (Comma separated)</label>
                <input 
                  name="allergens"
                  value={formData.allergens}
                  onChange={handleInputChange}
                  placeholder="e.g. Gluten, Dairy, Eggs"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blush focus:border-brand-blush transition-all bg-slate-50 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Tags (Comma separated)</label>
                <input 
                  name="tags"
                  value={formData.tags}
                  onChange={handleInputChange}
                  placeholder="e.g. birthday, chocolate, bestseller"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blush focus:border-brand-blush transition-all bg-slate-50 focus:bg-white"
                />
              </div>
            </div>
          </div>

          {/* Visibility & Settings */}
          <div>
            <h3 className="text-lg font-semibold text-slate-900 border-b border-brand-rose/20 pb-2 mb-4 font-serif">Visibility & Settings</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Status</label>
                <select 
                  name="is_active"
                  value={formData.is_active}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blush focus:border-brand-blush transition-all bg-slate-50 focus:bg-white"
                >
                  <option value="true">Active (Visible)</option>
                  <option value="false">Inactive (Hidden)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Availability</label>
                <select 
                  name="availability"
                  value={formData.availability}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blush focus:border-brand-blush transition-all bg-slate-50 focus:bg-white"
                >
                  <option value="AVAILABLE">Available</option>
                  <option value="READY">Ready to Ship</option>
                  <option value="PRE_ORDER">Pre-order Only</option>
                  <option value="LIMITED">Limited Stock</option>
                  <option value="BAKING">Baking Soon</option>
                  <option value="SOLD_OUT">Out of Stock</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Customizable?</label>
                <select 
                  name="is_customizable"
                  value={formData.is_customizable}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blush focus:border-brand-blush transition-all bg-slate-50 focus:bg-white"
                >
                  <option value="true">Yes, allow custom text/options</option>
                  <option value="false">No, standard only</option>
                </select>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-brand-rose/20 flex justify-end gap-4">
            <button 
              type="button" 
              onClick={closeForm}
              className="px-8 py-3 rounded-xl font-medium text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={formLoading}
              className="px-8 py-3 rounded-xl font-medium bg-brand-strawberry text-white hover:bg-brand-rose transition-colors disabled:opacity-70 flex items-center shadow-lg shadow-brand-strawberry/20"
            >
              {formLoading && <Loader2 className="w-5 h-5 mr-2 animate-spin" />}
              {editId ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 font-serif tracking-wide">Products</h1>
          <p className="text-slate-500 mt-1">Manage your catalog, prices, and product details.</p>
        </div>
        <button 
          onClick={() => openForm()}
          className="flex items-center px-4 py-2.5 bg-brand-strawberry text-white rounded-xl hover:bg-brand-rose transition-colors font-medium shadow-sm shadow-brand-rose/20"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add Product
        </button>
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
                        <button 
                          onClick={() => openForm(product)}
                          className="p-2 text-slate-400 hover:text-brand-strawberry hover:bg-brand-rose/10 rounded-lg transition-colors mr-2"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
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
