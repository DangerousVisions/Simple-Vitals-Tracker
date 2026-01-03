import React, { useState, useRef } from 'react';
import { UserProfile } from '../types';
import { Camera, User, ArrowRight, Grid, X } from 'lucide-react';

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
}

const AVATAR_SEEDS = [
  'Felix', 'Aneka', 'Zack', 'Midnight', 
  'Tiger', 'Molly', 'Coco', 'Bubba', 
  'Mittens', 'Shadow', 'Luna', 'Bella'
];

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState<string>('');
  const [dob, setDob] = useState('');
  
  // Weight state split into value and unit
  const [weightNum, setWeightNum] = useState('');
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lbs'>('lbs');
  
  const [showAvatarSelection, setShowAvatarSelection] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAvatarSelect = (seed: string) => {
    setAvatar(`https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}`);
    setShowAvatarSelection(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      // Default avatar if none selected (using DiceBear)
      const finalAvatar = avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`;
      onComplete({ 
        name, 
        avatar: finalAvatar,
        dob,
        weight: `${weightNum} ${weightUnit}`
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#121212] flex items-center justify-center p-6 animate-fade-in transition-colors duration-300 relative">
      
      {/* Avatar Selection Modal */}
      {showAvatarSelection && (
         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
           <div className="bg-white dark:bg-[#1e1e1e] rounded-3xl w-full max-w-xs p-6 shadow-2xl border border-slate-200 dark:border-white/10">
             <div className="flex justify-between items-center mb-5">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white">Choose Avatar</h3>
                <button 
                    type="button"
                    onClick={() => setShowAvatarSelection(false)} 
                    className="p-2 hover:bg-slate-100 dark:hover:bg-white/10 rounded-full transition-colors"
                >
                    <X className="w-5 h-5 text-slate-500" />
                </button>
             </div>
             <div className="grid grid-cols-4 gap-3">
                {AVATAR_SEEDS.map(seed => (
                    <button 
                        type="button"
                        key={seed}
                        onClick={() => handleAvatarSelect(seed)}
                        className="aspect-square rounded-full bg-slate-100 dark:bg-[#2c2c2e] overflow-hidden hover:scale-110 hover:ring-2 hover:ring-blue-500 transition-all shadow-sm"
                    >
                        <img 
                            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}`} 
                            alt={seed} 
                            className="w-full h-full object-cover" 
                        />
                    </button>
                ))}
             </div>
           </div>
         </div>
       )}

      <div className="max-w-md w-full bg-white dark:bg-[#1e1e1e] rounded-3xl shadow-xl p-8 border border-slate-200 dark:border-white/5">
        <div className="text-center mb-10">
           <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2 tracking-tight">Welcome</h1>
           <p className="text-slate-500 dark:text-slate-400">Let's set up your profile to get started.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
            <div className="flex flex-col items-center gap-4">
                <div 
                    className="w-32 h-32 rounded-full bg-slate-100 dark:bg-[#2c2c2e] border-4 border-white dark:border-[#121212] shadow-lg flex items-center justify-center overflow-hidden relative group cursor-pointer transition-colors"
                    onClick={() => setShowAvatarSelection(true)}
                >
                    {avatar ? (
                        <img src={avatar} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                         name ? (
                             <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`} alt="Preview" className="w-full h-full object-cover opacity-80" />
                         ) : (
                             <User className="w-12 h-12 text-slate-300 dark:text-slate-600" />
                         )
                    )}
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Grid className="w-8 h-8 text-white" />
                    </div>
                </div>
                
                {/* File input supports camera on mobile via default OS behavior for image uploads */}
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    accept="image/*" 
                    className="hidden" 
                />
                
                <div className="flex items-center gap-4">
                    <button 
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors flex items-center gap-1.5"
                    >
                        <Camera className="w-3.5 h-3.5" />
                        Upload
                    </button>
                    <div className="w-px h-3 bg-slate-200 dark:bg-white/10"></div>
                    <button 
                        type="button"
                        onClick={() => setShowAvatarSelection(true)}
                        className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors flex items-center gap-1.5"
                    >
                        <Grid className="w-3.5 h-3.5" />
                        Choose
                    </button>
                </div>
            </div>

            <div className="space-y-4">
                <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">What should we call you?</label>
                    <input 
                        type="text" 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your first name"
                        required
                        className="w-full bg-slate-50 dark:bg-[#2c2c2e] border border-slate-200 dark:border-white/10 rounded-xl px-4 py-4 text-lg text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                    />
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Date of Birth</label>
                        <input 
                            type="date" 
                            value={dob}
                            onChange={(e) => setDob(e.target.value)}
                            required
                            className="w-full bg-slate-50 dark:bg-[#2c2c2e] border border-slate-200 dark:border-white/10 rounded-xl px-3 py-3 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Weight</label>
                        <div className="flex gap-2">
                            <input 
                                type="number" 
                                value={weightNum}
                                onChange={(e) => setWeightNum(e.target.value)}
                                placeholder="150"
                                required
                                className="flex-1 min-w-0 bg-slate-50 dark:bg-[#2c2c2e] border border-slate-200 dark:border-white/10 rounded-xl px-3 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                            />
                            <div className="flex flex-col justify-center gap-1 bg-slate-50 dark:bg-[#2c2c2e] p-1 rounded-xl border border-slate-200 dark:border-white/10 flex-shrink-0">
                                <button
                                    type="button"
                                    onClick={() => setWeightUnit('lbs')}
                                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-all ${weightUnit === 'lbs' ? 'bg-white dark:bg-slate-600 shadow-sm text-blue-600 dark:text-white' : 'text-slate-400 hover:text-slate-600'}`}
                                >
                                    lbs
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setWeightUnit('kg')}
                                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-all ${weightUnit === 'kg' ? 'bg-white dark:bg-slate-600 shadow-sm text-blue-600 dark:text-white' : 'text-slate-400 hover:text-slate-600'}`}
                                >
                                    kg
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <button 
                type="submit"
                disabled={!name.trim()}
                className="w-full bg-[#8AB4F8] hover:bg-[#669df6] disabled:opacity-50 disabled:cursor-not-allowed text-slate-900 text-lg font-bold py-4 rounded-2xl shadow-lg shadow-blue-500/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
            >
                Get Started
                <ArrowRight className="w-5 h-5" />
            </button>
        </form>
      </div>
    </div>
  );
};

export default Onboarding;