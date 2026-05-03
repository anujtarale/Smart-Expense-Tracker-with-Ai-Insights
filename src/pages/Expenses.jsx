import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Tag, Calendar, IndianRupee, Search, Download } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// Amount is stored and displayed directly in Rupees (₹)
const toINR = (amount) => parseFloat(amount).toLocaleString('en-IN', { maximumFractionDigits: 2 });

const Expenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  
  // Form state
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState('');

  const categories = ['Food', 'Utilities', 'Transportation', 'Entertainment', 'Health', 'Shopping', 'Other'];

  const totalAmount = expenses.reduce((sum, exp) => sum + parseFloat(exp.amount), 0);
  const monthlyIncome = parseFloat(localStorage.getItem('monthlyIncome') || '50000');
  const totalSavings = monthlyIncome - totalAmount;

  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/expenses');
      setExpenses(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching expenses:', error);
      setLoading(false);
    }
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    try {
      const newExpense = { title, amount: Number(amount), category, date };
      const response = await axios.post('http://localhost:5000/api/expenses', newExpense);
      setExpenses([...expenses, response.data]);
      setShowAddForm(false);
      setTitle(''); setAmount(''); setCategory(''); setDate('');
    } catch (error) {
      console.error('Error adding expense:', error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/expenses/${id}`);
      setExpenses(expenses.filter(exp => exp.id !== id));
    } catch (error) {
      console.error('Error deleting expense:', error);
    }
  };

  const downloadPDF = async () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const today = new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });

    // Header
    doc.setFillColor(99, 102, 241);
    doc.rect(0, 0, pageWidth, 32, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('SmartTracker — Expense Report', 14, 20);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(`Generated: ${today}`, pageWidth - 14, 20, { align: 'right' });

    // Summary
    doc.setTextColor(30, 30, 30);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text('Financial Summary', 14, 46);
    autoTable(doc, {
      startY: 50,
      head: [['Metric', 'Amount']],
      body: [
        ['Monthly Income', `₹${toINR(monthlyIncome)}`],
        ['Total Expenses', `₹${toINR(totalAmount)}`],
        ['Total Savings', `₹${toINR(Math.abs(totalSavings))}${totalSavings < 0 ? ' (Overspent)' : ''}`],
        ['Transactions', expenses.length.toString()],
      ],
      styles: { fontSize: 11 },
      headStyles: { fillColor: [99, 102, 241] },
      alternateRowStyles: { fillColor: [245, 245, 255] },
    });

    // Expenses Table
    const y1 = doc.lastAutoTable.finalY + 10;
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text('All Transactions', 14, y1);
    autoTable(doc, {
      startY: y1 + 4,
      head: [['#', 'Title', 'Category', 'Date', 'Amount (₹)']],
      body: expenses.map((exp, i) => [i + 1, exp.title, exp.category, exp.date, `₹${toINR(exp.amount)}`]),
      styles: { fontSize: 10 },
      headStyles: { fillColor: [99, 102, 241] },
      alternateRowStyles: { fillColor: [245, 245, 255] },
      foot: [['', '', '', 'Total', `₹${toINR(totalAmount)}`]],
      footStyles: { fillColor: [230, 230, 250], fontStyle: 'bold', textColor: [50, 50, 150] },
    });

    // AI Insights
    try {
      const res = await axios.get('http://localhost:5000/api/ai/insights');
      const y2 = doc.lastAutoTable.finalY + 10;
      doc.setFontSize(13);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(30, 30, 30);
      doc.text('AI Insights', 14, y2);
      autoTable(doc, {
        startY: y2 + 4,
        head: [['Type', 'Insight']],
        body: res.data.map(ins => [ins.type.toUpperCase(), ins.message]),
        styles: { fontSize: 9, cellPadding: 4 },
        headStyles: { fillColor: [139, 92, 246] },
        columnStyles: { 0: { cellWidth: 28 } },
        alternateRowStyles: { fillColor: [248, 245, 255] },
      });
    } catch (e) { console.warn('AI insights unavailable for PDF'); }

    // Page numbers
    const total = doc.internal.getNumberOfPages();
    for (let i = 1; i <= total; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.text(`SmartTracker — Page ${i} of ${total}`, pageWidth / 2, doc.internal.pageSize.getHeight() - 8, { align: 'center' });
    }

    doc.save(`SmartTracker_Report_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Expenses</h1>
          <p className="page-subtitle">Manage and track your recent transactions.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="glass-button" onClick={downloadPDF} style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
            <Download size={18} /> Download PDF
          </button>
          <button className="glass-button" onClick={() => setShowAddForm(!showAddForm)}>
            <Plus size={20} /> Add Expense
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showAddForm && (
          <motion.div 
            initial={{ opacity: 0, height: 0, marginBottom: 0 }} 
            animate={{ opacity: 1, height: 'auto', marginBottom: 24 }} 
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            className="glass-panel" 
            style={{ padding: '24px', overflow: 'hidden' }}
          >
            <h3 style={{ marginBottom: '20px', fontWeight: 600 }}>New Transaction</h3>
            <form onSubmit={handleAddExpense} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Title</label>
                <input required type="text" className="glass-input" placeholder="e.g. Starbucks Coffee" value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Amount (₹)</label>
                <input required type="number" step="0.01" className="glass-input" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Category</label>
                <select required className="glass-input" value={category} onChange={(e) => setCategory(e.target.value)} style={{ appearance: 'none' }}>
                  <option value="" disabled>Select category...</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat} style={{ background: '#1e1b4b', color: '#fff' }}>{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Date</label>
                <input required type="date" className="glass-input" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                <button type="submit" className="glass-button" style={{ width: '100%' }}>Save Transaction</button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontWeight: 600 }}>Recent Transactions</h3>
          <div style={{ position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
            <input type="text" placeholder="Search expenses..." className="glass-input" style={{ paddingLeft: '40px', width: '250px' }} />
          </div>
        </div>

        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>Loading expenses...</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.02)', textAlign: 'left', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                <th style={{ padding: '16px 24px', fontWeight: 500 }}>Transaction</th>
                <th style={{ padding: '16px 24px', fontWeight: 500 }}>Category</th>
                <th style={{ padding: '16px 24px', fontWeight: 500 }}>Date</th>
                <th style={{ padding: '16px 24px', fontWeight: 500 }}>Amount</th>
                <th style={{ padding: '16px 24px', fontWeight: 500 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {expenses.map((expense) => (
                  <motion.tr 
                    key={expense.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', transition: 'background 0.3s' }}
                    className="expense-row"
                  >
                    <td style={{ padding: '16px 24px' }}>
                      <div style={{ fontWeight: 500 }}>{expense.title}</div>
                    </td>
                    <td style={{ padding: '16px 24px' }}>
                      <span style={{ 
                        background: 'rgba(99,102,241,0.1)', color: '#a5b4fc', 
                        padding: '4px 12px', borderRadius: '20px', fontSize: '0.85rem',
                        display: 'inline-flex', alignItems: 'center', gap: '6px'
                      }}>
                        <Tag size={12} /> {expense.category}
                      </span>
                    </td>
                    <td style={{ padding: '16px 24px', color: 'var(--text-secondary)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Calendar size={14} /> {expense.date}
                      </div>
                    </td>
                    <td style={{ padding: '16px 24px', fontWeight: 600, color: '#fff' }}>
                      ₹{toINR(parseFloat(expense.amount))}
                    </td>
                    <td style={{ padding: '16px 24px' }}>
                      <button 
                        onClick={() => handleDelete(expense.id)}
                        style={{ 
                          background: 'none', border: 'none', color: 'var(--danger)', 
                          cursor: 'pointer', padding: '8px', borderRadius: '8px',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          transition: 'background 0.3s'
                        }}
                        className="delete-btn"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
              {expenses.length === 0 && (
                <tr>
                  <td colSpan="5" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    No expenses found. Add your first transaction above!
                  </td>
                </tr>
              )}
            </tbody>
            {expenses.length > 0 && (
              <tfoot>
                <tr style={{
                  background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.15))',
                  borderTop: '2px solid rgba(99,102,241,0.4)'
                }}>
                  <td style={{ padding: '18px 24px', fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)' }} colSpan="3">
                    Total Expenses ({expenses.length} transaction{expenses.length !== 1 ? 's' : ''})
                  </td>
                  <td style={{ padding: '18px 24px' }}>
                    <span style={{
                      fontSize: '1.3rem',
                      fontWeight: 800,
                      background: 'linear-gradient(135deg, #a5b4fc, #818cf8)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      letterSpacing: '0.5px'
                    }}>
                      ₹{toINR(totalAmount)}
                    </span>
                  </td>
                  <td></td>
                </tr>
              </tfoot>
            )}
          </table>
        )}
      </div>

      <style>{`
        .expense-row:hover {
          background: rgba(255,255,255,0.02);
        }
        .delete-btn:hover {
          background: rgba(239, 68, 68, 0.1);
        }
      `}</style>
    </motion.div>
  );
};

export default Expenses;
