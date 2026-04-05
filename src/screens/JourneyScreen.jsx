import React, { useContext, useState, useRef, useMemo } from 'react';
import { AppContext } from '../AppContext';
import './JourneyScreen.css';

// Icons setup
const CAT_ICONS = {
  Food: '🍔',
  Shopping: '🛍️',
  Bills: '📄',
  Transport: '🚗',
  Others: '✨'
};

const TransactionCard = ({ expense, onDelete, onClick }) => {
  const [swipeOffset, setSwipeOffset] = useState(0);
  const startX = useRef(0);
  const currentX = useRef(0);
  const isSwiping = useRef(false);

  // Swipe handlers
  const handleTouchStart = (e) => {
    startX.current = e.touches[0].clientX;
    isSwiping.current = true;
  };

  const handleTouchMove = (e) => {
    if (!isSwiping.current) return;
    currentX.current = e.touches[0].clientX;
    const diff = currentX.current - startX.current;
    
    // Only allow left swipe up to -80px
    if (diff < 0) {
      setSwipeOffset(Math.max(-80, diff));
    } else {
      setSwipeOffset(0);
    }
  };

  const handleTouchEnd = () => {
    isSwiping.current = false;
    if (swipeOffset < -50) {
      setSwipeOffset(-80); // snap open
    } else {
      setSwipeOffset(0); // snap shut
    }
  };

  // Time format
  const dateObj = expense.date ? new Date(expense.date) : new Date(expense.id);
  const timeStr = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="transaction-wrapper">
      <div className="delete-bg" onClick={() => onDelete(expense.id)}>
        <span>🗑️ Delete</span>
      </div>
      <div 
        className="transaction-card glass-panel"
        style={{ transform: `translateX(${swipeOffset}px)` }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onClick={(e) => {
           if(swipeOffset === 0) onClick(expense)
           else setSwipeOffset(0)
        }}
      >
        <div className="t-icon">{CAT_ICONS[expense.category] || '💰'}</div>
        <div className="t-details">
          <h4>{expense.category}</h4>
          <span className="t-time">{timeStr} &bull; Completed</span>
        </div>
        <div className="t-amount">₹{Number(expense.amount).toLocaleString()}</div>
      </div>
    </div>
  );
}

const JourneyScreen = () => {
  const { expenses, deleteExpense } = useContext(AppContext);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('All'); // All, Today, Last 7 Days, This Month
  const [selectedTx, setSelectedTx] = useState(null);

  // Derive Insights
  const aiInsight = useMemo(() => {
    if (expenses.length === 0) return "No transactions yet. Add some to get insights!";
    const last7 = new Date();
    last7.setDate(last7.getDate() - 7);
    
    let highestCat = 'Others';
    let highestAmt = 0;
    const catTotals = {};

    expenses.forEach(ex => {
      const d = ex.date ? new Date(ex.date) : new Date(ex.id);
      if (d >= last7) {
        catTotals[ex.category] = (catTotals[ex.category] || 0) + Number(ex.amount);
      }
    });

    Object.keys(catTotals).forEach(cat => {
      if (catTotals[cat] > highestAmt) {
        highestAmt = catTotals[cat];
        highestCat = cat;
      }
    });

    if (highestAmt > 0) {
      return `You spent ₹${highestAmt.toLocaleString()} on ${highestCat} in the last 7 days 🤔`;
    }
    return "All spending is balanced recently ✅";
  }, [expenses]);

  // Grouping logic
  const groupedData = useMemo(() => {
    let filtered = expenses.filter(ex => {
      // Category 
      if (categoryFilter !== 'All' && ex.category !== categoryFilter) return false;
      
      // Search
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        // search by amount, cat, note
        const matchNote = ex.note && ex.note.toLowerCase().includes(query);
        const matchCat = ex.category.toLowerCase().includes(query);
        const matchAmt = ex.amount.toString().includes(query);
        if (!matchNote && !matchCat && !matchAmt) return false;
      }

      // Date
      const d = ex.date ? new Date(ex.date) : new Date(ex.id);
      const now = new Date();
      if (dateFilter === 'Today') {
        if (d.toLocaleDateString() !== now.toLocaleDateString()) return false;
      } else if (dateFilter === 'Last 7 Days') {
        const l7 = new Date(now);
        l7.setDate(l7.getDate() - 7);
        if (d < l7) return false;
      } else if (dateFilter === 'This Month') {
        if (d.getMonth() !== now.getMonth() || d.getFullYear() !== now.getFullYear()) return false;
      }
      return true;
    });

    // sort desc
    filtered.sort((a,b) => {
        const d1 = a.date ? new Date(a.date).getTime() : a.id;
        const d2 = b.date ? new Date(b.date).getTime() : b.id;
        return d2 - d1;
    });

    // Bin by date string
    const groups = {};
    const nowStr = new Date().toLocaleDateString();
    
    const yest = new Date();
    yest.setDate(yest.getDate() - 1);
    const yestStr = yest.toLocaleDateString();

    filtered.forEach(ex => {
      const d = ex.date ? new Date(ex.date) : new Date(ex.id);
      const dStr = d.toLocaleDateString();
      
      let label = d.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
      if (dStr === nowStr) label = "📅 Today";
      else if (dStr === yestStr) label = "📅 Yesterday";

      if (!groups[label]) groups[label] = [];
      groups[label].push(ex);
    });

    return groups;
  }, [expenses, categoryFilter, searchQuery, dateFilter]);

  return (
    <div className="screen journey-screen fade-in">
      <div className="transactions-bg"></div>

      <div className="transactions-content">
        <h2 className="screen-title" style={{marginBottom: '10px'}}>Transactions</h2>

        <div className="glass-panel ai-insight-box fade-in">
          <span className="insight-icon">🤖</span>
          <p className="insight-text">{aiInsight}</p>
        </div>

        <div className="search-filter-wrapper">
          <input 
            type="text" 
            className="neon-search-bar glass-input"
            placeholder="Search category, amount, notes..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
          <div className="pill-row">
            {['All', 'Today', 'Last 7 Days', 'This Month'].map(f => (
              <button 
                key={f}
                className={`pill-btn ${dateFilter === f ? 'active' : ''}`}
                onClick={() => setDateFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="pill-row">
            {['All', 'Food', 'Shopping', 'Bills', 'Transport', 'Others'].map(f => (
              <button 
                key={f}
                className={`pill-btn cat-btn ${categoryFilter === f ? 'active' : ''}`}
                onClick={() => setCategoryFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="transactions-list">
          {Object.keys(groupedData).length === 0 ? (
            <div className="empty-state">No transactions match your filters.</div>
          ) : (
            Object.keys(groupedData).map(dateLabel => (
              <div key={dateLabel} className="date-group fade-in">
                <h3 className="date-header">{dateLabel}</h3>
                {groupedData[dateLabel].map(ex => (
                  <TransactionCard key={ex.id} expense={ex} onDelete={deleteExpense} onClick={setSelectedTx} />
                ))}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Detail Modal */}
      {selectedTx && (
        <div className="tx-modal-overlay fade-in" onClick={() => setSelectedTx(null)}>
          <div className="receipt-card" onClick={e => e.stopPropagation()}>
             <button className="close-modal-btn" onClick={() => setSelectedTx(null)}>✕</button>
             
             <div className="receipt-top">
                <div className="success-checkmark">
                  <svg viewBox="0 0 52 52" className="checkmark-svg">
                    <circle cx="26" cy="26" r="25" fill="none" className="checkmark-circle"/>
                    <path fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8" className="checkmark-check"/>
                  </svg>
                </div>
                <h2 className="receipt-status">Payment Successful</h2>
                <h1 className="receipt-amount">₹{Number(selectedTx.amount).toLocaleString()}</h1>
             </div>

             <div className="receipt-divider"></div>

             <div className="receipt-details">
                <div className="receipt-row">
                   <span>Paid to</span>
                   <strong>{selectedTx.category}</strong>
                </div>
                <div className="receipt-row">
                   <span>Transaction ID</span>
                   <strong>T{selectedTx.id}</strong>
                </div>
                <div className="receipt-row">
                   <span>Time</span>
                   <strong>{new Date(selectedTx.date || selectedTx.id).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</strong>
                </div>
                <div className="receipt-row">
                   <span>Date</span>
                   <strong>{new Date(selectedTx.date || selectedTx.id).toLocaleDateString('en-US', { day: '2-digit', month: 'long', year: 'numeric' })}</strong>
                </div>
             </div>

             <button className="receipt-share-btn" onClick={() => setSelectedTx(null)}>Back to Journey</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default JourneyScreen;
