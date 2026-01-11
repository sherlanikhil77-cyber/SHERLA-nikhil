
import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { BudgetBreakdown } from '../types';

const COLORS = ['#8b5cf6', '#10b981', '#ef4444', '#f59e0b'];

const BudgetChart: React.FC<{ data: BudgetBreakdown }> = ({ data }) => {
  const chartData = [
    { name: 'Transport', value: data.transport },
    { name: 'Accommodation', value: data.accommodation },
    { name: 'Food', value: data.food },
    { name: 'Activities', value: data.activities },
  ];

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip 
            contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
            itemStyle={{ color: '#fff' }}
          />
          <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default BudgetChart;
