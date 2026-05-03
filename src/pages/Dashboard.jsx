import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import { TrendingUp, ArrowDownRight, ArrowUpRight, IndianRupee, Pencil, Check } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Title, Tooltip, Legend);

const toINR = (amount) => parseFloat(amount).toLocaleString('en-IN', { maximumFractionDigits: 0 });

const Dashboard = () => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [monthlyIncome, setMonthlyIncome] = useState(
    () => parseFloat(localStorage.getItem('monthlyIncome') || '50000')
  );
  const [editingIncome, setEditingIncome] = useState(false);
  const [incomeInput, setIncomeInput] = useState('');

  useEffect(() => { fetchExpenses(); }, []);

  const fetchExpenses = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/expenses');
      setExpenses(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleEditIncome = () => {
    setIncomeInput(monthlyIncome.toString());
    setEditingIncome(true);
  };

  const handleSaveIncome = () => {
    const val = parseFloat(incomeInput);
    if (!isNaN(val) && val > 0) {
      setMonthlyIncome(val);
      localStorage.setItem('monthlyIncome', val.toString());
    }
    setEditingIncome(false);
  };

  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const totalSavings = monthlyIncome - totalExpenses;

  // Category breakdown for Doughnut
  const categoryTotals = expenses.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
    return acc;
  }, {});

  const doughnutData = {
    labels: Object.keys(categoryTotals),
    datasets: [{
      data: Object.values(categoryTotals),
      backgroundColor: [
        'rgba(99,102,241,0.8)', 'rgba(139,92,246,0.8)', 'rgba(16,185,129,0.8)',
        'rgba(245,158,11,0.8)', 'rgba(239,68,68,0.8)', 'rgba(59,130,246,0.8)'
      ],
      borderColor: 'rgba(255,255,255,0.1)',
      borderWidth: 1,
    }]
  };

  // Daily totals for Line chart
  const sortedExpenses = [...expenses].sort((a, b) => new Date(a.date) - new Date(b.date));
  const dateTotals = sortedExpenses.reduce((acc, exp) => {
    acc[exp.date] = (acc[exp.date] || 0) + exp.amount;
    return acc;
  }, {});

  const lineData = {
    labels: Object.keys(dateTotals),
    datasets: [{
      label: 'Daily Spending (₹)',
      data: Object.values(dateTotals),
      borderColor: 'rgba(99,102,241,1)',
      backgroundColor: 'rgba(99,102,241,0.2)',
      tension: 0.4,
      fill: true
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom', labels: { color: '#f8fafc' } },
      tooltip: { callbacks: { label: (ctx) => `₹${toINR(ctx.raw)}` } }
    },
    scales: {
      x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
      y: {
        ticks: { color: '#94a3b8', callback: (val) => `₹${toINR(val)}` },
        grid: { color: 'rgba(255,255,255,0.05)' }
      }
    }
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'right', labels: { color: '#f8fafc' } },
      tooltip: { callbacks: { label: (ctx) => `₹${toINR(ctx.raw)}` } }
    }
  };

  if (loading) return <div style={{ color: 'white' }}>Loading Dashboard...</div>;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard Overview</h1>
          <p className="page-subtitle">Welcome back! Here's your financial summary.</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px', marginBottom: '32px' }}>

        {/* Monthly Income — Editable */}
        <motion.div className="glass-card" whileHover={{ scale: 1.02 }} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Monthly Income</span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <div style={{ padding: '8px', background: 'rgba(99,102,241,0.2)', borderRadius: '8px', color: 'var(--accent-primary)' }}>
                <IndianRupee size={20} />
              </div>
              <button
                onClick={editingIncome ? handleSaveIncome : handleEditIncome}
                style={{ padding: '8px', background: editingIncome ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.05)', border: 'none', borderRadius: '8px', color: editingIncome ? 'var(--success)' : 'var(--text-secondary)', cursor: 'pointer' }}
                title={editingIncome ? 'Save' : 'Edit income'}
              >
                {editingIncome ? <Check size={18} /> : <Pencil size={18} />}
              </button>
            </div>
          </div>

          {editingIncome ? (
            <input
              type="number"
              className="glass-input"
              value={incomeInput}
              onChange={(e) => setIncomeInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSaveIncome()}
              autoFocus
              style={{ fontSize: '1.2rem', fontWeight: 700 }}
            />
          ) : (
            <h2 style={{ fontSize: '2.5rem', fontWeight: 700 }}>₹{toINR(monthlyIncome)}</h2>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--success)', fontSize: '0.9rem' }}>
            <TrendingUp size={16} /> <span>Fixed monthly salary — click ✏️ to change</span>
          </div>
        </motion.div>

        {/* Total Expenses */}
        <motion.div className="glass-card" whileHover={{ scale: 1.02 }} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Total Expenses</span>
            <div style={{ padding: '8px', background: 'rgba(239,68,68,0.2)', borderRadius: '8px', color: 'var(--danger)' }}>
              <ArrowDownRight size={20} />
            </div>
          </div>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 700 }}>₹{toINR(totalExpenses)}</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--danger)', fontSize: '0.9rem' }}>
            <TrendingUp size={16} /> <span>{expenses.length} transactions this month</span>
          </div>
        </motion.div>

        {/* Total Savings */}
        <motion.div className="glass-card" whileHover={{ scale: 1.02 }} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Total Savings</span>
            <div style={{ padding: '8px', background: totalSavings >= 0 ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)', borderRadius: '8px', color: totalSavings >= 0 ? 'var(--success)' : 'var(--danger)' }}>
              <ArrowUpRight size={20} />
            </div>
          </div>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 700, color: totalSavings >= 0 ? 'var(--text-primary)' : 'var(--danger)' }}>
            {totalSavings < 0 ? '-' : ''}₹{toINR(Math.abs(totalSavings))}
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: totalSavings >= 0 ? 'var(--success)' : 'var(--danger)', fontSize: '0.9rem' }}>
            <TrendingUp size={16} />
            <span>{totalSavings >= 0 ? `Saved from ₹${toINR(monthlyIncome)} income` : 'Overspent this month!'}</span>
          </div>
        </motion.div>
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        <div className="glass-panel" style={{ padding: '24px', height: '400px' }}>
          <h3 style={{ marginBottom: '20px', fontWeight: 600 }}>Spending Analytics</h3>
          <div style={{ height: '300px' }}>
            <Line data={lineData} options={chartOptions} />
          </div>
        </div>
        <div className="glass-panel" style={{ padding: '24px', height: '400px' }}>
          <h3 style={{ marginBottom: '20px', fontWeight: 600 }}>Expenses by Category</h3>
          <div style={{ height: '300px' }}>
            <Doughnut data={doughnutData} options={doughnutOptions} />
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Dashboard;
