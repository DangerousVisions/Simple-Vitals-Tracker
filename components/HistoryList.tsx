import React, { useState } from 'react';
import { HealthRecord, TimeOfDay } from '../types';
import { Download, Trash2, FileText, FileDown, Edit2, X, Save } from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

interface HistoryListProps {
  records: HealthRecord[];
  onDelete: (id: string) => void;
  onUpdate: (record: HealthRecord) => void;
}

const HistoryList: React.FC<HistoryListProps> = ({ records, onDelete, onUpdate }) => {
  const [editingRecord, setEditingRecord] = useState<HealthRecord | null>(null);

  const downloadCSV = () => {
    if (records.length === 0) return;

    const headers = ['Date', 'TimeOfDay', 'Systolic', 'Diastolic', 'Pulse', 'BloodSugar', 'Notes'];
    const rows = records.map(r => [
      r.date,
      r.timeOfDay,
      r.systolic,
      r.diastolic,
      r.pulse,
      r.bloodSugar,
      `"${(r.notes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "vitals_log.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const generatePDF = () => {
    if (records.length === 0) return;

    const doc = new jsPDF();
    
    // Title
    doc.setFontSize(20);
    doc.setTextColor(40);
    doc.text("VitalsLog Health Report", 14, 22);

    // Metadata
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, 14, 30);

    // Summary Statistics
    const avgSys = Math.round(records.reduce((acc, r) => acc + r.systolic, 0) / records.length);
    const avgDia = Math.round(records.reduce((acc, r) => acc + r.diastolic, 0) / records.length);
    const avgPulse = Math.round(records.reduce((acc, r) => acc + r.pulse, 0) / records.length);
    const avgSugar = Math.round(records.reduce((acc, r) => acc + r.bloodSugar, 0) / records.length);
    const minDate = records.reduce((min, p) => p.date < min ? p.date : min, records[0].date);
    const maxDate = records.reduce((max, p) => p.date > max ? p.date : max, records[0].date);

    doc.setFontSize(12);
    doc.setTextColor(0);
    doc.text("Summary:", 14, 40);
    doc.setFontSize(10);
    doc.text(`Period: ${minDate} to ${maxDate}`, 14, 46);
    doc.text(`Total Records: ${records.length}`, 14, 52);
    doc.text(`Avg Blood Pressure: ${avgSys}/${avgDia} mmHg`, 14, 58);
    doc.text(`Avg Pulse: ${avgPulse} bpm`, 80, 58);
    doc.text(`Avg Blood Sugar: ${avgSugar} mg/dL`, 140, 58);

    // Table
    const tableRows = records
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .map(r => [
            r.date,
            r.timeOfDay,
            `${r.systolic}/${r.diastolic}`,
            r.pulse,
            r.bloodSugar,
            r.notes || ''
        ]);

    autoTable(doc, {
        head: [['Date', 'Time', 'BP (mmHg)', 'Pulse (bpm)', 'Sugar (mg/dL)', 'Notes']],
        body: tableRows,
        startY: 65,
        theme: 'grid',
        headStyles: { fillColor: [138, 180, 248] }, // Blue header
    });

    doc.save("vitals_report.pdf");
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingRecord) {
        // Update timestamp to match the selected date while preserving original time if possible
        const t = new Date(editingRecord.timestamp); 
        const [y, m, d] = editingRecord.date.split('-').map(Number);
        
        // Safety check if timestamp was invalid
        if (isNaN(t.getTime())) {
           const newT = new Date();
           newT.setFullYear(y, m-1, d);
           editingRecord.timestamp = newT.toISOString();
        } else {
           t.setFullYear(y, m-1, d);
           editingRecord.timestamp = t.toISOString();
        }

        onUpdate(editingRecord);
        setEditingRecord(null);
    }
  };

  // Sort by latest first
  const sortedRecords = [...records].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  const hasRecords = records.length > 0;

  return (
    <div className="bg-white dark:bg-[#1e1e1e] rounded-3xl shadow-sm border border-slate-200 dark:border-white/5 overflow-hidden transition-colors duration-300">
      <div className="p-6 border-b border-slate-100 dark:border-white/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-[#1e1e1e]">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-white">History ({records.length})</h2>
        <div className="flex gap-2">
            <button
            onClick={downloadCSV}
            disabled={!hasRecords}
            className={`text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm font-medium flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${!hasRecords ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
            <Download className="w-4 h-4" />
            CSV
            </button>
            <button
            onClick={generatePDF}
            disabled={!hasRecords}
            className={`text-slate-900 hover:bg-blue-300 bg-[#8AB4F8] border border-transparent text-sm font-bold flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors shadow-lg shadow-blue-500/20 ${!hasRecords ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
            <FileDown className="w-4 h-4" />
            PDF Report
            </button>
        </div>
      </div>
      
      {!hasRecords ? (
        <div className="p-12 text-center flex flex-col items-center">
            <div className="bg-slate-50 dark:bg-white/5 p-4 rounded-full mb-4 transition-colors">
            <FileText className="w-8 h-8 text-slate-400 dark:text-slate-500" />
            </div>
            <p className="text-slate-500 font-medium">No records yet. Add your first reading!</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
            <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-[#151517] text-slate-500 dark:text-slate-400 text-xs uppercase font-semibold">
                <tr>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">BP</th>
                <th className="px-6 py-4">Pulse</th>
                <th className="px-6 py-4">Sugar</th>
                <th className="px-6 py-4">Notes</th>
                <th className="px-6 py-4 text-right">Action</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {sortedRecords.map((record) => (
                <tr key={record.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-slate-900 dark:text-slate-200">{record.date}</div>
                    <div className="text-xs text-slate-500">{record.timeOfDay}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`font-semibold ${record.systolic > 140 || record.diastolic > 90 ? 'text-rose-500 dark:text-rose-400' : 'text-slate-700 dark:text-slate-300'}`}>
                        {record.systolic}/{record.diastolic}
                    </span>
                    <span className="text-xs text-slate-400 dark:text-slate-500 ml-1">mmHg</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                    <span className="font-medium text-slate-700 dark:text-slate-300">{record.pulse}</span>
                    <span className="text-xs text-slate-400 dark:text-slate-500 ml-1">bpm</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                    <span className="font-medium text-slate-700 dark:text-slate-300">{record.bloodSugar}</span>
                    <span className="text-xs text-slate-400 dark:text-slate-500 ml-1">mg/dL</span>
                    </td>
                    <td className="px-6 py-4 max-w-xs truncate text-slate-500 text-sm" title={record.notes}>
                    {record.notes || '-'}
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                    <div className="flex justify-end gap-2">
                        <button 
                            onClick={() => setEditingRecord({...record})}
                            className="text-slate-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors p-1"
                        >
                            <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                            onClick={() => onDelete(record.id)}
                            className="text-slate-400 hover:text-red-500 dark:hover:text-red-400 transition-colors p-1"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>
                    </td>
                </tr>
                ))}
            </tbody>
            </table>
        </div>
      )}

      {/* Edit Modal */}
      {editingRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white dark:bg-[#1e1e1e] rounded-3xl w-full max-w-md p-6 shadow-2xl border border-slate-200 dark:border-white/10 animate-fade-in">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-slate-800 dark:text-white">Edit Record</h3>
                <button onClick={() => setEditingRecord(null)} className="p-2 hover:bg-slate-100 dark:hover:bg-white/10 rounded-full transition-colors">
                    <X className="w-5 h-5 text-slate-500" />
                </button>
            </div>
            
            <form onSubmit={handleUpdate} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase mb-1 block">Date</label>
                    <input 
                        type="date" 
                        value={editingRecord.date}
                        onChange={e => setEditingRecord({...editingRecord, date: e.target.value})}
                        className="w-full bg-slate-50 dark:bg-[#2c2c2e] p-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 dark:text-white dark:border dark:border-white/5"
                    />
                    </div>
                    <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase mb-1 block">Time</label>
                    <select
                        value={editingRecord.timeOfDay}
                        onChange={e => setEditingRecord({...editingRecord, timeOfDay: e.target.value as TimeOfDay})}
                        className="w-full bg-slate-50 dark:bg-[#2c2c2e] p-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 dark:text-white dark:border dark:border-white/5"
                    >
                        {Object.values(TimeOfDay).map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-slate-50 dark:bg-[#2c2c2e] rounded-xl dark:border dark:border-white/5">
                        <label className="text-xs text-rose-400 font-bold uppercase block mb-1">Systolic</label>
                        <input 
                        type="number" 
                        value={editingRecord.systolic}
                        onChange={e => setEditingRecord({...editingRecord, systolic: parseInt(e.target.value) || 0})}
                        className="w-full bg-transparent text-xl font-bold text-slate-800 dark:text-white outline-none" 
                        />
                    </div>
                    <div className="p-3 bg-slate-50 dark:bg-[#2c2c2e] rounded-xl dark:border dark:border-white/5">
                        <label className="text-xs text-blue-400 font-bold uppercase block mb-1">Diastolic</label>
                        <input 
                        type="number" 
                        value={editingRecord.diastolic}
                        onChange={e => setEditingRecord({...editingRecord, diastolic: parseInt(e.target.value) || 0})}
                        className="w-full bg-transparent text-xl font-bold text-slate-800 dark:text-white outline-none" 
                        />
                    </div>
                    <div className="p-3 bg-slate-50 dark:bg-[#2c2c2e] rounded-xl dark:border dark:border-white/5">
                        <label className="text-xs text-emerald-400 font-bold uppercase block mb-1">Pulse</label>
                        <input 
                        type="number" 
                        value={editingRecord.pulse}
                        onChange={e => setEditingRecord({...editingRecord, pulse: parseInt(e.target.value) || 0})}
                        className="w-full bg-transparent text-xl font-bold text-slate-800 dark:text-white outline-none" 
                        />
                    </div>
                    <div className="p-3 bg-slate-50 dark:bg-[#2c2c2e] rounded-xl dark:border dark:border-white/5">
                        <label className="text-xs text-amber-400 font-bold uppercase block mb-1">Sugar</label>
                        <input 
                        type="number" 
                        value={editingRecord.bloodSugar}
                        onChange={e => setEditingRecord({...editingRecord, bloodSugar: parseInt(e.target.value) || 0})}
                        className="w-full bg-transparent text-xl font-bold text-slate-800 dark:text-white outline-none" 
                        />
                    </div>
                </div>

                <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase mb-1 block">Notes</label>
                    <textarea 
                        value={editingRecord.notes}
                        onChange={e => setEditingRecord({...editingRecord, notes: e.target.value})}
                        rows={3}
                        className="w-full bg-slate-50 dark:bg-[#2c2c2e] p-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 dark:text-white dark:border dark:border-white/5 resize-none"
                    />
                    </div>

                    <button type="submit" className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-500/30 transition-all flex justify-center items-center gap-2">
                        <Save className="w-5 h-5" />
                        Save Changes
                    </button>
            </form>
            </div>
        </div>
      )}
    </div>
  );
};

export default HistoryList;