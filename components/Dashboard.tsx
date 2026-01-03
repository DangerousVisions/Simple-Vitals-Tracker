import React, { useMemo, useState } from 'react';
import { HealthRecord, TimeOfDay } from '../types';
import { AreaChart, Area, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface DashboardProps {
  records: HealthRecord[];
  isDarkMode?: boolean;
  days?: number;
}

const Dashboard: React.FC<DashboardProps> = ({ records, isDarkMode = true, days = 7 }) => {
  const [activeChart, setActiveChart] = useState<'bp' | 'sugar'>('bp');

  const data = useMemo(() => {
    // Helper to convert TimeOfDay to approximate hour for sorting
    const getTimeOffset = (t: TimeOfDay) => {
        switch(t) {
            case TimeOfDay.MORNING: return 8;
            case TimeOfDay.NOON: return 12;
            case TimeOfDay.AFTERNOON: return 15;
            case TimeOfDay.EVENING: return 19;
            case TimeOfDay.BEDTIME: return 22;
            default: return 12;
        }
    };

    // Calculate cutoff based on logical dates, not system timestamps
    const now = new Date();
    const cutoffDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - days);

    // 1. Process all records into chart-friendly format sorted by time first
    const allProcessed = records.map(r => {
        const [year, month, day] = r.date.split('-').map(Number);
        const chartDate = new Date(year, month - 1, day, getTimeOffset(r.timeOfDay));
        
        let name = '';
        if (days <= 7) {
            name = chartDate.toLocaleDateString('en-US', { weekday: 'short' }).charAt(0);
        } else {
            name = `${chartDate.getMonth() + 1}/${chartDate.getDate()}`;
        }

        return {
          name: name,
          fullDate: r.date,
          chartTimestamp: chartDate.getTime(),
          systolic: r.systolic,
          diastolic: r.diastolic,
          pulse: r.pulse,
          bloodSugar: r.bloodSugar,
          timeOfDay: r.timeOfDay
        };
      }).sort((a, b) => a.chartTimestamp - b.chartTimestamp);

    // 2. Calculate moving averages on the full dataset (before filtering by view window)
    const withAverages = allProcessed.map((item, index) => {
         const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
         // Find records in the window (current time - 7 days) to current time
         const window = allProcessed.filter(p => 
             p.chartTimestamp > (item.chartTimestamp - sevenDaysMs) && 
             p.chartTimestamp <= item.chartTimestamp &&
             p.bloodSugar > 0
         );
         
         let avg = null;
         if (window.length > 0) {
             const sum = window.reduce((acc, curr) => acc + curr.bloodSugar, 0);
             avg = Math.round(sum / window.length);
         }
         
         return { ...item, bloodSugarAverage: avg };
    });

    // 3. Filter for display based on selected time range
    return withAverages.filter(item => item.chartTimestamp >= cutoffDate.getTime());

  }, [records, days]);

  // Colors
  const sysColor = "#F28B82"; // Salmon
  const diaColor = "#8AB4F8"; // Blue
  const pulseColor = "#FDB022"; // Yellow/Amber
  const sugarColor = "#F59E0B"; // Amber Darker
  const sugarAvgColor = "#EA580C"; // Orange 600

  if (records.length < 2) {
     return (
        <div className="bg-white dark:bg-[#1e1e1e] p-12 rounded-2xl border border-slate-200 dark:border-white/5 text-center text-slate-500 transition-colors duration-300">
           Add at least 2 records to see trends.
        </div>
     );
  }

  // Handle case where filtered data is empty but records exist
  if (data.length === 0) {
      return (
        <div className="bg-white dark:bg-[#1e1e1e] p-12 rounded-2xl border border-slate-200 dark:border-white/5 text-center text-slate-500 transition-colors duration-300">
           No records found in the last {days} days.
        </div>
     );
  }

  return (
    <div className="bg-white dark:bg-[#1e1e1e] p-4 rounded-3xl border border-slate-200 dark:border-white/5 relative overflow-hidden transition-colors duration-300 shadow-sm">
      {/* Background glow effect */}
      <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-gradient-to-b from-transparent to-blue-50 dark:to-blue-900/5 pointer-events-none`} />
      
      {/* Header with Toggle and Legend */}
      <div className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-3 relative z-10">
         {/* Toggle */}
         <div className="flex bg-slate-100 dark:bg-[#2c2c2e] p-1 rounded-lg border border-slate-200 dark:border-white/5">
             <button
                onClick={() => setActiveChart('bp')}
                className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${activeChart === 'bp' ? 'bg-white dark:bg-[#8AB4F8] text-slate-900 dark:text-black shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
             >
                BP & Pulse
             </button>
             <button
                onClick={() => setActiveChart('sugar')}
                 className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${activeChart === 'sugar' ? 'bg-white dark:bg-[#8AB4F8] text-slate-900 dark:text-black shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
             >
                Blood Sugar
             </button>
         </div>

         {/* Legend */}
         <div className="flex flex-wrap justify-end gap-3 text-xs font-medium">
             {activeChart === 'bp' ? (
               <>
                 <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: sysColor }}></div>
                    <span className="text-slate-500 dark:text-slate-400">Systolic</span>
                 </div>
                 <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: diaColor }}></div>
                    <span className="text-slate-500 dark:text-slate-400">Diastolic</span>
                 </div>
                 <div className="flex items-center gap-1.5">
                    <div className="w-4 h-0 border-t-2 border-dotted" style={{ borderColor: pulseColor }}></div>
                    <span className="text-slate-500 dark:text-slate-400">Pulse</span>
                 </div>
               </>
             ) : (
               <>
                 <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: sugarColor }}></div>
                    <span className="text-slate-500 dark:text-slate-400">Blood Sugar</span>
                 </div>
                 <div className="flex items-center gap-1.5">
                    <div className="w-4 h-0 border-t-2 border-dashed" style={{ borderColor: sugarAvgColor }}></div>
                    <span className="text-slate-500 dark:text-slate-400">7d Avg</span>
                 </div>
               </>
             )}
         </div>
      </div>

      <div className="h-56 w-full relative z-10">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorSys" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={sysColor} stopOpacity={0.4}/>
                <stop offset="95%" stopColor={sysColor} stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorDia" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={diaColor} stopOpacity={0.4}/>
                <stop offset="95%" stopColor={diaColor} stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorSugar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={sugarColor} stopOpacity={0.4}/>
                <stop offset="95%" stopColor={sugarColor} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"} />
            <XAxis 
                dataKey="chartTimestamp" 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: isDarkMode ? '#6b7280' : '#9ca3af', fontSize: 10}} 
                dy={10}
                interval={days > 14 ? 'preserveStartEnd' : 0}
                domain={['dataMin', 'dataMax']}
                type="number"
                scale="time"
                tickFormatter={(value) => {
                    const d = new Date(value);
                    if (days <= 7) {
                        return d.toLocaleDateString('en-US', { weekday: 'short' }).charAt(0);
                    } else {
                        return `${d.getMonth() + 1}/${d.getDate()}`;
                    }
                }}
            />
            {activeChart === 'bp' ? (
                <>
                    <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{fill: isDarkMode ? '#6b7280' : '#9ca3af', fontSize: 12}} 
                        domain={[40, 200]}
                        ticks={[40, 60, 80, 100, 120, 140, 160, 180, 200]}
                        tickFormatter={(value) => value % 40 === 0 ? `${value}` : ''}
                    />
                    <Tooltip 
                        contentStyle={{ 
                            backgroundColor: isDarkMode ? '#1e1e1e' : '#ffffff', 
                            borderRadius: '12px', 
                            border: isDarkMode ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.1)',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.2)' 
                        }}
                        itemStyle={{ color: isDarkMode ? '#fff' : '#000' }}
                        labelStyle={{ color: '#9ca3af', marginBottom: '4px' }}
                        labelFormatter={(value) => {
                            const d = new Date(value);
                            return d.toLocaleDateString('en-US', { 
                                weekday: 'short', 
                                month: 'short', 
                                day: 'numeric'
                            });
                        }}
                        formatter={(value: number, name: string) => {
                            if (name === 'Systolic' || name === 'Diastolic') return [`${value} mmHg`, name];
                            if (name === 'Pulse') return [`${value} bpm`, name];
                            return [value, name];
                        }}
                    />
                    <Area 
                        type="monotone" 
                        dataKey="systolic" 
                        name="Systolic"
                        stroke={sysColor}
                        strokeWidth={4} 
                        fillOpacity={1} 
                        fill="url(#colorSys)" 
                    />
                    <Area 
                        type="monotone" 
                        dataKey="diastolic" 
                        name="Diastolic"
                        stroke={diaColor} 
                        strokeWidth={4} 
                        fillOpacity={1} 
                        fill="url(#colorDia)" 
                    />
                    <Line 
                        type="monotone" 
                        dataKey="pulse" 
                        name="Pulse"
                        stroke={pulseColor} 
                        strokeWidth={3}
                        strokeDasharray="5 5"
                        dot={{ r: 4, fill: pulseColor, strokeWidth: 0 }}
                        activeDot={{ r: 6, fill: pulseColor, strokeWidth: 2, stroke: isDarkMode ? '#1e1e1e' : '#fff' }}
                    />
                </>
            ) : (
                <>
                    <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{fill: isDarkMode ? '#6b7280' : '#9ca3af', fontSize: 12}} 
                        domain={['auto', 'auto']}
                        padding={{ top: 20, bottom: 20 }}
                    />
                    <Tooltip 
                        contentStyle={{ 
                            backgroundColor: isDarkMode ? '#1e1e1e' : '#ffffff', 
                            borderRadius: '12px', 
                            border: isDarkMode ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.1)',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.2)' 
                        }}
                        itemStyle={{ color: isDarkMode ? '#fff' : '#000' }}
                        labelStyle={{ color: '#9ca3af', marginBottom: '4px' }}
                        labelFormatter={(value) => {
                            const d = new Date(value);
                            return d.toLocaleDateString('en-US', { 
                                weekday: 'short', 
                                month: 'short', 
                                day: 'numeric'
                            });
                        }}
                        formatter={(value: number, name: string) => {
                            return [`${value} mg/dL`, name];
                        }}
                    />
                    <Area 
                        type="monotone" 
                        dataKey="bloodSugar" 
                        name="Blood Sugar"
                        stroke={sugarColor} 
                        strokeWidth={4} 
                        fillOpacity={1} 
                        fill="url(#colorSugar)" 
                    />
                    <Line 
                        type="monotone" 
                        dataKey="bloodSugarAverage" 
                        name="7d Avg"
                        stroke={sugarAvgColor} 
                        strokeWidth={2} 
                        strokeDasharray="5 5"
                        dot={false}
                        activeDot={{ r: 6, fill: sugarAvgColor, strokeWidth: 2, stroke: isDarkMode ? '#1e1e1e' : '#fff' }}
                    />
                </>
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Dashboard;