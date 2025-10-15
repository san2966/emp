import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useData } from '../../hooks/useData';

export const ProductSalesChart: React.FC = () => {
  const { products } = useData();

  // Process products data for chart
  const chartData = React.useMemo(() => {
    const currentYear = new Date().getFullYear();
    const years = [currentYear - 2, currentYear - 1, currentYear];
    
    return years.map(year => {
      const yearData: any = { year: year.toString() };
      
      products.forEach(product => {
        const salesForYear = product.sales
          .filter(sale => new Date(sale.date).getFullYear() === year)
          .reduce((total, sale) => total + sale.quantity, 0);
        
        yearData[product.name] = salesForYear;
      });
      
      return yearData;
    });
  }, [products]);

  const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6'];

  return (
    <div className="h-48">
      {products.length === 0 ? (
        <div className="flex items-center justify-center h-full text-gray-500 text-sm">
          No products added yet
        </div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="year" 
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
            {products.map((product, index) => (
              <Line
                key={product.id}
                type="monotone"
                dataKey={product.name}
                stroke={colors[index % colors.length]}
                strokeWidth={2}
                dot={{ r: 4 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};