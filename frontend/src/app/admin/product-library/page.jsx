// 'use client';

// import { useState, useEffect, useCallback, useRef, memo } from 'react';
// import { Plus, Edit, Trash2, X, Search, Image as ImageIcon } from 'lucide-react';

// const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
// const PLACEHOLDER_IMAGE = '/placeholder-product.jpg';
// const MAX_IMAGE_SIZE_MB = 5;

// const ProductThumbnail = memo(function ProductThumbnail({ productId, imageUrl, hasImage }) {
//   const [src, setSrc] = useState(imageUrl || null);
//   const [loading, setLoading] = useState(!imageUrl && hasImage);

//   useEffect(() => {
//     if (imageUrl) {
//       setSrc(imageUrl);
//       setLoading(false);
//       return;
//     }

//     if (!hasImage) {
//       setLoading(false);
//       return;
//     }

//     let cancelled = false;

//     (async () => {
//       try {
//         const res = await fetch(`${API_URL}/api/admin/products/${productId}/image`);
//         const data = await res.json();
//         if (!cancelled && data.success && data.data?.image) {
//           setSrc(data.data.image);
//         }
//       } catch {
//         // thumbnail optional
//       } finally {
//         if (!cancelled) setLoading(false);
//       }
//     })();

//     return () => {
//       cancelled = true;
//     };
//   }, [productId, imageUrl, hasImage]);

//   if (loading) {
//     return <div className="w-full h-full bg-gray-200 dark:bg-gray-600 animate-pulse" />;
//   }

//   if (src && src !== PLACEHOLDER_IMAGE) {
//     return (
//       <img
//         src={src}
//         alt=""
//         loading="lazy"
//         decoding="async"
//         className="w-full h-full object-cover"
//       />
//     );
//   }

//   return <ImageIcon className="text-gray-400" size={20} />;
// });

// async function uploadImageToImgBB(file) {
//   const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
//   if (!apiKey) return null;

//   const formData = new FormData();
//   formData.append('image', file);

//   const response = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
//     method: 'POST',
//     body: formData,
//   });

//   if (!response.ok) return null;

//   const data = await response.json();
//   return data.success && data.data?.url ? data.data.url : null;
// }

// function readFileAsDataURL(file) {
//   return new Promise((resolve, reject) => {
//     const reader = new FileReader();
//     reader.onloadend = () => resolve(reader.result);
//     reader.onerror = reject;
//     reader.readAsDataURL(file);
//   });
// }

// export default function ProductLibrary() {
//   const [products, setProducts] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [error, setError] = useState(null);
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [loadingProduct, setLoadingProduct] = useState(false);
//   const [vipStats, setVipStats] = useState({});

//   const [formData, setFormData] = useState({
//     id: null,
//     name: '',
//     image: '',
//     orderAmount: '',
//     commission: '',
//     vipTier: 'VIP 1',
//   });

//   const [saving, setSaving] = useState(false);
//   const [uploadingImage, setUploadingImage] = useState(false);
//   const searchDebounceRef = useRef(null);
//   const hasLoadedRef = useRef(false);

//   // Calculate VIP tier statistics
//   useEffect(() => {
//     const stats = {};
//     products.forEach(product => {
//       const tier = product.vipTier || 'Unknown';
//       stats[tier] = (stats[tier] || 0) + 1;
//     });
//     setVipStats(stats);
//   }, [products]);

//   const fetchProducts = useCallback(async (search = '', { silent = false } = {}) => {
//     try {
//       if (silent) {
//         setRefreshing(true);
//       } else {
//         setLoading(true);
//       }
//       setError(null);

//       const params = new URLSearchParams({ limit: '100' });
//       if (search.trim()) params.set('search', search.trim());

//       const res = await fetch(`${API_URL}/api/admin/products?${params}`);
      
//       // Check if response is JSON
//       const contentType = res.headers.get('content-type');
//       if (!contentType || !contentType.includes('application/json')) {
//         throw new Error('Backend server is not responding correctly. Please make sure the backend server is running on port 5000.');
//       }
      
//       if (!res.ok) {
//         throw new Error(`HTTP error! status: ${res.status}`);
//       }
      
//       const data = await res.json();

//       if (data.success) {
//         setProducts(data.data);
//       } else {
//         setError(data.message || 'Failed to fetch products');
//       }
//     } catch (err) {
//       console.error('Error fetching products:', err);
      
//       // Better error messages
//       let errorMessage = 'Failed to load products';
      
//       if (err.message.includes('Failed to fetch') || err.message.includes('NetworkError')) {
//         errorMessage = 'Cannot connect to backend server. Please make sure the backend server is running on port 5000.';
//       } else if (err.message.includes('not responding correctly')) {
//         errorMessage = err.message;
//       } else {
//         errorMessage = err.message;
//       }
      
//       setError(errorMessage);
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, []);

//   useEffect(() => {
//     if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);

//     const delay = hasLoadedRef.current && searchTerm ? 300 : 0;
//     searchDebounceRef.current = setTimeout(async () => {
//       await fetchProducts(searchTerm, { silent: hasLoadedRef.current });
//       hasLoadedRef.current = true;
//     }, delay);

//     return () => {
//       if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
//     };
//   }, [searchTerm, fetchProducts]);

//   const handleOpenModal = async (product = null) => {
//     if (!product) {
//       setFormData({
//         id: null,
//         name: '',
//         image: '',
//         orderAmount: '',
//         commission: '',
//         vipTier: 'VIP 1',
//       });
//       setIsModalOpen(true);
//       return;
//     }

//     setIsModalOpen(true);
//     setLoadingProduct(true);
//     setFormData({
//       id: product._id,
//       name: product.name,
//       image: product.image || '',
//       orderAmount: product.orderAmount,
//       commission: product.commission,
//       vipTier: product.vipTier,
//     });

//     try {
//       const res = await fetch(`${API_URL}/api/admin/products/${product._id}`);
//       const data = await res.json();
//       if (data.success) {
//         setFormData({
//           id: data.data._id,
//           name: data.data.name,
//           image: data.data.image || '',
//           orderAmount: data.data.orderAmount,
//           commission: data.data.commission,
//           vipTier: data.data.vipTier,
//         });
//       }
//     } catch {
//       // keep list row data as fallback
//     } finally {
//       setLoadingProduct(false);
//     }
//   };

//   const handleCloseModal = () => {
//     setIsModalOpen(false);
//     setLoadingProduct(false);
//   };

//   const handleImageUpload = async (e) => {
//     const file = e.target.files[0];
//     if (!file) return;

//     if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
//       alert(`Image must be under ${MAX_IMAGE_SIZE_MB}MB`);
//       e.target.value = '';
//       return;
//     }

//     setUploadingImage(true);
//     try {
//       const imgbbUrl = await uploadImageToImgBB(file);
//       const image = imgbbUrl || (await readFileAsDataURL(file));
//       setFormData((prev) => ({ ...prev, image }));
//     } catch (err) {
//       alert(err.message || 'Failed to process image');
//     } finally {
//       setUploadingImage(false);
//       e.target.value = '';
//     }
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setSaving(true);
//     try {
//       const url = formData.id
//         ? `${API_URL}/api/admin/products/${formData.id}`
//         : `${API_URL}/api/admin/products`;

//       const method = formData.id ? 'PUT' : 'POST';

//       const res = await fetch(url, {
//         method,
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(formData),
//       });

//       const data = await res.json();
//       if (data.success) {
//         await fetchProducts(searchTerm, { silent: true });
//         handleCloseModal();
//       } else {
//         alert(data.message || 'Error saving product');
//       }
//     } catch (err) {
//       alert(err.message);
//     } finally {
//       setSaving(false);
//     }
//   };

//   const handleDelete = async (id) => {
//     if (!confirm('Are you sure you want to delete this product?')) return;

//     try {
//       const res = await fetch(`${API_URL}/api/admin/products/${id}`, {
//         method: 'DELETE',
//       });
//       const data = await res.json();
//       if (data.success) {
//         setProducts((prev) => prev.filter((p) => p._id !== id));
//       } else {
//         alert(data.message || 'Error deleting product');
//       }
//     } catch (err) {
//       alert(err.message);
//     }
//   };

//   return (
//     <div className="p-6">
//       <div className="flex justify-between items-center mb-6">
//         <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Product Library</h1>
//         <button
//           onClick={() => handleOpenModal()}
//           className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
//         >
//           <Plus size={20} />
//           Add Product
//         </button>
//       </div>

//       {/* Info Banner */}
//       <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
//         <div className="flex items-start gap-3">
//           <div className="text-blue-600 dark:text-blue-400 text-xl">ℹ️</div>
//           <div className="flex-1">
//             <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">
//               How Products Appear on Task Page
//             </h3>
//             <p className="text-sm text-blue-800 dark:text-blue-200 mb-3">
//               Products added here will automatically appear on the user's Task Page based on their VIP tier. 
//               Each product becomes a task with the specified order amount and commission. 
//               Users will see products matching their VIP level when they access the task page.
//             </p>
            
//             {/* VIP Tier Statistics */}
//             {Object.keys(vipStats).length > 0 && (
//               <div className="flex flex-wrap gap-2 mt-2">
//                 <span className="text-xs font-semibold text-blue-900 dark:text-blue-100">Products by VIP:</span>
//                 {Object.entries(vipStats).sort().map(([tier, count]) => (
//                   <span 
//                     key={tier}
//                     className="px-2 py-1 bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-100 rounded text-xs font-medium"
//                   >
//                     {tier}: {count}
//                   </span>
//                 ))}
//               </div>
//             )}
//           </div>
//         </div>
//       </div>

//       <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
//         <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between gap-4">
//           <div className="relative w-64">
//             <input
//               type="text"
//               placeholder="Search products..."
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               className="w-full pl-10 pr-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
//             />
//             <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
//           </div>
//           {refreshing && (
//             <span className="text-sm text-gray-500 dark:text-gray-400">Updating...</span>
//           )}
//         </div>

//         <div className="overflow-x-auto">
//           <table className="w-full text-left border-collapse">
//             <thead>
//               <tr className="bg-gray-50 dark:bg-gray-700/50">
//                 <th className="p-4 font-medium text-gray-500 dark:text-gray-400 border-b dark:border-gray-700">Image</th>
//                 <th className="p-4 font-medium text-gray-500 dark:text-gray-400 border-b dark:border-gray-700">Name</th>
//                 <th className="p-4 font-medium text-gray-500 dark:text-gray-400 border-b dark:border-gray-700">Price / Amount</th>
//                 <th className="p-4 font-medium text-gray-500 dark:text-gray-400 border-b dark:border-gray-700">Commission</th>
//                 <th className="p-4 font-medium text-gray-500 dark:text-gray-400 border-b dark:border-gray-700">VIP Tier</th>
//                 <th className="p-4 font-medium text-gray-500 dark:text-gray-400 border-b dark:border-gray-700 text-right">Actions</th>
//               </tr>
//             </thead>
//             <tbody>
//               {loading ? (
//                 <tr>
//                   <td colSpan="6" className="p-8 text-center text-gray-500">Loading products...</td>
//                 </tr>
//               ) : error ? (
//                 <tr>
//                   <td colSpan="6" className="p-8 text-center text-red-500">{error}</td>
//                 </tr>
//               ) : products.length === 0 ? (
//                 <tr>
//                   <td colSpan="6" className="p-8 text-center text-gray-500">No products found.</td>
//                 </tr>
//               ) : (
//                 products.map((product) => (
//                   <tr
//                     key={product._id}
//                     className="hover:bg-gray-50 dark:hover:bg-gray-700/50 border-b dark:border-gray-700 last:border-0 transition-colors"
//                   >
//                     <td className="p-4">
//                       <div className="w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-700 overflow-hidden flex items-center justify-center">
//                         <ProductThumbnail
//                           productId={product._id}
//                           imageUrl={product.image}
//                           hasImage={product.hasImage}
//                         />
//                       </div>
//                     </td>
//                     <td className="p-4 font-medium text-gray-800 dark:text-gray-200">{product.name}</td>
//                     <td className="p-4 text-gray-600 dark:text-gray-300">${product.orderAmount}</td>
//                     <td className="p-4 text-gray-600 dark:text-gray-300">${product.commission}</td>
//                     <td className="p-4">
//                       <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full text-xs font-semibold">
//                         {product.vipTier}
//                       </span>
//                     </td>
//                     <td className="p-4 text-right">
//                       <div className="flex items-center justify-end gap-2">
//                         <button
//                           onClick={() => handleOpenModal(product)}
//                           className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
//                         >
//                           <Edit size={18} />
//                         </button>
//                         <button
//                           onClick={() => handleDelete(product._id)}
//                           className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
//                         >
//                           <Trash2 size={18} />
//                         </button>
//                       </div>
//                     </td>
//                   </tr>
//                 ))
//               )}
//             </tbody>
//           </table>
//         </div>
//       </div>

//       {isModalOpen && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
//           <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md overflow-hidden shadow-xl animate-in fade-in zoom-in-95 duration-200">
//             <div className="flex justify-between items-center p-5 border-b dark:border-gray-700">
//               <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
//                 {formData.id ? 'Edit Product' : 'Add New Product'}
//               </h2>
//               <button onClick={handleCloseModal} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
//                 <X size={24} />
//               </button>
//             </div>

//             <form onSubmit={handleSubmit} className="p-5">
//               {loadingProduct ? (
//                 <div className="py-12 text-center text-gray-500">Loading product details...</div>
//               ) : (
//                 <>
//                   <div className="space-y-4">
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Product Name *</label>
//                       <input
//                         type="text"
//                         required
//                         value={formData.name}
//                         onChange={(e) => setFormData({ ...formData, name: e.target.value })}
//                         className="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
//                         placeholder="e.g. Wireless Mouse"
//                       />
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Product Image</label>
//                       <div className="flex items-center gap-4">
//                         <div className="w-16 h-16 rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 overflow-hidden flex items-center justify-center shrink-0">
//                           {formData.image && formData.image !== PLACEHOLDER_IMAGE ? (
//                             <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
//                           ) : (
//                             <ImageIcon className="text-gray-400" size={24} />
//                           )}
//                         </div>
//                         <div className="flex-1">
//                           <input
//                             type="file"
//                             accept="image/*"
//                             onChange={handleImageUpload}
//                             disabled={uploadingImage}
//                             className="w-full text-sm text-gray-500 dark:text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-blue-900/30 dark:file:text-blue-400 dark:hover:file:bg-blue-900/50 transition-colors cursor-pointer disabled:opacity-50"
//                           />
//                           <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
//                             {uploadingImage
//                               ? 'Uploading image...'
//                               : `PNG, JPG, WEBP or GIF. Max ${MAX_IMAGE_SIZE_MB}MB.`}
//                           </p>
//                         </div>
//                       </div>
//                     </div>

//                     <div className="grid grid-cols-2 gap-4">
//                       <div>
//                         <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Price / Amount</label>
//                         <input
//                           type="number"
//                           step="0.01"
//                           value={formData.orderAmount}
//                           onChange={(e) => setFormData({ ...formData, orderAmount: e.target.value })}
//                           className="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
//                           placeholder="0.00"
//                         />
//                       </div>
//                       <div>
//                         <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Commission</label>
//                         <input
//                           type="number"
//                           step="0.01"
//                           value={formData.commission}
//                           onChange={(e) => setFormData({ ...formData, commission: e.target.value })}
//                           className="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
//                           placeholder="0.00"
//                         />
//                       </div>
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">VIP Tier *</label>
//                       <select
//                         required
//                         value={formData.vipTier}
//                         onChange={(e) => setFormData({ ...formData, vipTier: e.target.value })}
//                         className="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
//                       >
//                         {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
//                           <option key={num} value={`VIP ${num}`}>
//                             VIP {num}
//                           </option>
//                         ))}
//                       </select>
//                     </div>
//                   </div>

//                   <div className="mt-6 flex justify-end gap-3">
//                     <button
//                       type="button"
//                       onClick={handleCloseModal}
//                       className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
//                     >
//                       Cancel
//                     </button>
//                     <button
//                       type="submit"
//                       disabled={saving || uploadingImage}
//                       className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50"
//                     >
//                       {saving ? 'Saving...' : formData.id ? 'Update Product' : 'Add Product'}
//                     </button>
//                   </div>
//                 </>
//               )}
//             </form>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }
