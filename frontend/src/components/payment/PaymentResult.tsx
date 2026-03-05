import React from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks/useStore';
import { resetCheckout, setStep } from '../../store/checkoutSlice';
import { formatCurrency, formatDate } from '../../utils/format';

const PaymentResult: React.FC = () => {
  const dispatch = useAppDispatch();
  const { lastTransactionResult, error } = useAppSelector(
    state => state.checkout
  );

  const isApproved = lastTransactionResult?.transaction.status === 'APPROVED';
  const transaction = lastTransactionResult?.transaction;

  const handleContinue = () => {
    dispatch(resetCheckout());
    dispatch(setStep(0));
  };

  return (
    <div className="payment-result">
      <div className={`result-icon ${isApproved ? 'success' : 'error'}`}>
        {isApproved ? '✓' : '✕'}
      </div>

      <h2>
        {isApproved ? '¡Pago Exitoso!' : 'Pago Fallido'}
      </h2>

      {transaction && (
        <div className="result-details">
          <div className="detail-card">
            <h3>Detalles de la transacción</h3>
            <div className="detail-row">
              <span>Referencia:</span>
              <span className="reference">{transaction.reference}</span>
            </div>
            <div className="detail-row">
              <span>Estado:</span>
              <span className={`status ${transaction.status.toLowerCase()}`}>
                {transaction.status === 'APPROVED' ? 'Aprobado' : 
                 transaction.status === 'DECLINED' ? 'Rechazado' : 
                 transaction.status}
              </span>
            </div>
            <div className="detail-row">
              <span>Monto:</span>
              <span>{formatCurrency(transaction.totalAmount)}</span>
            </div>
            {transaction.cardBrand && (
              <div className="detail-row">
                <span>Tarjeta:</span>
                <span>{transaction.cardBrand} ****{transaction.cardLastFour}</span>
              </div>
            )}
            <div className="detail-row">
              <span>Fecha:</span>
              <span>{formatDate(transaction.createdAt)}</span>
            </div>
          </div>

          {isApproved && lastTransactionResult.delivery && (
            <div className="detail-card delivery">
              <h3>Información de entrega</h3>
              <div className="detail-row">
                <span>Dirección:</span>
                <span>{lastTransactionResult.delivery.address}</span>
              </div>
              <div className="detail-row">
                <span>Ciudad:</span>
                <span>{lastTransactionResult.delivery.city}</span>
              </div>
              <div className="detail-row">
                <span>Departamento:</span>
                <span>{lastTransactionResult.delivery.department}</span>
              </div>
              <div className="detail-row">
                <span>Estado:</span>
                <span className="status processing">
                  {lastTransactionResult.delivery.status === 'processing' ? 'En procesamiento' : 
                   lastTransactionResult.delivery.status}
                </span>
              </div>
            </div>
          )}

          {transaction.errorMessage && (
            <div className="error-message">
              <p>{transaction.errorMessage}</p>
            </div>
          )}
        </div>
      )}

      {error && !transaction && (
        <div className="error-message">
          <p>{error}</p>
        </div>
      )}

      <button className="continue-button" onClick={handleContinue}>
        Continuar comprando
      </button>
    </div>
  );
};

export default PaymentResult;
