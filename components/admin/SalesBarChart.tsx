'use client';

import {
  Bar,
  BarChart,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SalesDayPoint } from '@/lib/types';

interface SalesBarChartProps {
  data: SalesDayPoint[];
}

export function SalesBarChart({ data }: SalesBarChartProps) {
  const formatted = data.map((d) => ({
    ...d,
    label: d.valueJuta.toFixed(1).replace('.', ','),
  }));

  const maxVal = Math.max(...data.map((d) => d.valueJuta), 4);

  return (
    <div className="w-full h-48 border-b-2 border-[#D7C1C4] pb-1">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={formatted}
          margin={{ top: 24, right: 8, left: 8, bottom: 4 }}
        >
          <XAxis
            dataKey="day"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#211A1B', fontSize: 12, fontWeight: 600 }}
          />
          <YAxis hide domain={[0, Math.ceil(maxVal * 1.15)]} />
          <Tooltip
            cursor={{ fill: '#FEF0F1' }}
            contentStyle={{
              backgroundColor: '#FFFFFF',
              border: '2px solid #211A1B',
              borderRadius: '6px',
              boxShadow: '2px 2px 0px 0px #191C1B',
              fontSize: '12px',
              fontWeight: 600,
              color: '#211A1B',
            }}
            formatter={(value: unknown) => [
              `Rp ${Number(value).toFixed(1).replace('.', ',')} jt`,
              'Settlement',
            ]}
          />
          <Bar
            dataKey="valueJuta"
            radius={[4, 4, 0, 0]}
            maxBarSize={44}
            stroke="#211A1B"
            strokeWidth={2}
          >
            {formatted.map((entry) => {
              let fill = '#D48495';
              if (entry.day === 'Kam') fill = '#8E4959';
              if (entry.day === 'Sab') fill = '#78555C';
              return <Cell key={entry.day} fill={fill} />;
            })}
            <LabelList
              dataKey="label"
              position="top"
              style={{ fill: '#524345', fontSize: 12, fontWeight: 600 }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
