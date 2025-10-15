import React, { useState } from 'react';
import { Plus, Package, ShoppingCart } from 'lucide-react';
import { useData } from '../../hooks/useData';
import { Product, ProductSale } from '../../types';
import { Modal } from '../Modal';

export const ProductManager: React.FC = () => {
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showSellModal, setShowSellModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [newProduct, setNewProduct] = useState({
    name: '',
    model: '',
    description: '',
    image: ''
  });
  const [saleData, setSaleData] = useState({
    quantity: '',
    date: ''
  });

  const { products, addProduct, updateProduct } = useData();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const product: Product = {
      id: Date.now().toString(),
      name: newProduct.name,
      model: newProduct.model,
      description: newProduct.description,
      image: newProduct.image,
      sales: [],
      createdAt: new Date().toISOString()
    };

    addProduct(product);
    setNewProduct({ name: '', model: '', description: '', image: '' });
    setShowAddProduct(false);
  };

  const handleSell = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedProduct || !saleData.quantity || !saleData.date) return;

    const sale: ProductSale = {
      id: Date.now().toString(),
      quantity: parseInt(saleData.quantity),
      date: saleData.date,
      createdAt: new Date().toISOString()
    };

    const updatedProduct = {
      ...selectedProduct,
      sales: [...selectedProduct.sales, sale]
    };

    updateProduct(selectedProduct.id, updatedProduct);
    setSaleData({ quantity: '', date: '' });
    setShowSellModal(false);
    setSelectedProduct(null);
  };

  const getTotalSales = (product: Product) => {
    return product.sales.reduce((total, sale) => total + sale.quantity, 0);
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Product Manager</h2>
                <p className="text-gray-600 mt-2">Manage products and track sales</p>
              </div>
              <button
                onClick={() => setShowAddProduct(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Product</span>
              </button>
            </div>
          </div>

          <div className="p-6">
            {products.length === 0 ? (
              <div className="text-center py-12">
                <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-800 mb-2">No Products Yet</h3>
                <p className="text-gray-600 mb-6">Start by adding your first product</p>
                <button
                  onClick={() => setShowAddProduct(true)}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Add Product
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map(product => (
                  <div key={product.id} className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
                    {/* Product Image */}
                    <div className="h-48 bg-gray-100 flex items-center justify-center">
                      {product.image ? (
                        <img 
                          src={product.image} 
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Package className="w-16 h-16 text-gray-400" />
                      )}
                    </div>

                    {/* Product Info */}
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-800 mb-1">{product.name}</h3>
                      <p className="text-sm text-gray-600 mb-2">Model: {product.model}</p>
                      <p className="text-sm text-gray-600 mb-4">{product.description}</p>
                      
                      {/* Sales Info */}
                      <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                        <span>Total Sales: {getTotalSales(product)}</span>
                        <span>Records: {product.sales.length}</span>
                      </div>

                      {/* Sell Button */}
                      <button
                        onClick={() => {
                          setSelectedProduct(product);
                          setShowSellModal(true);
                        }}
                        className="w-full py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center space-x-2"
                      >
                        <ShoppingCart className="w-4 h-4" />
                        <span>Sell</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Product Modal */}
      <Modal
        isOpen={showAddProduct}
        onClose={() => {
          setShowAddProduct(false);
          setNewProduct({ name: '', model: '', description: '', image: '' });
        }}
        title="Add New Product"
      >
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Product Name
            </label>
            <input
              type="text"
              value={newProduct.name}
              onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Model
            </label>
            <input
              type="text"
              value={newProduct.model}
              onChange={(e) => setNewProduct({ ...newProduct, model: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Product Description
            </label>
            <textarea
              value={newProduct.description}
              onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Product Image URL (Optional)
            </label>
            <input
              type="url"
              value={newProduct.image}
              onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="https://example.com/image.jpg"
            />
          </div>

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={() => {
                setShowAddProduct(false);
                setNewProduct({ name: '', model: '', description: '', image: '' });
              }}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Save Product
            </button>
          </div>
        </form>
      </Modal>

      {/* Sell Product Modal */}
      <Modal
        isOpen={showSellModal}
        onClose={() => {
          setShowSellModal(false);
          setSelectedProduct(null);
          setSaleData({ quantity: '', date: '' });
        }}
        title={`Sell ${selectedProduct?.name || 'Product'}`}
      >
        <form onSubmit={handleSell} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Quantity
            </label>
            <input
              type="number"
              min="1"
              value={saleData.quantity}
              onChange={(e) => setSaleData({ ...saleData, quantity: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date of Sale
            </label>
            <input
              type="date"
              value={saleData.date}
              onChange={(e) => setSaleData({ ...saleData, date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              required
            />
          </div>

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={() => {
                setShowSellModal(false);
                setSelectedProduct(null);
                setSaleData({ quantity: '', date: '' });
              }}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              Record Sale
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};