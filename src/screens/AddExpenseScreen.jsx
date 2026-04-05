import React, { useState, useContext, useRef } from 'react';
import GlassCard from '../components/GlassCard';
import { AppContext } from '../AppContext';
import './AddExpenseScreen.css';

const AddExpenseScreen = ({ onBack }) => {
  const { addExpense } = useContext(AppContext);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [photoUrl, setPhotoUrl] = useState(null); // base64 representation
  
  const fileInputRef = useRef(null);

  // Convert image to Base64 for localstorage persistence
  const handleCapture = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoUrl(reader.result); // base64 string
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if(amount > 0) {
      addExpense({
        id: Date.now(),
        amount: Number(amount),
        category,
        photo: photoUrl,
        date: new Date().toISOString()
      });
      onBack();
    }
  };

  return (
    <div className="screen fade-in expense-screen">
      <div className="expense-header">
        <button className="back-btn" onClick={onBack}>&larr; Back</button>
        <h2 style={{color: 'var(--text-primary)'}}>Add Expense</h2>
        <div style={{width: '60px'}}></div>
      </div>

      <GlassCard align="center">
        <form onSubmit={handleSubmit} className="expense-form">
          <div className="amount-input-container">
            <span className="currency-symbol">₹</span>
            <input 
              type="number" 
              className="amount-input" 
              placeholder="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              autoFocus
            />
          </div>

          <label className="auth-label" style={{marginTop: '24px'}}>Category</label>
          <select 
            className="auth-input custom-select" 
            value={category} 
            onChange={(e) => setCategory(e.target.value)}
          >
            <option>Food</option>
            <option>Transport</option>
            <option>Shopping</option>
            <option>Bills</option>
            <option>Other</option>
          </select>

          <label className="auth-label" style={{marginTop: '24px'}}>Receipt / Item Photo</label>
          <div 
            className="photo-capture-box" 
            onClick={() => fileInputRef.current.click()}
          >
            {photoUrl ? (
              <img src={photoUrl} alt="Receipt" className="captured-photo" />
            ) : (
              <div className="capture-placeholder">
                <span style={{fontSize: '32px'}}>📷</span>
                <p>Tap to Capture</p>
              </div>
            )}
            <input 
              type="file" 
              accept="image/*" 
              capture="environment" 
              ref={fileInputRef}
              onChange={handleCapture}
              className="hidden-input"
            />
          </div>

          <button type="submit" className="btn-primary submit-expense-btn">
            Save Expense
          </button>
        </form>
      </GlassCard>
    </div>
  );
};

export default AddExpenseScreen;
