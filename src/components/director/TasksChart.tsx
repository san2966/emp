import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useData } from '../../hooks/useData';

export const TasksChart: React.FC = () => {
  const { tasks } = useData();

  // Process tasks data for chart
  const chartData = React.useMemo(() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const tasksByDay = days.map(day => ({ day, count: 0 }));

    tasks.forEach(task => {
      const date = new Date(task.assignedAt);
      const dayIndex = (date.getDay() + 6) % 7; // Convert to Monday = 0
      if (dayIndex >= 0 && dayIndex < 7) {
        tasksByDay[dayIndex].count++;
      }
    });

    return tasksByDay;
  }, [tasks]);

  return (
    <div className="h-48">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="day" 
            tick={{ fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis 
            tick={{ fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip 
            contentStyle={{
              backgroundColor: '#f9fafb',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              fontSize: '12px'
            }}
          />
          <Bar 
            dataKey="count" 
            fill="#10b981" 
            radius={[4, 4, 0, 0]}
            maxBarSize={40}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};