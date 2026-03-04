import React from 'react';
import { Provider } from 'react-redux';
import { store } from './store';
import { useAppSelector } from './hooks/useStore';
import ProductList from './components/product/ProductList';
import CheckoutForm from './components/checkout/CheckoutForm';
import PaymentSummary from './components/payment/PaymentSummary';
import PaymentResult from './components/payment/PaymentResult';
import './App.css';

const AppContent: React.FC = () => {
  const { currentStep } = useAppSelector(state => state.checkout);

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return <ProductList />;
      case 1:
        return <CheckoutForm />;
      case 2:
        return <PaymentSummary />;
      case 3:
        return <PaymentResult />;
      default:
        return <ProductList />;
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Tienda Online</h1>
      </header>
      <main className="app-main">
        {renderStep()}
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
};

export default App;
