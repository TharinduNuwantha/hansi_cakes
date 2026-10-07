import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { adminService } from '../../services/adminService';
import toast from 'react-hot-toast';
import { Loader2, ArrowLeft, Save, Plus, Trash2, GripVertical } from 'lucide-react';
import type { Product, ProductVariant, OptionGroup, OptionValue } from '../../types';

export default function AdminProductBuilder() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    short_description: '',
    description: '',
    base_price: 0,
    category_id: 'cat_1',
    availability: 'AVAILABLE',
    is_active: 1,
    status: 'active',
    lead_time_hours: 48,
    is_customizable: 0,
    tags: '',
    badges: ''
  });

  const [variants, setVariants] = useState<Partial<ProductVariant>[]>([]);
  const [optionGroups, setOptionGroups] = useState<Partial<OptionGroup>[]>([]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');

  const [categories, setCategories] = useState<any[]>([]);
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [categorySearch, setCategorySearch] = useState('');
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [draftSavedAt, setDraftSavedAt] = useState<Date | null>(null);

  // New UI states
  const [showPreviousCakesModal, setShowPreviousCakesModal] = useState(false);
  const [cakeSearch, setCakeSearch] = useState('');
  const [copiedFromProduct, setCopiedFromProduct] = useState<any>(null);

  useEffect(() => {
    fetchInitialData();
    if (id) {
      loadProduct();
    } else {
      loadDraft();
    }
  }, [id]);

  // Autosave Draft
  useEffect(() => {
    if (!id && (formData.name || formData.short_description || variants.length > 0 || optionGroups.length > 0)) {
      const draft = {
        formData,
        variants,
        optionGroups,
        categorySearch,
        timestamp: new Date().getTime()
      };
      localStorage.setItem('hansi_product_draft', JSON.stringify(draft));
      setDraftSavedAt(new Date());
    }
  }, [formData, variants, optionGroups, categorySearch, id]);

  const loadDraft = () => {
    try {
      const draftStr = localStorage.getItem('hansi_product_draft');
      if (draftStr) {
        const draft = JSON.parse(draftStr);
        // Only load if less than 24 hours old
        if (new Date().getTime() - draft.timestamp < 24 * 60 * 60 * 1000) {
          setFormData(draft.formData);
          setVariants(draft.variants);
          setOptionGroups(draft.optionGroups);
          setCategorySearch(draft.categorySearch);
          setDraftSavedAt(new Date(draft.timestamp));
        }
      }
    } catch (e) {
      console.error('Failed to load draft', e);
    }
  };

  const clearDraft = () => {
    localStorage.removeItem('hansi_product_draft');
    setDraftSavedAt(null);
  };

  const fetchInitialData = async () => {
    try {
      const [cats, prods] = await Promise.all([
        adminService.getCategories(),
        adminService.getProducts()
      ]);
      setCategories(cats);
      setAllProducts(prods);
    } catch (error) {
      console.error('Failed to load initial data', error);
    }
  };

  const loadProduct = async () => {
    try {
      const data = await adminService.getProduct(id!);
      populateFromData(data);
    } catch (error) {
      toast.error('Failed to load product');
      navigate('/admin/products');
    } finally {
      setLoading(false);
    }
  };

  const populateFromData = (data: any) => {
    setFormData(data);
    setImagePreview(data.image_url || data.images?.[0] || '');
    setVariants(data.variants || []);
    setOptionGroups(data.optionGroups || []);
    const cat = categories.find(c => c.id === data.category_id);
    if (cat) setCategorySearch(cat.name);
  };

  const handleUseExistingProduct = async (existingId: string) => {
    if (!existingId) return;
    
    setLoading(true);
    try {
      const data = await adminService.getProduct(existingId);
      const cleanData = {
        ...data,
        id: undefined,
      };
      
      const cleanVariants = (data.variants || []).map((v: any) => ({ ...v, id: crypto.randomUUID() }));
      const cleanGroups = (data.optionGroups || []).map((g: any) => ({
        ...g,
        id: crypto.randomUUID(),
        options: (g.options || []).map((o: any) => ({ ...o, id: crypto.randomUUID() }))
      }));

      populateFromData({ ...cleanData, variants: cleanVariants, optionGroups: cleanGroups });
      setCopiedFromProduct(data);
      setShowPreviousCakesModal(false);
      toast.success(`${data.name} details added.`);
    } catch (error) {
      toast.error('Failed to load cake details');
    } finally {
      setLoading(false);
    }
  };

  const handleClearForm = () => {
    if (window.confirm('Clear the form and start fresh? All entered data will be lost.')) {
      setCopiedFromProduct(null);
      setFormData({
        name: '',
        short_description: '',
        description: '',
        base_price: 0,
        category_id: 'cat_1',
        availability: 'AVAILABLE',
        is_active: 1,
        status: 'active',
        lead_time_hours: 48,
        is_customizable: 0,
        tags: '',
        badges: '',
        image_url: ''
      });
      setVariants([]);
      setOptionGroups([]);
      setImagePreview('');
      setImageFile(null);
      setCategorySearch('');
    }
  };

  const handleCreateCategory = async () => {
    if (!categorySearch.trim()) return;
    try {
      setSaving(true);
      const newCat = await adminService.createCategory(categorySearch.trim());
      setCategories([...categories, newCat]);
      setFormData({ ...formData, category_id: newCat.id });
      setCategorySearch(newCat.name);
      setIsCategoryDropdownOpen(false);
      toast.success('Category created!');
    } catch (error) {
      toast.error('Failed to create category');
    } finally {
      setSaving(false);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name?.trim()) newErrors.name = 'Product name is required';
    if (formData.base_price === undefined || formData.base_price < 0) newErrors.base_price = 'Valid base price is required';
    if (!formData.short_description?.trim()) newErrors.short_description = 'Short description is required';
    
    // Validate variants
    if (variants.some(v => !v.label?.trim() || v.price === undefined || v.price < 0)) {
      newErrors.variants = 'All variants must have a valid label and price';
    }

    // Validate options
    if (optionGroups.some(g => !g.name?.trim())) {
      newErrors.options = 'All option groups must have a name';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      if (errors.name || errors.base_price || errors.short_description) setActiveTab('general');
      else if (errors.variants) setActiveTab('variants');
      else if (errors.options) setActiveTab('options');
      toast.error('Please fix all validation errors before saving');
      return;
    }

    setSaving(true);
    try {
      const data = new FormData();
      
      // Basic info
      Object.keys(formData).forEach(key => {
        if (key !== 'variants' && key !== 'optionGroups' && formData[key as keyof Product] !== undefined && formData[key as keyof Product] !== null) {
          data.append(key, String(formData[key as keyof Product]));
        }
      });
      
      if (imageFile) {
        data.append('image', imageFile);
      }
      if (formData.image_url) {
        data.append('existing_image_url', formData.image_url);
      }
      
      // Relations
      data.append('variants', JSON.stringify(variants));
      data.append('optionGroups', JSON.stringify(optionGroups));

      if (id) {
        await adminService.updateProduct(id, data);
        toast.success('Product updated successfully');
      } else {
        const res = await adminService.createProduct(data);
        toast.success('Product created successfully');
        navigate(`/admin/products/build/${res.productId}`);
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const addVariant = () => {
    setVariants([...variants, {
      id: crypto.randomUUID(),
      label: 'New Size',
      price: formData.base_price || 0,
      weight: '',
      servings: '',
      prep_time_hours: 48,
      availability: 'AVAILABLE',
      is_default: variants.length === 0 ? 1 : 0
    }]);
  };

  const addOptionGroup = () => {
    setOptionGroups([...optionGroups, {
      id: crypto.randomUUID(),
      name: 'New Option Group',
      inputType: 'radio',
      isRequired: false,
      maxSelections: 1,
      options: []
    }]);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-brand-strawberry" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto pb-32">
      {/* Previous Cakes Picker Modal */}
      {showPreviousCakesModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10">
              <h2 className="text-2xl font-serif font-bold text-slate-900">Choose a Previous Cake</h2>
              <button onClick={() => setShowPreviousCakesModal(false)} className="text-slate-400 hover:text-slate-600 font-bold p-2 text-xl">✕</button>
            </div>
            <div className="p-6 bg-slate-50/50 border-b border-slate-100 flex flex-wrap gap-3">
              <input 
                type="text" 
                value={cakeSearch}
                onChange={e => setCakeSearch(e.target.value)}
                placeholder="🔍 Search previous cakes..."
                className="flex-1 min-w-[250px] px-6 py-3 rounded-xl border-none shadow-sm text-base outline-none focus:ring-2 focus:ring-brand-blush"
              />
            </div>
            <div className="p-6 overflow-y-auto flex-1">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {allProducts.filter(p => p.name.toLowerCase().includes(cakeSearch.toLowerCase())).map(prod => (
                  <div key={prod.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden hover:border-brand-strawberry hover:shadow-xl hover:-translate-y-1 transition-all duration-300 ease-in-out flex flex-col group cursor-pointer">
                    <div className="aspect-square bg-slate-100 relative overflow-hidden">
                      {prod.image_url ? (
                        <img src={prod.image_url} alt={prod.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-in-out" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-3xl">🎂</div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3">
                        <button 
                          onClick={() => handleUseExistingProduct(prod.id)}
                          className="bg-white text-brand-strawberry text-sm font-bold py-1.5 px-3 rounded-lg shadow-lg hover:bg-brand-softwhite transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 ease-out"
                        >
                          Use this
                        </button>
                      </div>
                    </div>
                    <div className="p-3 flex-1 flex flex-col">
                      <h4 className="font-bold text-slate-900 text-sm mb-1 leading-tight line-clamp-2">{prod.name}</h4>
                      <p className="text-[10px] uppercase tracking-wider text-slate-500 mb-2">{categories.find(c => c.id === prod.category_id)?.name || 'Uncategorized'}</p>
                      <div className="mt-auto">
                        <p className="text-brand-strawberry text-sm font-bold">Rs. {prod.base_price?.toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link to="/admin/products" className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-500">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 font-serif flex items-center gap-3">
              {id ? 'Edit Cake Details' : 'Adding a New Cake'}
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Configure product details, sizes, pricing, and optional extras
            </p>
          </div>
        </div>
      </div>

      {!id && allProducts.length > 0 && !copiedFromProduct && (
        <div className="mb-8 bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-serif font-bold text-slate-900 uppercase tracking-wider mb-1">Start from a Previous Cake</h2>
              <p className="text-slate-500 text-sm">Choose one of your previous products to reuse its details.</p>
            </div>
            <button 
              onClick={() => setShowPreviousCakesModal(true)}
              className="text-brand-strawberry font-medium text-sm hover:text-brand-rose flex items-center flex-shrink-0 ml-4"
            >
              View All <ArrowLeft className="w-4 h-4 ml-1 rotate-180" />
            </button>
          </div>
          
          <div className="flex md:grid md:grid-cols-4 lg:grid-cols-6 gap-4 overflow-x-auto pb-4 snap-x hide-scrollbar -mx-2 px-2 md:mx-0 md:px-0">
            {allProducts.slice(0, 6).map(prod => (
              <div key={prod.id} className="min-w-[140px] md:min-w-0 flex-shrink-0 snap-start bg-white border border-slate-200 rounded-xl overflow-hidden hover:border-brand-strawberry hover:shadow-xl md:hover:-translate-y-1 transition-all duration-300 ease-in-out flex flex-col group cursor-pointer" onClick={() => handleUseExistingProduct(prod.id)}>
                <div className="aspect-square bg-slate-50 relative overflow-hidden">
                  {prod.image_url ? (
                    <img src={prod.image_url} alt={prod.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-in-out" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-3xl">🎂</div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-2">
                    <span className="bg-white text-brand-strawberry text-center text-xs font-bold py-1.5 px-2 rounded-lg shadow-md transform translate-y-2 group-hover:translate-y-0 transition-all duration-300 ease-out">
                      Use
                    </span>
                  </div>
                </div>
                <div className="p-3">
                  <h4 className="font-bold text-slate-900 text-xs truncate mb-1">{prod.name}</h4>
                  <p className="text-brand-strawberry text-xs font-bold">Rs. {prod.base_price?.toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {copiedFromProduct && (
        <div className="mb-8 p-4 bg-brand-rose/10 border border-brand-petal rounded-xl flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-slate-700 hidden sm:inline">Based on</span>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg overflow-hidden bg-white shadow-sm flex-shrink-0">
                {copiedFromProduct.image_url ? (
                  <img src={copiedFromProduct.image_url} className="w-full h-full object-cover" alt="" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-lg">🎂</div>
                )}
              </div>
              <div>
                <span className="font-bold text-slate-900 text-sm block">{copiedFromProduct.name}</span>
                <span className="text-xs text-brand-strawberry font-medium">Details & image copied</span>
              </div>
            </div>
          </div>
          <button 
            onClick={handleClearForm} 
            className="text-sm font-medium text-slate-500 hover:text-red-500 transition-colors bg-white px-3 py-1.5 rounded-lg border border-slate-200 hover:border-red-200"
          >
            × Clear & Start Fresh
          </button>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Nav (Horizontal on mobile) */}
        <div className="lg:w-64 flex-shrink-0">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-2 flex lg:flex-col gap-1 lg:sticky lg:top-8 overflow-x-auto hide-scrollbar">
            <button
              onClick={() => setActiveTab('general')}
              className={`whitespace-nowrap px-4 py-3 rounded-xl text-left text-sm font-medium transition-colors flex items-center gap-2 ${activeTab === 'general' ? 'bg-brand-rose/10 text-brand-strawberry' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center text-[10px] ${activeTab === 'general' || formData.name ? 'border-brand-strawberry text-brand-strawberry' : 'border-slate-300'}`}>
                {(activeTab !== 'general' && formData.name) ? '✓' : '1'}
              </div>
              Product Details
            </button>
            <button
              onClick={() => setActiveTab('variants')}
              className={`whitespace-nowrap px-4 py-3 rounded-xl text-left text-sm font-medium transition-colors flex items-center gap-3 lg:justify-between ${activeTab === 'variants' ? 'bg-brand-rose/10 text-brand-strawberry' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <div className="flex items-center gap-2">
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center text-[10px] ${activeTab === 'variants' || variants.length > 0 ? 'border-brand-strawberry text-brand-strawberry' : 'border-slate-300'}`}>
                  {(activeTab !== 'variants' && variants.length > 0) ? '✓' : '2'}
                </div>
                Sizes & Pricing
              </div>
              <span className="bg-slate-100 text-slate-600 text-xs py-0.5 px-2 rounded-full">{variants.length}</span>
            </button>
            <button
              onClick={() => setActiveTab('options')}
              className={`whitespace-nowrap px-4 py-3 rounded-xl text-left text-sm font-medium transition-colors flex items-center gap-3 lg:justify-between ${activeTab === 'options' ? 'bg-brand-rose/10 text-brand-strawberry' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <div className="flex items-center gap-2">
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center text-[10px] ${activeTab === 'options' || optionGroups.length > 0 ? 'border-brand-strawberry text-brand-strawberry' : 'border-slate-300'}`}>
                  {(activeTab !== 'options' && optionGroups.length > 0) ? '✓' : '3'}
                </div>
                Choices & Add-ons
              </div>
              <span className="bg-slate-100 text-slate-600 text-xs py-0.5 px-2 rounded-full">{optionGroups.length}</span>
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
          
          {/* GENERAL TAB */}
          {activeTab === 'general' && (
            <div className="space-y-6">
              <h2 className="text-lg font-serif font-semibold text-slate-900 border-b pb-2">Basic Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Product Name</label>
                  <input
                    value={formData.name}
                    onChange={e => {
                      setFormData({...formData, name: e.target.value});
                      if (e.target.value.trim()) setErrors({...errors, name: ''});
                    }}
                    className={`w-full px-4 py-2.5 rounded-xl border focus:ring-2 outline-none transition-colors ${errors.name ? 'border-red-500 focus:ring-red-200' : 'border-slate-200 focus:ring-brand-blush focus:border-brand-blush'}`}
                  />
                  {errors.name && <p className="text-red-500 text-xs mt-1 font-medium animate-in slide-in-from-top-1">{errors.name}</p>}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Base Price (LKR)</label>
                  <input
                    type="number"
                    value={formData.base_price}
                    onChange={e => {
                      setFormData({...formData, base_price: Number(e.target.value)});
                      if (Number(e.target.value) >= 0) setErrors({...errors, base_price: ''});
                    }}
                    className={`w-full px-4 py-2.5 rounded-xl border focus:ring-2 outline-none transition-colors ${errors.base_price ? 'border-red-500 focus:ring-red-200' : 'border-slate-200 focus:ring-brand-blush focus:border-brand-blush'}`}
                  />
                  {errors.base_price ? (
                    <p className="text-red-500 text-xs mt-1 font-medium animate-in slide-in-from-top-1">{errors.base_price}</p>
                  ) : (
                    <p className="text-xs text-slate-500 mt-1">Fallback price if no variants exist.</p>
                  )}
                </div>

                <div className="relative">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                  <input
                    type="text"
                    value={categorySearch}
                    onChange={e => {
                      setCategorySearch(e.target.value);
                      setIsCategoryDropdownOpen(true);
                      // Clear actual category_id if they modify the search box to encourage selection
                      if (formData.category_id) setFormData({ ...formData, category_id: '' });
                    }}
                    onFocus={() => setIsCategoryDropdownOpen(true)}
                    placeholder="Search or type new category..."
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-blush outline-none"
                  />
                  {isCategoryDropdownOpen && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-auto">
                      {categories.filter(c => c.name.toLowerCase().includes(categorySearch.toLowerCase())).map(cat => (
                        <div
                          key={cat.id}
                          className="px-4 py-2 hover:bg-slate-50 cursor-pointer text-sm text-slate-700"
                          onClick={() => {
                            setFormData({ ...formData, category_id: cat.id });
                            setCategorySearch(cat.name);
                            setIsCategoryDropdownOpen(false);
                          }}
                        >
                          {cat.name}
                        </div>
                      ))}
                      {categorySearch.trim() && !categories.some(c => c.name.toLowerCase() === categorySearch.trim().toLowerCase()) && (
                        <div 
                          className="px-4 py-3 bg-brand-rose/10 text-brand-strawberry hover:bg-brand-rose/20 cursor-pointer text-sm font-medium border-t border-slate-100 flex items-center"
                          onClick={handleCreateCategory}
                        >
                          <Plus className="w-4 h-4 mr-1.5" />
                          Create "{categorySearch}"
                        </div>
                      )}
                    </div>
                  )}
                  {/* Backdrop to close dropdown */}
                  {isCategoryDropdownOpen && (
                    <div className="fixed inset-0 z-0" onClick={() => setIsCategoryDropdownOpen(false)}></div>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Short Description</label>
                  <input
                    value={formData.short_description}
                    onChange={e => {
                      setFormData({...formData, short_description: e.target.value});
                      if (e.target.value.trim()) setErrors({...errors, short_description: ''});
                    }}
                    className={`w-full px-4 py-2.5 rounded-xl border focus:ring-2 outline-none transition-colors ${errors.short_description ? 'border-red-500 focus:ring-red-200' : 'border-slate-200 focus:ring-brand-blush focus:border-brand-blush'}`}
                  />
                  {errors.short_description && <p className="text-red-500 text-xs mt-1 font-medium animate-in slide-in-from-top-1">{errors.short_description}</p>}
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-2">Product Image</label>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                    {imagePreview && (
                      <div className="relative">
                        <img src={imagePreview} className="w-24 h-24 rounded-lg object-cover shadow-sm bg-white" alt="Preview" />
                        <span className="absolute -top-2 -right-2 bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                          Primary
                        </span>
                      </div>
                    )}
                    <div className="flex-1">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={e => {
                          if (e.target.files?.[0]) {
                            setImageFile(e.target.files[0]);
                            setImagePreview(URL.createObjectURL(e.target.files[0]));
                          }
                        }}
                        className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-brand-rose/20 file:text-brand-strawberry hover:file:bg-brand-rose/40 cursor-pointer"
                      />
                      <p className="text-xs text-slate-500 mt-2">
                        {copiedFromProduct ? 'Uploading a new image will only affect this new product.' : 'Upload a high quality square image. Maximum size 5MB.'}
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                  <select
                    value={formData.is_active}
                    onChange={e => setFormData({...formData, is_active: Number(e.target.value)})}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-blush outline-none"
                  >
                    <option value={1}>Active</option>
                    <option value={0}>Draft / Hidden</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Lead Time (Hours)</label>
                  <input
                    type="number"
                    value={formData.lead_time_hours}
                    onChange={e => setFormData({...formData, lead_time_hours: Number(e.target.value)})}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-blush outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* VARIANTS TAB */}
          {activeTab === 'variants' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b pb-2">
                <div>
                  <h2 className="text-lg font-serif font-semibold text-slate-900">Pricing Variants</h2>
                  <p className="text-sm text-slate-500">e.g., 6 Inch, 8 Inch. These define the base price.</p>
                </div>
                <button
                  onClick={addVariant}
                  className="flex items-center px-4 py-2 bg-brand-rose/20 text-brand-strawberry rounded-xl hover:bg-brand-rose/30 transition-colors text-sm font-medium"
                >
                  <Plus className="w-4 h-4 mr-1.5" />
                  Add Variant
                </button>
              </div>

              {variants.length === 0 ? (
                <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  <p className="text-slate-500">No variants added. Product will use its Base Price.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {variants.map((variant, index) => (
                    <div key={variant.id || index} className="p-5 border border-slate-200 rounded-xl bg-slate-50/50">
                      <div className="flex gap-4">
                        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Label (e.g., 6 Inch)</label>
                            <input
                              value={variant.label}
                              onChange={e => {
                                const newVariants = [...variants];
                                newVariants[index].label = e.target.value;
                                setVariants(newVariants);
                              }}
                              className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-brand-blush outline-none text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Price (LKR)</label>
                            <input
                              type="number"
                              value={variant.price}
                              onChange={e => {
                                const newVariants = [...variants];
                                newVariants[index].price = Number(e.target.value);
                                setVariants(newVariants);
                              }}
                              className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-brand-blush outline-none text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Weight / Servings</label>
                            <input
                              value={variant.weight}
                              onChange={e => {
                                const newVariants = [...variants];
                                newVariants[index].weight = e.target.value;
                                setVariants(newVariants);
                              }}
                              placeholder="e.g. 1kg (8-10 pax)"
                              className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-brand-blush outline-none text-sm"
                            />
                          </div>
                          <div className="flex items-end">
                             <label className="flex items-center gap-2 mb-2">
                                <input
                                  type="checkbox"
                                  checked={!!variant.is_default}
                                  onChange={e => {
                                    const newVariants = variants.map((v, i) => ({
                                      ...v,
                                      is_default: i === index ? 1 : 0
                                    }));
                                    setVariants(newVariants);
                                  }}
                                  className="rounded text-brand-strawberry focus:ring-brand-strawberry"
                                />
                                <span className="text-sm font-medium text-slate-700">Default Selected</span>
                             </label>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            const newVariants = variants.filter((_, i) => i !== index);
                            setVariants(newVariants);
                          }}
                          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg self-start transition-colors"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* OPTIONS TAB */}
          {activeTab === 'options' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b pb-2">
                <div>
                  <h2 className="text-lg font-serif font-semibold text-slate-900">Choices & Add-ons</h2>
                  <p className="text-sm text-slate-500">e.g., Flavor Upgrades, Custom Message, Toppers</p>
                </div>
                <button
                  onClick={addOptionGroup}
                  className="flex items-center px-4 py-2 bg-brand-rose/20 text-brand-strawberry rounded-xl hover:bg-brand-rose/30 transition-colors text-sm font-medium"
                >
                  <Plus className="w-4 h-4 mr-1.5" />
                  Add Choice
                </button>
              </div>

              {optionGroups.length === 0 ? (
                <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  <p className="text-slate-500">No extra choices added. Product has no add-ons or customizations.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {optionGroups.map((group, gIndex) => (
                    <div key={group.id || gIndex} className="border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:border-brand-petal transition-colors">
                      <div className="bg-slate-50 p-4 border-b border-slate-200 flex items-center justify-between">
                        <div className="flex gap-4 flex-1">
                          <div className="flex-1">
                            <input
                              value={group.name}
                              onChange={e => {
                                const newGroups = [...optionGroups];
                                newGroups[gIndex].name = e.target.value;
                                setOptionGroups(newGroups);
                              }}
                              placeholder="Choice Name (e.g., Select Flavor)"
                              className="w-full bg-transparent font-medium text-slate-900 outline-none placeholder:text-slate-400"
                            />
                          </div>
                          <select
                            value={group.inputType}
                            onChange={e => {
                              const newGroups = [...optionGroups];
                              newGroups[gIndex].inputType = e.target.value as any;
                              setOptionGroups(newGroups);
                            }}
                            className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-sm outline-none font-medium text-slate-700"
                          >
                            <option value="radio">Single Choice (Radio)</option>
                            <option value="checkbox">Multiple Choice (Checkboxes)</option>
                            <option value="dropdown">Dropdown</option>
                            <option value="text">Text Input (Message)</option>
                          </select>
                          <label className="flex items-center gap-2 text-sm text-slate-700 font-medium">
                            <input
                              type="checkbox"
                              checked={!!group.isRequired}
                              onChange={e => {
                                const newGroups = [...optionGroups];
                                newGroups[gIndex].isRequired = e.target.checked;
                                setOptionGroups(newGroups);
                              }}
                              className="rounded border-slate-300 text-brand-strawberry focus:ring-brand-strawberry w-4 h-4"
                            />
                            Customer must select this
                          </label>
                        </div>
                        <button
                          onClick={() => {
                            const newGroups = optionGroups.filter((_, i) => i !== gIndex);
                            setOptionGroups(newGroups);
                          }}
                          className="ml-4 p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="p-4 bg-white">
                        {group.inputType === 'text' ? (
                          <div className="text-sm text-slate-500">
                            <label className="block mb-1">Max Characters allowed</label>
                            <input
                              type="number"
                              value={group.maxChar || ''}
                              onChange={e => {
                                const newGroups = [...optionGroups];
                                newGroups[gIndex].maxChar = Number(e.target.value);
                                setOptionGroups(newGroups);
                              }}
                              className="border border-slate-200 rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-brand-blush max-w-[200px]"
                              placeholder="Unlimited"
                            />
                          </div>
                        ) : (
                          <div>
                            <div className="space-y-3 mb-4">
                              {(group.options || []).map((opt, oIndex) => (
                                <div key={opt.id || oIndex} className="flex gap-3 items-center">
                                  <GripVertical className="w-4 h-4 text-slate-300 cursor-grab" />
                                  <input
                                    value={opt.label}
                                    onChange={e => {
                                      const newGroups = [...optionGroups];
                                      newGroups[gIndex].options![oIndex].label = e.target.value;
                                      setOptionGroups(newGroups);
                                    }}
                                    placeholder="Option Label (e.g., Chocolate Truffle)"
                                    className="flex-1 px-4 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-brand-blush"
                                  />
                                  <div className="relative">
                                    <span className="absolute left-3 top-2 text-slate-400 text-sm">Rs. +</span>
                                    <input
                                      type="number"
                                      value={opt.priceModifier || 0}
                                      onChange={e => {
                                        const newGroups = [...optionGroups];
                                        newGroups[gIndex].options![oIndex].priceModifier = Number(e.target.value);
                                        setOptionGroups(newGroups);
                                      }}
                                      className="w-32 pl-10 pr-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-brand-blush"
                                      placeholder="0"
                                    />
                                  </div>
                                  <button
                                    onClick={() => {
                                      const newGroups = [...optionGroups];
                                      newGroups[gIndex].options = newGroups[gIndex].options!.filter((_, i) => i !== oIndex);
                                      setOptionGroups(newGroups);
                                    }}
                                    className="p-2 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              ))}
                            </div>
                            <button
                              onClick={() => {
                                const newGroups = [...optionGroups];
                                newGroups[gIndex].options = [...(newGroups[gIndex].options || []), {
                                  id: crypto.randomUUID(),
                                  label: '',
                                  priceModifier: 0,
                                  isAvailable: true
                                }];
                                setOptionGroups(newGroups);
                              }}
                              className="text-sm font-medium text-brand-strawberry hover:text-brand-rose flex items-center px-2 py-1 rounded-md hover:bg-brand-rose/10 transition-colors"
                            >
                              <Plus className="w-4 h-4 mr-1" /> Add Option
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      </div>
      
      {/* STICKY SAVE BAR */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.1)] py-4 px-8 z-40 transform transition-transform">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
             {draftSavedAt && !id && (
                <span className="text-sm text-slate-500 flex items-center">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2"></span>
                  Draft saved {draftSavedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
             )}
          </div>
          <div className="flex items-center gap-3">
             <button
                className="px-6 py-2.5 border border-slate-200 text-slate-700 font-medium rounded-xl hover:bg-slate-50 transition-colors"
             >
                Preview
             </button>
             <button
               onClick={handleSave}
               disabled={saving}
               className="flex items-center px-8 py-2.5 bg-brand-strawberry text-white rounded-xl hover:bg-brand-rose transition-colors font-medium shadow-sm hover:shadow-md"
             >
               {saving ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <Save className="w-5 h-5 mr-2" />}
               Publish Cake
             </button>
          </div>
        </div>
      </div>
    </div>
  );
}
