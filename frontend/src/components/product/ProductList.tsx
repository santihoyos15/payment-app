import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks/useStore';
import { selectProduct, setQuantity, nextStep } from '../../store/checkoutSlice';
import type { Product } from '../../types';
import { productService } from '../../services/api';
import { formatCurrency } from '../../utils/format';

const ProductList: React.FC = () => {
  const dispatch = useAppDispatch();
  const { currentStep } = useAppSelector(state => state.checkout);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantities, setQuantities] = useState<{ [key: string]: number }>({});

  useEffect(() => {
    loadProducts();
  }, [currentStep]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await productService.getAll();
      setProducts(data);
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectProduct = (product: Product) => {
    const qty = quantities[product.id] || 1;
    dispatch(selectProduct(product));
    dispatch(setQuantity(qty));
    dispatch(nextStep());
  };

  const handleQuantityChange = (productId: string, value: number) => {
    setQuantities(prev => ({ ...prev, [productId]: value }));
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Cargando productos...</p>
      </div>
    );
  }

  return (
    <div className="product-list">
      <h1>Tienda Online</h1>
      <p className="subtitle">Selecciona un producto para comprar</p>
      
      <div className="products-grid">
        {products.map(product => (
          <div key={product.id} className="product-card">
            <div className="product-image">
              <img src={product.imageUrl} alt={product.name} />
              <span className="stock-badge">{product.stock} disponibles</span>
            </div>
            
            <div className="product-info">
              <h3>{product.name}</h3>
              <p className="description">{product.description}</p>
              
              <div className="price-row">
                <span className="price">{formatCurrency(product.price)}</span>
                <span className="delivery-fee">+ {formatCurrency(product.deliveryFee)} envío</span>
              </div>
              
              <div className="quantity-selector">
                <label>Cantidad:</label>
                <div className="quantity-controls">
                  <button 
                    onClick={() => handleQuantityChange(product.id, Math.max(1, (quantities[product.id] || 1) - 1))}
                    disabled={product.stock < 1}
                  >
                    -
                  </button>
                  <span>{quantities[product.id] || 1}</span>
                  <button 
                    onClick={() => handleQuantityChange(product.id, Math.min(product.stock, (quantities[product.id] || 1) + 1))}
                    disabled={(quantities[product.id] || 1) >= product.stock}
                  >
                    +
                  </button>
                </div>
              </div>
              
              <button 
                className="buy-button"
                onClick={() => handleSelectProduct(product)}
                disabled={product.stock < 1}
              >
                {product.stock < 1 ? 'Agotado' : 'Comprar'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProductList;
