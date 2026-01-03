import React, { useState } from 'react';
import { HealthRecord, TimeOfDay } from '../types';
import { PlusCircle, Save } from 'lucide-react';

interface EntryFormProps {
  onAddRecord: (record: Omit<HealthRecord, 'id'>) => void;
}

const EntryForm: React.FC<EntryFormProps> = ({ onAddRecord }) => {
  const [systolic, setSystolic] = useState<string>('');
  const [diastolic, setDiastolic] = useState<string>('');
  const [pulse, setPulse] = useState<string>('');
  const [bloodSugar, setBloodSugar] = useState<string>('');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>(TimeOfDay.MORNING);
  const [notes, setNotes] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!systolic || !diastolic || !pulse || !bloodSugar) return;

    onAddRecord({
      timestamp: new Date().toISOString(),
      date: date,
      timeOfDay,
      systolic: parseInt(systolic),
      diastolic: parseInt(diastolic),
      pulse: parseInt(pulse),
      bloodSugar: parseInt(bloodSugar),
      notes
    });

    // Reset form partially
    setSystolic('');
    setDiastolic('');
    setPulse('');
    setBloodSugar('');
    setNotes('');
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
      <div className="flex items-center gap-2 mb-6 text-slate-800">
        <PlusCircle className="w-6 h-6 text-blue-600" />
        <h2 className="text-xl font-semibold">New Reading</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Date</label>
            <input 
              type="date" 
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-white px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Time of Day</label>
            <select
              value={timeOfDay}
              onChange={(e) => setTimeOfDay(e.target.value as TimeOfDay)}
              className="w-full bg-white px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            >
              {Object.values(TimeOfDay).map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="col-span-1">
             <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Systolic (mmHg)</label>
             <input
               type="number"
               required
               placeholder="120"
               value={systolic}
               onChange={(e) => setSystolic(e.target.value)}
               className="w-full bg-white text-lg font-bold text-slate-800 px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
             />
          </div>
          <div className="col-span-1">
             <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Diastolic (mmHg)</label>
             <input
               type="number"
               required
               placeholder="80"
               value={diastolic}
               onChange={(e) => setDiastolic(e.target.value)}
               className="w-full bg-white text-lg font-bold text-slate-800 px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
             />
          </div>
          <div className="col-span-1">
             <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Pulse (bpm)</label>
             <input
               type="number"
               required
               placeholder="72"
               value={pulse}
               onChange={(e) => setPulse(e.target.value)}
               className="w-full bg-white text-lg font-bold text-slate-800 px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-rose-500 focus:border-transparent outline-none"
             />
          </div>
          <div className="col-span-1">
             <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Sugar (mg/dL)</label>
             <input
               type="number"
               required
               placeholder="100"
               value={bloodSugar}
               onChange={(e) => setBloodSugar(e.target.value)}
               className="w-full bg-white text-lg font-bold text-slate-800 px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none"
             />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-600 mb-1">Notes (Optional)</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="E.g., Felt dizzy, after lunch..."
            className="w-full bg-white px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all h-20 resize-none"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg flex items-center justify-center gap-2 transition-colors shadow-md shadow-blue-200"
        >
          <Save className="w-5 h-5" />
          Save Record
        </button>
      </form>
    </div>
  );
};

export default EntryForm;