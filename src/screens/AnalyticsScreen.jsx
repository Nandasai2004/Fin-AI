import React, { useContext, useState } from 'react';
import { AppContext } from '../AppContext';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Cell, PieChart, Pie } from 'recharts';
import './AnalyticsScreen.css';

const COLORS = {
  Food: '#00ffed',      // Neon Blue/Cyan
  Shopping: '#f500ff',  // Pink/Magenta
  Bills: '#a200ff',     // Purple
  Transport: '#fff500', // Yellow
  Others: '#ff3b30'     // Red
};

const PIE_COLORS = ['#00ffed', '#f500ff', '#a200ff', '#007aff', '#ff0055', '#fff500', '#00ff73', '#ff9900'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="custom-tooltip glass-panel">
        <p className="tooltip-label">{label}</p>
        {payload.map((entry, index) => (
          <div key={`item-${index}`} style={{ color: entry.color, display: 'flex', justifyContent: 'space-between', gap: '15px' }}>
            <span>{entry.name}:</span>
            <span style={{ fontWeight: 'bold' }}>₹{entry.value}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const CustomBarTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="custom-tooltip glass-panel">
        <div style={{ color: payload[0].payload.fillColor || '#fff' }}>
          <span>{payload[0].payload.category}: </span>
          <span style={{ fontWeight: 'bold' }}>₹{payload[0].value}</span>
        </div>
      </div>
    );
  }
  return null;
};

const CustomPieTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="custom-tooltip glass-panel">
        <p className="tooltip-label" style={{color: data.fill}}>{data.name}</p>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '15px', color: '#fff' }}>
          <span>Total:</span>
          <span style={{ fontWeight: 'bold' }}>₹{data.value}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '15px', color: '#fff' }}>
          <span>Portion:</span>
          <span style={{ fontWeight: 'bold' }}>{data.percentage}%</span>
        </div>
      </div>
    );
  }
  return null;
};

const AnalyticsScreen = () => {
  const { expenses } = useContext(AppContext);
  const [timeRange, setTimeRange] = useState('Week'); // 'Week', 'Month', 'Year'
  const [yearFilter, setYearFilter] = useState('3 Months'); // '3 Months', '6 Months', 'Custom'
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  const now = new Date();
  
  // =================== LOGIC FOR WEEK / MONTH VIEW ===================
  let lineData = [];
  if (timeRange === 'Week') {
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      lineData.push({
        label: `Day ${7 - i}`, 
        matchKey: d.toLocaleDateString(),
        Food: 0, Shopping: 0, Bills: 0, Transport: 0, Others: 0
      });
    }
  } else if (timeRange === 'Month') {
    for (let i = 1; i <= 5; i++) {
       lineData.push({
         label: `W${i}`,
         matchKey: `W${i}`,
         Food: 0, Shopping: 0, Bills: 0, Transport: 0, Others: 0
       });
    }
  }

  if (timeRange !== 'Year') {
    expenses.forEach(ex => {
      const d = ex.date ? new Date(ex.date) : new Date(ex.id);
      let targetKey = "";

      if (timeRange === 'Week') {
          targetKey = d.toLocaleDateString();
      } else if (timeRange === 'Month' && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()) {
          const weekNum = Math.floor((d.getDate() - 1) / 7) + 1;
          targetKey = `W${Math.min(weekNum, 5)}`;
      }

      const dayObj = lineData.find(ld => ld.matchKey === targetKey);
      
      if (dayObj) {
        const cat = ["Food", "Shopping", "Bills", "Transport"].includes(ex.category) ? ex.category : "Others";
        dayObj[cat] += Number(ex.amount);
      }
    });
  }

  const barDataObj = { Food: 0, Shopping: 0, Bills: 0, Transport: 0, Others: 0 };
  if (timeRange !== 'Year') {
    lineData.forEach(d => {
      barDataObj.Food += d.Food;
      barDataObj.Shopping += d.Shopping;
      barDataObj.Bills += d.Bills;
      barDataObj.Transport += d.Transport;
      barDataObj.Others += d.Others;
    });
  }

  const barData = Object.keys(barDataObj)
    .map(cat => ({ category: cat, amount: barDataObj[cat], fillColor: COLORS[cat] }))
    .sort((a,b) => b.amount - a.amount);


  // =================== LOGIC FOR YEAR PIE VIEW ===================
  let pieData = [];
  let yearTotal = 0;

  if (timeRange === 'Year') {
    const monthTotals = {};
    const today = new Date();
    let startDate = null;
    let endDate = new Date(today);

    if (yearFilter === '3 Months') {
      startDate = new Date(today);
      startDate.setMonth(today.getMonth() - 2); 
      startDate.setDate(1); 
    } else if (yearFilter === '6 Months') {
      startDate = new Date(today);
      startDate.setMonth(today.getMonth() - 5);
      startDate.setDate(1);
    } else if (yearFilter === 'Custom') {
      if (customStart) startDate = new Date(customStart);
      if (customEnd) endDate = new Date(customEnd);
      if (endDate) endDate.setHours(23, 59, 59, 999);
    }

    expenses.forEach(ex => {
      const exDate = ex.date ? new Date(ex.date) : new Date(ex.id);
      let isValid = true;
      if (startDate && exDate < startDate) isValid = false;
      if (endDate && exDate > endDate) isValid = false;

      if (isValid) {
        // Build "Jan 2026" type string to avoid grouping Dec 25 with Dec 26 just in case
        const monthName = exDate.toLocaleString('default', { month: 'short' }); 
        monthTotals[monthName] = (monthTotals[monthName] || 0) + Number(ex.amount);
        yearTotal += Number(ex.amount);
      }
    });

    pieData = Object.keys(monthTotals).map((m, idx) => ({
      name: m,
      value: monthTotals[m],
      percentage: yearTotal > 0 ? Math.round((monthTotals[m] / yearTotal) * 100) : 0,
      fill: PIE_COLORS[idx % PIE_COLORS.length]
    })).sort((a,b) => b.value - a.value); // sort so biggest slice is first
  }


  return (
    <div className="analytics-screen fade-in">
      <div className="analytics-bg"></div>

      <div className="analytics-content">
        <h2 className="screen-title">Analytics</h2>

        <div className="time-toggle-container glass-panel">
          {['Week', 'Month', 'Year'].map(range => (
            <button 
              key={range}
              className={`time-toggle-btn ${timeRange === range ? 'active' : ''}`}
              onClick={() => setTimeRange(range)}
            >
              {range === 'Week' ? 'Last 7 Days' : `This ${range}`}
            </button>
          ))}
        </div>

        {timeRange !== 'Year' ? (
          <>
            <div className="chart-glass-container fade-in">
              <h3 className="chart-title">Total Spending ({timeRange === 'Week' ? 'Last 7 Days' : `This ${timeRange}`})</h3>
              <div className="chart-wrapper">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={lineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="label" stroke="rgba(255,255,255,0.4)" fontSize={12} tickMargin={10} axisLine={false} tickLine={false} />
                    <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.2)', strokeWidth: 1 }} />
                    <Line type="monotone" dataKey="Food" stroke={COLORS.Food} strokeWidth={3} dot={{r: 3, fill: COLORS.Food, strokeWidth: 2}} activeDot={{ r: 6 }} className="neon-line" />
                    <Line type="monotone" dataKey="Shopping" stroke={COLORS.Shopping} strokeWidth={3} dot={{r: 3, fill: COLORS.Shopping, strokeWidth: 2}} activeDot={{ r: 6 }} className="neon-line" />
                    <Line type="monotone" dataKey="Bills" stroke={COLORS.Bills} strokeWidth={3} dot={{r: 3, fill: COLORS.Bills, strokeWidth: 2}} activeDot={{ r: 6 }} className="neon-line" />
                    <Line type="monotone" dataKey="Transport" stroke={COLORS.Transport} strokeWidth={3} dot={{r: 3, fill: COLORS.Transport, strokeWidth: 2}} activeDot={{ r: 6 }} className="neon-line" />
                    <Line type="monotone" dataKey="Others" stroke={COLORS.Others} strokeWidth={3} dot={{r: 3, fill: COLORS.Others, strokeWidth: 2}} activeDot={{ r: 6 }} className="neon-line" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="chart-glass-container fade-in">
              <h3 className="chart-title">Top Categories ({timeRange === 'Week' ? 'Last 7 Days' : `This ${timeRange}`})</h3>
              <div className="chart-wrapper">
                 <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="category" stroke="rgba(255,255,255,0.4)" fontSize={10} tickMargin={10} axisLine={false} tickLine={false} interval={0} />
                    <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomBarTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} cursorStyle={{ pointerEvents: 'none' }} />
                    <Bar dataKey="amount" radius={[6, 6, 0, 0]} label={{ position: 'top', fill: '#fff', fontSize: 12, fontWeight: 'bold' }}>
                      {barData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fillColor} className="neon-bar" />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </>
        ) : (
          <div className="chart-glass-container fade-in">
            <div className="year-filters">
              {['3 Months', '6 Months', 'Custom'].map(f => (
                <button 
                  key={f}
                  className={`year-filter-btn ${yearFilter === f ? 'active' : ''}`}
                  onClick={() => setYearFilter(f)}
                >
                  {f}
                </button>
              ))}
            </div>

            {yearFilter === 'Custom' && (
              <div className="custom-date-row fade-in">
                <div className="date-input-wrapper">
                  <label className="date-label">Start Date</label>
                  <input type="date" className="glass-date-input" value={customStart} onChange={e => setCustomStart(e.target.value)} max={customEnd || undefined} />
                </div>
                <div className="date-input-wrapper">
                  <label className="date-label">End Date</label>
                  <input type="date" className="glass-date-input" value={customEnd} onChange={e => setCustomEnd(e.target.value)} min={customStart || undefined} />
                </div>
              </div>
            )}

            <h3 className="chart-title" style={{marginTop: '24px', textAlign: 'center'}}>Monthly Usage Distribution</h3>
            
            {pieData.length > 0 ? (
              <div className="chart-wrapper pie-wrapper" style={{ height: '280px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie 
                      data={pieData} 
                      dataKey="value" 
                      nameKey="name" 
                      cx="50%" 
                      cy="50%" 
                      innerRadius={60} 
                      outerRadius={90} 
                      stroke="none"
                      paddingAngle={4}
                      labelLine={false}
                      label={({ cx, cy, midAngle, innerRadius, outerRadius, value, index }) => {
                        const data = pieData[index];
                        const RADIAN = Math.PI / 180;
                        const radius = outerRadius + 20; // Float slightly out
                        const x = cx + radius * Math.cos(-midAngle * RADIAN);
                        const y = cy + radius * Math.sin(-midAngle * RADIAN);
                        return (
                          <text x={x} y={y} fill={data.fill} textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize={11} fontWeight="bold" style={{textShadow: `0 0 5px ${data.fill}`}}>
                            {data.name} {data.percentage}%
                          </text>
                        );
                      }}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} className="neon-pie-slice" />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomPieTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div style={{height: '200px', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'rgba(255,255,255,0.4)'}}>
                No data available in this range
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalyticsScreen;
