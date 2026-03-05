import React, { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks/useStore';
import { setProcessing, setTransactionResult, setError, prevStep, nextStep } from '../../store/checkoutSlice';
import { transactionService } from '../../services/api';
import { formatCardNumber, getCardBrand } from '../../utils/cardValidation';
import { formatCurrency } from '../../utils/format';

const BASE_FEE = 2000;

const PaymentSummary: React.FC = () => {
  const dispatch = useAppDispatch();
  const { selectedProduct, quantity, customerInfo, cardInfo, deliveryInfo } = useAppSelector(
    state => state.checkout
  );
  const [isProcessing, setIsProcessingLocal] = useState(false);

  if (!selectedProduct) {
    return <div className="error">No hay producto seleccionado</div>;
  }

  const subtotal = selectedProduct.price * quantity;
  const deliveryFee = selectedProduct.deliveryFee || 0;
  const total = subtotal + BASE_FEE + deliveryFee;
  const cardBrand = getCardBrand(cardInfo.number);

  const handlePayment = async () => {
    setIsProcessingLocal(true);
    dispatch(setProcessing(true));
    dispatch(setError(null));

    try {
      const result = await transactionService.create({
        productId: selectedProduct.id,
        quantity,
        customerName: customerInfo.name,
        customerEmail: customerInfo.email,
        customerPhone: customerInfo.phone,
        customerDocument: customerInfo.document,
        cardNumber: cardInfo.number.replace(/\s/g, ''),
        cardExpMonth: cardInfo.expMonth,
        cardExpYear: cardInfo.expYear,
        cardCvv: cardInfo.cvv,
        cardHolder: cardInfo.holder,
        deliveryAddress: deliveryInfo.address,
        deliveryCity: deliveryInfo.city,
        deliveryDepartment: deliveryInfo.department,
        deliveryNotes: deliveryInfo.notes,
      });

      dispatch(setTransactionResult(result));
      dispatch(nextStep());
    } catch (error: any) {
      dispatch(setError(error.response?.data?.message || error.message || 'Error al procesar el pago'));
    } finally {
      setIsProcessingLocal(false);
      dispatch(setProcessing(false));
    }
  };

  const handleBack = () => {
    dispatch(prevStep());
  };

  return (
    <div className="backdrop-overlay">
      <div className="backdrop-content">
        <h2>Resumen del Pago</h2>

        <div className="backdrop-section">
          <h4>Producto</h4>
          <div className="product-row">
            <img src={selectedProduct.imageUrl} alt={selectedProduct.name} />
            <div className="product-details">
              <p className="product-name">{selectedProduct.name}</p>
              <p className="product-qty">Cantidad: {quantity}</p>
            </div>
            <span className="product-price">{formatCurrency(subtotal)}</span>
          </div>
        </div>

        <div className="backdrop-section">
          <h4>Cliente</h4>
          <p>{customerInfo.name}</p>
          <p>{customerInfo.email}</p>
          <p>{customerInfo.phone}</p>
        </div>

        <div className="backdrop-section">
          <h4>Entrega</h4>
          <p>{deliveryInfo.address}</p>
          <p>{deliveryInfo.city}, {deliveryInfo.department}</p>
        </div>

        <div className="backdrop-section">
          <h4>Método de Pago</h4>
          <div className="card-display">
            <span className="card-brand">{cardBrand?.brand || 'Card'}</span>
            <span className="card-number">{formatCardNumber(cardInfo.number)}</span>
          </div>
        </div>

        <div className="amount-breakdown">
          <div className="breakdown-row">
            <span>Producto ({quantity}x)</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="breakdown-row">
            <span>Fee base</span>
            <span>{formatCurrency(BASE_FEE)}</span>
          </div>
          <div className="breakdown-row">
            <span>Envío</span>
            <span>{formatCurrency(deliveryFee)}</span>
          </div>
          <div className="breakdown-row total">
            <span>Total a pagar</span>
            <span>{formatCurrency(total)}</span>
          </div>
        </div>

        <button 
          className="pay-button" 
          onClick={handlePayment}
          disabled={isProcessing}
        >
          {isProcessing ? (
            <>
              <span className="spinner-small"></span>
              Procesando...
            </>
          ) : (
            `Pagar ${formatCurrency(total)}`
          )}
        </button>

        <button className="back-button" onClick={handleBack}>
          ← Volver
        </button>

        <p className="security-notice">
          🔒 Pago seguro con Wompi
        </p>
      </div>
    </div>
  );
};

export default PaymentSummary;
