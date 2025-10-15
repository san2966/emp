import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface SpeedData {
  time: string;
  speed: number;
}

export const InternetSpeedSection: React.FC = () => {
  const [speedData, setSpeedData] = useState<SpeedData[]>([]);

  useEffect(() => {
    // Generate mock internet speed data for demonstration
    const generateSpeedData = () => {
      const data: SpeedData[] = [];
      const now = new Date();
      
      for (let i = 23; i >= 0; i--) {
        const time = new Date(now.getTime() - i * 60 * 60 * 1000);
        const baseSpeed = 100;
        const variation = Math.random() * 40 - 20; // ±20 Mbps variation
        const speed = Math.max(10, baseSpeed + variation);
        
        data.push({
          time: time.getHours().toString().padStart(2, '0') + ':00',
          speed: Math.round(speed * 10) / 10
        });
      }
      
      return data;
    };

    setSpeedData(generateSpeedData());

    // Update speed data every 5 minutes (for demo purposes, we'll update every 30 seconds)
    const interval = setInterval(() => {
      setSpeedData(prev => {
        const newData = [...prev];
        const now = new Date();
        const currentHour = now.getHours().toString().padStart(2, '0') + ':00';
        const baseSpeed = 100;
        const variation = Math.random() * 40 - 20;
        const speed = Math.max(10, baseSpeed + variation);
        
        // Update current hour or add new entry
        const existingIndex = newData.findIndex(item => item.time === currentHour);
        if (existingIndex >= 0) {
          newData[existingIndex].speed = Math.round(speed * 10) / 10;
        } else {
          newData.push({
            time: currentHour,
            speed: Math.round(speed * 10) / 10
          });
          // Keep only last 24 hours
          if (newData.length > 24) {
            newData.shift();
          }
        }
        
        return newData;
      });
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const currentSpeed = speedData.length > 0 ? speedData[speedData.length - 1].speed : 0;

  return (
    <div className="h-64 flex flex-col">
      <div className="mb-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Current Speed</span>
          <span className="text-lg font-bold text-green-600">{currentSpeed} Mbps</span>
        </div>
      </div>
      
      <div className="flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={speedData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="time" 
              tick={{ fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis 
              tick={{ fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              domain={[0, 150]}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: '#f9fafb',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                fontSize: '12px'
              }}
              formatter={(value) => [`${value} Mbps`, 'Speed']}
            />
            <Line 
              type="monotone" 
              dataKey="speed" 
              stroke="#10b981" 
              strokeWidth={2}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};