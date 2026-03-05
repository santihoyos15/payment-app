import React, { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks/useStore';
import { setCustomerInfo, setCardInfo, setDeliveryInfo, nextStep, prevStep } from '../../store/checkoutSlice';
import { formatCardNumber, getCardBrand } from '../../utils/cardValidation';
import { formatCurrency } from '../../utils/format';

const BASE_FEE = 2000;

const CheckoutForm: React.FC = () => {
  const dispatch = useAppDispatch();
  const { selectedProduct, quantity, customerInfo, cardInfo, deliveryInfo } = useAppSelector(
    state => state.checkout
  );

  const [showCardModal, setShowCardModal] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [cardBrand, setCardBrand] = useState<{ brand: string } | null>(null);

  if (!selectedProduct) {
    return <div className="error">No hay producto seleccionado</div>;
  }

  const subtotal = selectedProduct.price * quantity;
  const deliveryFee = selectedProduct.deliveryFee || 0;
  const total = subtotal + BASE_FEE + deliveryFee;

  const handleCustomerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    dispatch(setCustomerInfo({ [e.target.name]: e.target.value }));
  };

  const handleDeliveryChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    dispatch(setDeliveryInfo({ [e.target.name]: e.target.value }));
  };

  const validateCustomerAndDelivery = (): boolean => {
    const newErrors: { [key: string]: string } = {};
    if (!customerInfo.name.trim()) newErrors.name = 'Nombre requerido';
    if (!customerInfo.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) newErrors.email = 'Email inválido';
    if (!customerInfo.phone.match(/^\d{10,}$/)) newErrors.phone = 'Teléfono inválido';
    if (!deliveryInfo.address.trim()) newErrors.address = 'Dirección requerida';
    if (!deliveryInfo.city.trim()) newErrors.city = 'Ciudad requerida';
    if (!deliveryInfo.department.trim()) newErrors.department = 'Departamento requerido';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleOpenCardModal = () => {
    console.log('Opening card modal...');
    const isValid = validateCustomerAndDelivery();
    console.log('Validation result:', isValid);
    if (isValid) {
      const brand = getCardBrand(cardInfo.number);
      console.log('Card brand:', brand);
      setCardBrand(brand);
      setShowCardModal(true);
      console.log('Modal should be open now');
    } else {
      console.log('Validation failed, errors:', errors);
    }
  };

  const handleCardChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    let formattedValue = value;

    if (name === 'number') {
      formattedValue = formatCardNumber(value);
      const brand = getCardBrand(value);
      setCardBrand(brand);
    } else if (name === 'expMonth' || name === 'expYear') {
      formattedValue = value.replace(/\D/g, '').slice(0, 2);
    } else if (name === 'cvv') {
      formattedValue = value.replace(/\D/g, '').slice(0, 4);
    }

    dispatch(setCardInfo({ [name]: formattedValue }));
  };

  const validateCardInfo = (): boolean => {
    const newErrors: { [key: string]: string } = {};
    
    // Validate card holder name - must have at least 2 words (first and last name)
    const cardHolder = cardInfo.holder.trim();
    const nameParts = cardHolder.split(/\s+/).filter(part => part.length > 0);
    if (nameParts.length < 2) {
      newErrors.cardHolder = 'Ingrese nombre y apellido completos';
    } else if (cardHolder.length < 5) {
      newErrors.cardHolder = 'El nombre es muy corto';
    }
    
    // Validate card number
    if (cardInfo.number.replace(/\s/g, '').length < 13) {
      newErrors.cardNumber = 'Número de tarjeta inválido';
    }
    
    // Validate expiry
    if (!cardInfo.expMonth || !cardInfo.expYear) {
      newErrors.cardExpiry = 'Fecha de vencimiento requerida';
    }
    
    // Validate CVV
    if (cardInfo.cvv.length < 3) {
      newErrors.cardCvv = 'CVV inválido';
    }
    
    setErrors(prev => ({ ...prev, ...newErrors }));
    return Object.keys(newErrors).length === 0;
  };

  const handleProceedToSummary = () => {
    if (validateCardInfo()) {
      setShowCardModal(false);
      dispatch(nextStep());
    }
  };

  return (
    <div className="checkout-form">
      <button className="back-button" onClick={() => dispatch(prevStep())}>
        ← Volver a productos
      </button>

      <div className="product-summary-card">
        <img src={selectedProduct.imageUrl} alt={selectedProduct.name} />
        <div>
          <h3>{selectedProduct.name}</h3>
          <p>Cantidad: {quantity}</p>
        </div>
      </div>

      <section className="form-section">
        <h2>Información del Cliente</h2>
        <div className="form-group">
          <label>Nombre completo</label>
          <input
            type="text"
            name="name"
            value={customerInfo.name}
            onChange={handleCustomerChange}
            placeholder="Juan Pérez"
          />
          {errors.name && <span className="error">{errors.name}</span>}
        </div>

        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            name="email"
            value={customerInfo.email}
            onChange={handleCustomerChange}
            placeholder="juan@ejemplo.com"
          />
          {errors.email && <span className="error">{errors.email}</span>}
        </div>

        <div className="form-group">
          <label>Teléfono</label>
          <input
            type="tel"
            name="phone"
            value={customerInfo.phone}
            onChange={handleCustomerChange}
            placeholder="3001234567"
          />
          {errors.phone && <span className="error">{errors.phone}</span>}
        </div>
      </section>

      <section className="form-section">
        <h2>Información de Entrega</h2>
        <div className="form-group">
          <label>Dirección</label>
          <input
            type="text"
            name="address"
            value={deliveryInfo.address}
            onChange={handleDeliveryChange}
            placeholder="Carrera 10 # 20-30"
          />
          {errors.address && <span className="error">{errors.address}</span>}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Ciudad</label>
            <input
              type="text"
              name="city"
              value={deliveryInfo.city}
              onChange={handleDeliveryChange}
              placeholder="Bogotá"
            />
            {errors.city && <span className="error">{errors.city}</span>}
          </div>

          <div className="form-group">
            <label>Departamento</label>
            <input
              type="text"
              name="department"
              value={deliveryInfo.department}
              onChange={handleDeliveryChange}
              placeholder="Cundinamarca"
            />
            {errors.department && <span className="error">{errors.department}</span>}
          </div>
        </div>

        <div className="form-group">
          <label>Notas (opcional)</label>
          <textarea
            name="notes"
            value={deliveryInfo.notes}
            onChange={handleDeliveryChange}
            placeholder="Instrucciones especiales de entrega..."
          />
        </div>
      </section>

      <div className="summary-section">
        <h3>Resumen del pedido</h3>
        <div className="summary-row">
          <span>Producto ({quantity}x)</span>
          <span>{formatCurrency(subtotal)}</span>
        </div>
        <div className="summary-row">
          <span>Fee base</span>
          <span>{formatCurrency(BASE_FEE)}</span>
        </div>
        <div className="summary-row">
          <span>Envío</span>
          <span>{formatCurrency(deliveryFee)}</span>
        </div>
        <div className="summary-row total">
          <span>Total</span>
          <span>{formatCurrency(total)}</span>
        </div>
      </div>

      <button className="pay-card-button" onClick={handleOpenCardModal}>
        💳 Pagar con tarjeta de crédito
      </button>

      {showCardModal && (
        <div className="modal-overlay" onClick={() => setShowCardModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowCardModal(false)}>×</button>
            
            <h2>Datos de Tarjeta</h2>
            
            <div className="card-brands">
              <span className={cardBrand?.brand === 'VISA' ? 'active visa' : ''}>VISA</span>
              <span className={cardBrand?.brand === 'MASTERCARD' ? 'active mastercard' : ''}>Mastercard</span>
              {cardBrand && cardBrand.brand !== 'VISA' && cardBrand.brand !== 'MASTERCARD' && (
                <span className="active other">{cardBrand.brand}</span>
              )}
            </div>

            <div className="form-group">
              <label>Número de tarjeta</label>
              <input
                type="text"
                name="number"
                value={cardInfo.number}
                onChange={handleCardChange}
                placeholder="4242 4242 4242 4242"
                maxLength={19}
              />
              {errors.cardNumber && <span className="error">{errors.cardNumber}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Mes</label>
                <input
                  type="text"
                  name="expMonth"
                  value={cardInfo.expMonth}
                  onChange={handleCardChange}
                  placeholder="MM"
                  maxLength={2}
                />
              </div>
              <div className="form-group">
                <label>Año</label>
                <input
                  type="text"
                  name="expYear"
                  value={cardInfo.expYear}
                  onChange={handleCardChange}
                  placeholder="AA"
                  maxLength={2}
                />
              </div>
              <div className="form-group">
                <label>CVV</label>
                <input
                  type="text"
                  name="cvv"
                  value={cardInfo.cvv}
                  onChange={handleCardChange}
                  placeholder="123"
                  maxLength={4}
                />
              </div>
            </div>
            {(errors.cardExpiry || errors.cardCvv) && (
              <span className="error">{errors.cardExpiry || errors.cardCvv}</span>
            )}

            <div className="form-group">
              <label>Nombre del titular</label>
              <input
                type="text"
                name="holder"
                value={cardInfo.holder}
                onChange={handleCardChange}
                placeholder="Nombre como aparece en la tarjeta"
              />
              {errors.cardHolder && <span className="error">{errors.cardHolder}</span>}
            </div>

            <button className="continue-button" onClick={handleProceedToSummary}>
              Ver resumen del pago
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CheckoutForm;
