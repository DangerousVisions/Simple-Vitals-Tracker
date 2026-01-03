import React, { useState, useEffect } from 'react';
import { HealthRecord, TimeOfDay } from '../types';
import { Activity, Heart, Droplet, Save, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import Dashboard from './Dashboard';

interface HomeViewProps {
  onAddRecord: (record: Omit<HealthRecord, 'id'>) => void;
  records: HealthRecord[];
  isDarkMode?: boolean;
}

const HomeView: React.FC<HomeViewProps> = ({ onAddRecord, records, isDarkMode = true }) => {
  const [systolic, setSystolic] = useState<string>('');
  const [diastolic, setDiastolic] = useState<string>('');
  const [pulse, setPulse] = useState<string>('');
  const [bloodSugar, setBloodSugar] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [date, setDate] = useState<Date>(new Date());
  const [timePeriod, setTimePeriod] = useState<'AM' | 'PM' | null>(null);
  const [chartRange, setChartRange] = useState<number>(7);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Handle toast timers
  useEffect(() => {
    if (showSuccess) {
        const timer = setTimeout(() => {
            setShowSuccess(false);
        }, 2000);
        return () => clearTimeout(timer);
    }
  }, [showSuccess]);

  useEffect(() => {
    if (showError) {
        const timer = setTimeout(() => {
            setShowError(false);
        }, 3000);
        return () => clearTimeout(timer);
    }
  }, [showError]);

  // Generate date strip data (Sun-Sat based on selected date)
  const generateDates = () => {
    const dates = [];
    const currentDay = date.getDay(); // 0 is Sunday
    const startOfWeek = new Date(date);
    startOfWeek.setDate(date.getDate() - currentDay); // Move to Sunday

    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      dates.push(d);
    }
    return dates;
  };
  
  const dates = generateDates();

  const handleSubmit = () => {
    if (!timePeriod) {
        setErrorMessage("Please select AM or PM");
        setShowError(true);
        return;
    }

    if (!systolic || !diastolic || !pulse || !bloodSugar) {
        setErrorMessage("Please fill in all vitals");
        setShowError(true);
        return;
    }

    // Determine TimeOfDay based on AM/PM selection
    const timeOfDay = timePeriod === 'AM' ? TimeOfDay.MORNING : TimeOfDay.EVENING;

    onAddRecord({
      timestamp: new Date().toISOString(),
      date: date.toISOString().split('T')[0],
      timeOfDay,
      systolic: parseInt(systolic),
      diastolic: parseInt(diastolic),
      pulse: parseInt(pulse),
      bloodSugar: parseInt(bloodSugar),
      notes: notes
    });

    // Reset
    setSystolic('');
    setDiastolic('');
    setPulse('');
    setBloodSugar('');
    setNotes('');
    setTimePeriod(null);
    setShowSuccess(true);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-4 relative">
      {/* Date Strip - 7 Day Grid */}
      <div className="grid grid-cols-7 gap-1">
        {dates.map((d, i) => {
            const isSelected = d.toDateString() === date.toDateString();
            return (
                <button
                    key={i}
                    onClick={() => setDate(d)}
                    className={`flex flex-col items-center justify-center w-full h-16 rounded-xl border transition-all shadow-sm ${
                        isSelected 
                        ? 'bg-blue-200 dark:bg-[#8AB4F8] border-blue-300 dark:border-blue-400 text-blue-900 dark:text-black shadow-blue-500/20' 
                        : 'bg-white dark:bg-[#1e1e1e] border-slate-200 dark:border-white/5 text-slate-500 dark:text-slate-500 hover:border-blue-300 dark:hover:border-blue-500/30'
                    }`}
                >
                    <span className={`text-[10px] font-medium uppercase tracking-tight ${isSelected ? 'opacity-100 font-bold' : 'opacity-80'}`}>
                        {d.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 3)}
                    </span>
                    <span className={`text-base font-bold leading-none mt-1 ${isSelected ? 'text-blue-900 dark:text-black' : 'text-slate-800 dark:text-white'}`}>
                        {d.getDate()}
                    </span>
                </button>
            )
        })}
      </div>

      <div>
        <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-slate-800 dark:text-white">Enter Today's Vitals</h2>
            
            {/* AM/PM Toggle */}
            <div className="flex bg-slate-100 dark:bg-[#2c2c2e] rounded-lg p-1 gap-1 border border-slate-200 dark:border-white/5">
                <button
                    onClick={() => setTimePeriod('AM')}
                    className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${
                        timePeriod === 'AM'
                        ? 'bg-white dark:bg-[#8AB4F8] text-blue-600 dark:text-[#121212] shadow-sm'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                    }`}
                >
                    AM
                </button>
                <button
                    onClick={() => setTimePeriod('PM')}
                    className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${
                        timePeriod === 'PM'
                        ? 'bg-white dark:bg-[#8AB4F8] text-blue-600 dark:text-[#121212] shadow-sm'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                    }`}
                >
                    PM
                </button>
            </div>
        </div>

        {/* Input Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* BP Card */}
            <div className="bg-white dark:bg-[#1e1e1e] p-5 rounded-3xl border border-slate-200 dark:border-white/5 shadow-sm col-span-1 md:col-span-2 transition-colors duration-300">
                <div className="flex items-center gap-2 mb-4">
                    <Heart className="w-5 h-5 text-rose-400 fill-rose-400/20" />
                    <span className="text-sm font-bold text-rose-400 uppercase tracking-wider">Blood Pressure</span>
                </div>
                <div className="flex gap-4">
                    <div className="flex-1 bg-slate-50 dark:bg-[#2c2c2e] p-4 rounded-2xl border border-slate-200 dark:border-white/5 focus-within:border-rose-400/50 transition-colors">
                        <label className="block text-xs text-slate-500 mb-1">Systolic</label>
                        <div className="flex items-end gap-2">
                            <input 
                                type="number" 
                                value={systolic}
                                onChange={e => setSystolic(e.target.value)}
                                placeholder="120"
                                className="w-full bg-transparent text-3xl font-bold text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 outline-none p-0"
                            />
                            <span className="text-xs text-slate-500 mb-1.5">mmHg</span>
                        </div>
                    </div>
                    <div className="flex-1 bg-slate-50 dark:bg-[#2c2c2e] p-4 rounded-2xl border border-slate-200 dark:border-white/5 focus-within:border-rose-400/50 transition-colors">
                        <label className="block text-xs text-slate-500 mb-1">Diastolic</label>
                        <div className="flex items-end gap-2">
                            <input 
                                type="number" 
                                value={diastolic}
                                onChange={e => setDiastolic(e.target.value)}
                                placeholder="80"
                                className="w-full bg-transparent text-3xl font-bold text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 outline-none p-0"
                            />
                            <span className="text-xs text-slate-500 mb-1.5">mmHg</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Pulse Card */}
            <div className="bg-white dark:bg-[#1e1e1e] p-5 rounded-3xl border border-slate-200 dark:border-white/5 shadow-sm transition-colors duration-300">
                <div className="flex items-center gap-2 mb-4">
                    <Activity className="w-5 h-5 text-emerald-400" />
                    <span className="text-sm font-bold text-emerald-400 uppercase tracking-wider">Pulse</span>
                </div>
                <div className="bg-slate-50 dark:bg-[#2c2c2e] p-4 rounded-2xl border border-slate-200 dark:border-white/5 focus-within:border-emerald-400/50 transition-colors">
                    <div className="flex items-end gap-2">
                        <input 
                            type="number" 
                            value={pulse}
                            onChange={e => setPulse(e.target.value)}
                            placeholder="72"
                            className="w-full bg-transparent text-3xl font-bold text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 outline-none p-0"
                        />
                        <span className="text-xs text-slate-500 mb-1.5">BPM</span>
                    </div>
                </div>
            </div>

            {/* Sugar Card */}
            <div className="bg-white dark:bg-[#1e1e1e] p-5 rounded-3xl border border-slate-200 dark:border-white/5 shadow-sm transition-colors duration-300">
                <div className="flex items-center gap-2 mb-4">
                    <Droplet className="w-5 h-5 text-amber-400 fill-amber-400/20" />
                    <span className="text-sm font-bold text-amber-400 uppercase tracking-wider">Sugar</span>
                </div>
                <div className="bg-slate-50 dark:bg-[#2c2c2e] p-4 rounded-2xl border border-slate-200 dark:border-white/5 focus-within:border-amber-400/50 transition-colors">
                    <div className="flex items-end gap-2">
                        <input 
                            type="number" 
                            value={bloodSugar}
                            onChange={e => setBloodSugar(e.target.value)}
                            placeholder="95"
                            className="w-full bg-transparent text-3xl font-bold text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 outline-none p-0"
                        />
                        <span className="text-xs text-slate-500 mb-1.5">mg/dL</span>
                    </div>
                </div>
            </div>
            
            {/* Notes Card */}
            <div className="bg-white dark:bg-[#1e1e1e] p-5 rounded-3xl border border-slate-200 dark:border-white/5 shadow-sm col-span-1 md:col-span-2 transition-colors duration-300">
                <div className="flex items-center gap-2 mb-4">
                    <FileText className="w-5 h-5 text-slate-400" />
                    <span className="text-sm font-bold text-slate-400 uppercase tracking-wider">Notes</span>
                </div>
                <div className="bg-slate-50 dark:bg-[#2c2c2e] p-4 rounded-2xl border border-slate-200 dark:border-white/5 focus-within:border-blue-400/50 transition-colors">
                    <textarea 
                        value={notes}
                        onChange={e => setNotes(e.target.value)}
                        placeholder="e.g. Felt slightly dizzy after lunch..."
                        rows={2}
                        className="w-full bg-transparent text-lg text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 outline-none p-0 resize-none"
                    />
                </div>
            </div>
        </div>

        {/* Action Button Container with Relative Error and Success Bubbles */}
        <div className="relative w-full mt-6">
            {/* Error Pop-up emanating from button */}
            <div 
                className={`absolute bottom-full left-0 right-0 mb-3 flex justify-center transition-all duration-300 ease-out transform z-50 ${
                    showError 
                    ? 'opacity-100 translate-y-0 scale-100' 
                    : 'opacity-0 translate-y-2 scale-95 pointer-events-none'
                }`}
            >
                <div className="bg-red-100 dark:bg-yellow-400 text-red-900 dark:text-black px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2 border border-red-200 dark:border-yellow-500 font-bold relative mx-4">
                    <AlertCircle className="w-5 h-5 text-red-600 dark:text-black flex-shrink-0" />
                    <span className="text-sm">{errorMessage}</span>
                    {/* Arrow pointing down */}
                    <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rotate-45 bg-red-100 dark:bg-yellow-400 border-r border-b border-red-200 dark:border-yellow-500"></div>
                </div>
            </div>

            {/* Success Pop-up emanating from button */}
            <div 
                className={`absolute bottom-full left-0 right-0 mb-3 flex justify-center transition-all duration-500 ease-out transform z-50 ${
                    showSuccess 
                    ? 'opacity-100 translate-y-0 scale-100' 
                    : 'opacity-0 translate-y-2 scale-95 pointer-events-none'
                }`}
            >
                <div className="bg-slate-800 dark:bg-white text-white dark:text-slate-900 px-6 py-3 rounded-2xl shadow-xl flex items-center gap-3 border border-slate-700 dark:border-slate-200 relative mx-4">
                    <CheckCircle className="w-5 h-5 text-green-400 dark:text-green-600" />
                    <span className="font-semibold text-sm">Vitals Logged Successfully</span>
                    {/* Arrow pointing down */}
                    <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rotate-45 bg-slate-800 dark:bg-white border-r border-b border-slate-700 dark:border-slate-200"></div>
                </div>
            </div>

            <button 
                onClick={handleSubmit}
                className="w-full bg-[#8AB4F8] hover:bg-[#669df6] text-slate-900 text-lg font-bold py-4 rounded-2xl shadow-lg shadow-blue-500/20 dark:shadow-[#8AB4F8]/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
            >
                <Save className="w-5 h-5" />
                Log Vitals
            </button>
        </div>
      </div>

      {/* Chart Section */}
      <div className="pt-2">
         <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-slate-800 dark:text-white">Trends</h2>
            
            {/* Range Selector */}
            <div className="flex bg-slate-100 dark:bg-[#2c2c2e] p-1 rounded-lg border border-slate-200 dark:border-white/5">
                {[
                    { label: '1W', val: 7 },
                    { label: '2W', val: 14 },
                    { label: '1M', val: 30 },
                    { label: '2M', val: 60 }
                ].map((opt) => (
                    <button
                        key={opt.val}
                        onClick={() => setChartRange(opt.val)}
                        className={`px-2.5 py-1 text-[10px] font-bold rounded-md transition-all ${
                            chartRange === opt.val
                            ? 'bg-white dark:bg-[#8AB4F8] text-blue-600 dark:text-[#121212] shadow-sm'
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                        }`}
                    >
                        {opt.label}
                    </button>
                ))}
            </div>
         </div>
         <Dashboard records={records} isDarkMode={isDarkMode} days={chartRange} />
      </div>
    </div>
  );
};

export default HomeView;