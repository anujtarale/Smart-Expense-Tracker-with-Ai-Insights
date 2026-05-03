import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Sparkles, AlertTriangle, CheckCircle, Info, Lightbulb } from 'lucide-react';

const Insights = () => {
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInsights();
  }, []);

  const fetchInsights = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/ai/insights');
      setInsights(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching insights:', error);
      setLoading(false);
    }
  };

  const getIconForType = (type) => {
    switch (type) {
      case 'warning': return <AlertTriangle size={24} color="var(--warning)" />;
      case 'alert': return <AlertTriangle size={24} color="var(--danger)" />;
      case 'success': return <CheckCircle size={24} color="var(--success)" />;
      case 'suggestion': return <Lightbulb size={24} color="var(--accent-primary)" />;
      default: return <Info size={24} color="var(--info)" />;
    }
  };

  const getBorderColorForType = (type) => {
    switch (type) {
      case 'warning': return 'var(--warning)';
      case 'alert': return 'var(--danger)';
      case 'success': return 'var(--success)';
      case 'suggestion': return 'var(--accent-primary)';
      default: return 'var(--info)';
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Sparkles color="var(--accent-primary)" /> AI Insights
          </h1>
          <p className="page-subtitle">Personalized financial recommendations powered by AI.</p>
        </div>
        <button className="glass-button" onClick={fetchInsights} disabled={loading}>
          {loading ? 'Analyzing...' : 'Refresh Insights'}
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '100px 0' }}>
          <motion.div 
            animate={{ rotate: 360 }} 
            transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
            style={{ width: '48px', height: '48px', borderRadius: '50%', border: '4px solid rgba(99,102,241,0.2)', borderTopColor: 'var(--accent-primary)', marginBottom: '24px' }}
          />
          <h3 style={{ color: 'var(--text-secondary)' }}>Our AI is analyzing your spending patterns...</h3>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
          {insights.map((insight, index) => (
            <motion.div 
              key={insight.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className="glass-card"
              style={{ 
                display: 'flex', alignItems: 'flex-start', gap: '20px', 
                borderLeft: `4px solid ${getBorderColorForType(insight.type)}` 
              }}
            >
              <div style={{ 
                padding: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '12px',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                {getIconForType(insight.type)}
              </div>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '8px', textTransform: 'capitalize' }}>
                  {insight.type === 'suggestion' ? 'Smart Suggestion' : insight.type + ' Insight'}
                </h3>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  {insight.message}
                </p>
                {insight.type === 'suggestion' && (
                  <button className="glass-button" style={{ marginTop: '16px', padding: '8px 16px', fontSize: '0.9rem' }}>
                    Apply Suggestion
                  </button>
                )}
              </div>
            </motion.div>
          ))}
          {insights.length === 0 && (
            <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
              No insights available at the moment.
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
};

export default Insights;
