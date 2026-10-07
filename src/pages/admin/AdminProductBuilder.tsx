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

  const handleUseExistingProduct = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const existingId = e.target.value;
    if (!existingId) return;
    if (!window.confirm('This will overwrite current unsaved fields. Continue?')) return;
    
    setLoading(true);
    try {
      const data = await adminService.getProduct(existingId);
      // Strip IDs so it creates new records when saving
      const cleanData = {
        ...data,
        id: undefined,
        name: data.name + ' (Copy)'
      };
      
      const cleanVariants = (data.variants || []).map((v: any) => ({ ...v, id: crypto.randomUUID() }));
      const cleanGroups = (data.optionGroups || []).map((g: any) => ({
        ...g,
        id: crypto.randomUUID(),
        options: (g.options || []).map((o: any) => ({ ...o, id: crypto.randomUUID() }))
      }));

      populateFromData({ ...cleanData, variants: cleanVariants, optionGroups: cleanGroups });
      toast.success('Product data loaded!');
    } catch (error) {
      toast.error('Failed to load product details');
    } finally {
      setLoading(false);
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
    <div className="max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link to="/admin/products" className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-500">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 font-serif flex items-center gap-3">
              {id ? 'Edit Product' : 'Build Product'}
              {!id && draftSavedAt && (
                <span className="text-xs font-normal text-slate-400 bg-slate-100 px-2 py-1 rounded-md flex items-center">
                  Draft saved {draftSavedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Configure product details, pricing variants, and options
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          {!id && (
            <select 
              onChange={handleUseExistingProduct}
              className="px-4 py-2.5 bg-brand-softwhite border border-brand-petal rounded-xl text-sm font-medium text-brand-charcoal outline-none cursor-pointer"
            >
              <option value="">Use Existing Product...</option>
              {allProducts.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          )}

          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center px-6 py-2.5 bg-brand-strawberry text-white rounded-xl hover:bg-brand-rose transition-colors font-medium shadow-sm"
          >
            {saving ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <Save className="w-5 h-5 mr-2" />}
            Save Changes
          </button>
        </div>
      </div>

      <div className="flex gap-8">
        {/* Sidebar Nav */}
        <div className="w-64 flex-shrink-0">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-2 flex flex-col gap-1 sticky top-8">
            <button
              onClick={() => setActiveTab('general')}
              className={`px-4 py-3 rounded-xl text-left text-sm font-medium transition-colors ${activeTab === 'general' ? 'bg-brand-rose/10 text-brand-strawberry' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              General Information
            </button>
            <button
              onClick={() => setActiveTab('variants')}
              className={`px-4 py-3 rounded-xl text-left text-sm font-medium transition-colors flex items-center justify-between ${activeTab === 'variants' ? 'bg-brand-rose/10 text-brand-strawberry' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              Pricing Variants
              <span className="bg-slate-100 text-slate-600 text-xs py-0.5 px-2 rounded-full">{variants.length}</span>
            </button>
            <button
              onClick={() => setActiveTab('options')}
              className={`px-4 py-3 rounded-xl text-left text-sm font-medium transition-colors flex items-center justify-between ${activeTab === 'options' ? 'bg-brand-rose/10 text-brand-strawberry' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              Option Groups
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
              <div className="grid grid-cols-2 gap-6">
                <div className="col-span-2">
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

                <div className="col-span-2">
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
                
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Product Image</label>
                  <div className="flex items-center gap-4">
                    {imagePreview && (
                      <img src={imagePreview} className="w-16 h-16 rounded-lg object-cover bg-slate-50" alt="Preview" />
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={e => {
                        if (e.target.files?.[0]) {
                          setImageFile(e.target.files[0]);
                          setImagePreview(URL.createObjectURL(e.target.files[0]));
                        }
                      }}
                      className="flex-1 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-rose/20 file:text-brand-strawberry hover:file:bg-brand-rose/40"
                    />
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
                        <div className="flex-1 grid grid-cols-2 gap-4">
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
                  <h2 className="text-lg font-serif font-semibold text-slate-900">Option Groups</h2>
                  <p className="text-sm text-slate-500">e.g., Flavor Upgrades, Custom Message, Toppers</p>
                </div>
                <button
                  onClick={addOptionGroup}
                  className="flex items-center px-4 py-2 bg-brand-rose/20 text-brand-strawberry rounded-xl hover:bg-brand-rose/30 transition-colors text-sm font-medium"
                >
                  <Plus className="w-4 h-4 mr-1.5" />
                  Add Option Group
                </button>
              </div>

              {optionGroups.length === 0 ? (
                <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  <p className="text-slate-500">No option groups added. Product has no add-ons or choices.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {optionGroups.map((group, gIndex) => (
                    <div key={group.id || gIndex} className="border border-slate-200 rounded-2xl overflow-hidden">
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
                              placeholder="Group Name (e.g., Select Flavor)"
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
                            className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-sm outline-none"
                          >
                            <option value="radio">Single Choice (Radio)</option>
                            <option value="checkbox">Multiple Choice (Checkboxes)</option>
                            <option value="dropdown">Dropdown</option>
                            <option value="text">Text Input (Message)</option>
                          </select>
                          <label className="flex items-center gap-2 text-sm text-slate-700">
                            <input
                              type="checkbox"
                              checked={!!group.isRequired}
                              onChange={e => {
                                const newGroups = [...optionGroups];
                                newGroups[gIndex].isRequired = e.target.checked;
                                setOptionGroups(newGroups);
                              }}
                              className="rounded text-brand-strawberry focus:ring-brand-strawberry"
                            />
                            Required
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
                            <label className="block mb-1">Max Characters</label>
                            <input
                              type="number"
                              value={group.maxChar || ''}
                              onChange={e => {
                                const newGroups = [...optionGroups];
                                newGroups[gIndex].maxChar = Number(e.target.value);
                                setOptionGroups(newGroups);
                              }}
                              className="border border-slate-200 rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-brand-blush"
                              placeholder="Unlimited"
                            />
                          </div>
                        ) : (
                          <div>
                            <div className="space-y-2 mb-3">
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
                                    className="flex-1 px-3 py-1.5 text-sm border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-brand-blush"
                                  />
                                  <div className="relative">
                                    <span className="absolute left-3 top-1.5 text-slate-400 text-sm">+</span>
                                    <input
                                      type="number"
                                      value={opt.priceModifier || 0}
                                      onChange={e => {
                                        const newGroups = [...optionGroups];
                                        newGroups[gIndex].options![oIndex].priceModifier = Number(e.target.value);
                                        setOptionGroups(newGroups);
                                      }}
                                      className="w-24 pl-6 pr-3 py-1.5 text-sm border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-brand-blush"
                                      placeholder="0"
                                    />
                                  </div>
                                  <button
                                    onClick={() => {
                                      const newGroups = [...optionGroups];
                                      newGroups[gIndex].options = newGroups[gIndex].options!.filter((_, i) => i !== oIndex);
                                      setOptionGroups(newGroups);
                                    }}
                                    className="p-1.5 text-slate-400 hover:text-red-500"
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
                              className="text-sm font-medium text-brand-strawberry hover:text-brand-rose flex items-center"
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
    </div>
  );
}
