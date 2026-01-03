import React, { useState, useEffect } from 'react';
import HomeView from './components/HomeView';
import HistoryList from './components/HistoryList';
import GeminiInsights from './components/GeminiInsights';
import Onboarding from './components/Onboarding';
import { HealthRecord, UserProfile } from './types';
import { List, Sparkles, Home, User, PlusCircle, Moon, Sun, LogOut, Edit2, Check, X } from 'lucide-react';

const generateId = () => Math.random().toString(36).substring(2, 15);

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'home' | 'history' | 'insights' | 'profile'>('home');
  const [records, setRecords] = useState<HealthRecord[]>(() => {
    try {
      const saved = localStorage.getItem('vitals_log_data');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Failed to parse local storage data", e);
      return [];
    }
  });

  const [userProfile, setUserProfile] = useState<UserProfile | null>(() => {
    try {
        const saved = localStorage.getItem('vitals_log_profile');
        return saved ? JSON.parse(saved) : null;
    } catch (e) {
        console.error("Failed to parse local storage profile", e);
        return null;
    }
  });

  const [isDarkMode, setIsDarkMode] = useState(true);

  // Profile Editing States
  const [isEditingWeight, setIsEditingWeight] = useState(false);
  const [editWeightNum, setEditWeightNum] = useState('');
  const [editWeightUnit, setEditWeightUnit] = useState<'kg' | 'lbs'>('kg');

  // Initialize editing state from profile
  useEffect(() => {
    if (userProfile?.weight) {
        const parts = userProfile.weight.split(' ');
        if (parts.length === 2) {
            setEditWeightNum(parts[0]);
            setEditWeightUnit(parts[1] as 'kg' | 'lbs');
        } else {
             // Fallback if format doesn't match
             setEditWeightNum(userProfile.weight.replace(/[^0-9.]/g, ''));
             setEditWeightUnit(userProfile.weight.toLowerCase().includes('lbs') ? 'lbs' : 'kg');
        }
    }
  }, [userProfile, isEditingWeight]);

  // Save to local storage whenever records change
  useEffect(() => {
    localStorage.setItem('vitals_log_data', JSON.stringify(records));
  }, [records]);

  // Save profile change
  useEffect(() => {
    if (userProfile) {
        localStorage.setItem('vitals_log_profile', JSON.stringify(userProfile));
    } else {
        localStorage.removeItem('vitals_log_profile');
    }
  }, [userProfile]);

  const addRecord = (newRecord: Omit<HealthRecord, 'id'>) => {
    const recordWithId = { ...newRecord, id: generateId() };
    setRecords(prev => [recordWithId, ...prev]);
  };

  const updateRecord = (updatedRecord: HealthRecord) => {
    setRecords(prev => prev.map(r => r.id === updatedRecord.id ? updatedRecord : r));
  };

  const deleteRecord = (id: string) => {
    if (window.confirm('Are you sure you want to delete this record?')) {
      setRecords(prev => prev.filter(r => r.id !== id));
    }
  };

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const handleOnboardingComplete = (profile: UserProfile) => {
    setUserProfile(profile);
  };

  const handleLogout = () => {
    if (window.confirm('This will reset your profile identity. Your data will remain. Continue?')) {
        setUserProfile(null);
        setActiveTab('home');
    }
  };

  const saveWeight = () => {
    if (userProfile && editWeightNum) {
        setUserProfile({ ...userProfile, weight: `${editWeightNum} ${editWeightUnit}` });
        setIsEditingWeight(false);
    }
  };

  const calculateAge = (dobString?: string) => {
    if (!dobString) return null;
    const today = new Date();
    const birthDate = new Date(dobString);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning,';
    if (hour < 18) return 'Good Afternoon,';
    return 'Good Evening,';
  };

  // If no user profile, show Onboarding
  if (!userProfile) {
      return (
          <div className={isDarkMode ? 'dark' : ''}>
              <Onboarding onComplete={handleOnboardingComplete} />
          </div>
      )
  }

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <div className="min-h-screen transition-colors duration-300 bg-gray-50 dark:bg-[#121212] text-slate-900 dark:text-slate-100 font-sans selection:bg-blue-500/30">
        
        {/* Top Header */}
        <header className="fixed top-0 w-full z-20 bg-white/80 dark:bg-[#121212]/90 backdrop-blur-md border-b border-slate-200 dark:border-white/5 transition-colors duration-300">
          <div className="max-w-md mx-auto px-6 h-20 flex items-center justify-between">
            <div className="flex items-center gap-3">
               <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-200 to-indigo-500 p-0.5">
                  <div className="w-full h-full rounded-full bg-slate-200 overflow-hidden">
                     <img src={userProfile.avatar} alt="Avatar" className="w-full h-full object-cover" />
                  </div>
               </div>
               <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{getGreeting()}</p>
                  <h1 className="text-xl font-bold text-slate-800 dark:text-white leading-tight">{userProfile.name}</h1>
               </div>
            </div>
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-full bg-slate-100 dark:bg-[#1e1e1e] hover:bg-slate-200 dark:hover:bg-white/10 text-slate-600 dark:text-slate-400 transition-colors"
            >
               {isDarkMode ? <Moon className="w-5 h-5 fill-current" /> : <Sun className="w-5 h-5 fill-current text-amber-500" />}
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="max-w-md mx-auto px-4 pt-24 pb-28">
           {activeTab === 'home' && (
               <HomeView onAddRecord={addRecord} records={records} isDarkMode={isDarkMode} />
           )}
           {activeTab === 'history' && (
               <div className="space-y-4 animate-fade-in">
                  <h2 className="text-2xl font-bold text-slate-800 dark:text-white px-2">History</h2>
                  <HistoryList records={records} onDelete={deleteRecord} onUpdate={updateRecord} />
               </div>
           )}
           {activeTab === 'insights' && (
               <div className="space-y-4 animate-fade-in">
                   <h2 className="text-2xl font-bold text-slate-800 dark:text-white px-2">AI Insights</h2>
                   <GeminiInsights records={records} />
               </div>
           )}
           {activeTab === 'profile' && (
               <div className="flex flex-col items-center justify-center pt-10 text-slate-500 animate-fade-in">
                   <div className="w-32 h-32 rounded-full p-1 bg-gradient-to-tr from-blue-400 to-indigo-600 mb-6 shadow-xl">
                      <div className="w-full h-full rounded-full bg-slate-200 overflow-hidden">
                         <img src={userProfile.avatar} alt="Profile" className="w-full h-full object-cover" />
                      </div>
                   </div>
                   <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-1">{userProfile.name}</h2>
                   <p className="text-slate-400 dark:text-slate-500 mb-10">User Profile</p>

                   <div className="w-full max-w-xs space-y-3">
                       
                       {/* Personal Stats */}
                       <div className="grid grid-cols-2 gap-3">
                           <div className="bg-white dark:bg-[#1e1e1e] p-4 rounded-2xl border border-slate-200 dark:border-white/5 flex flex-col items-center justify-center gap-1">
                              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Age</span>
                              <span className="text-2xl font-bold text-slate-800 dark:text-white">
                                {calculateAge(userProfile.dob) ?? '-'}
                              </span>
                           </div>
                           
                           {/* Editable Weight Card */}
                           <div className="bg-white dark:bg-[#1e1e1e] p-4 rounded-2xl border border-slate-200 dark:border-white/5 flex flex-col items-center justify-center gap-1 relative group overflow-hidden">
                              {isEditingWeight ? (
                                <div className="flex flex-col items-center gap-2 w-full animate-fade-in z-10">
                                     <div className="flex items-center gap-2 w-full">
                                        <input 
                                            type="number" 
                                            value={editWeightNum} 
                                            onChange={e => setEditWeightNum(e.target.value)}
                                            className="w-full bg-slate-50 dark:bg-[#2c2c2e] rounded-lg px-2 py-1 text-center font-bold text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                                            autoFocus
                                        />
                                     </div>
                                     <div className="flex items-center gap-2">
                                         <div className="flex bg-slate-100 dark:bg-[#2c2c2e] rounded-lg p-0.5">
                                             <button onClick={() => setEditWeightUnit('kg')} className={`px-2 py-0.5 text-xs rounded-md ${editWeightUnit === 'kg' ? 'bg-white dark:bg-slate-600 shadow text-blue-600 dark:text-white' : 'text-slate-500'}`}>kg</button>
                                             <button onClick={() => setEditWeightUnit('lbs')} className={`px-2 py-0.5 text-xs rounded-md ${editWeightUnit === 'lbs' ? 'bg-white dark:bg-slate-600 shadow text-blue-600 dark:text-white' : 'text-slate-500'}`}>lbs</button>
                                         </div>
                                         <button onClick={saveWeight} className="p-1.5 bg-green-500 text-white rounded-full hover:bg-green-600">
                                            <Check className="w-3 h-3" />
                                         </button>
                                         <button onClick={() => setIsEditingWeight(false)} className="p-1.5 bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-300 rounded-full hover:bg-slate-300">
                                            <X className="w-3 h-3" />
                                         </button>
                                     </div>
                                </div>
                              ) : (
                                <>
                                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Weight</span>
                                    <span className="text-2xl font-bold text-slate-800 dark:text-white">
                                        {userProfile.weight || '-'}
                                    </span>
                                    <button 
                                        onClick={() => setIsEditingWeight(true)}
                                        className="absolute top-2 right-2 p-1.5 text-slate-300 hover:text-blue-500 dark:hover:text-blue-400 opacity-0 group-hover:opacity-100 transition-all bg-slate-50 dark:bg-[#2c2c2e] rounded-full"
                                    >
                                        <Edit2 className="w-3 h-3" />
                                    </button>
                                </>
                              )}
                           </div>
                       </div>

                       <div className="bg-white dark:bg-[#1e1e1e] p-4 rounded-2xl border border-slate-200 dark:border-white/5 flex justify-between items-center">
                          <span className="text-sm font-medium">Total Records</span>
                          <span className="text-lg font-bold text-blue-500">{records.length}</span>
                       </div>
                       
                       <button 
                           onClick={handleLogout}
                           className="w-full bg-slate-100 dark:bg-red-500/10 hover:bg-red-500/20 text-slate-600 dark:text-red-400 font-medium py-4 rounded-2xl transition-colors flex items-center justify-center gap-2 mt-8"
                       >
                           <LogOut className="w-5 h-5" />
                           Reset Profile
                       </button>
                   </div>
               </div>
           )}
        </main>

        {/* Bottom Navigation */}
        <nav className="fixed bottom-0 w-full z-20 bg-white/90 dark:bg-[#1e1e1e]/90 backdrop-blur-xl border-t border-slate-200 dark:border-white/5 pb-safe transition-colors duration-300">
           <div className="max-w-md mx-auto px-6 h-[80px] flex items-center justify-between">
              <button 
                  onClick={() => setActiveTab('home')}
                  className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'home' ? 'text-blue-500 dark:text-blue-400' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}
              >
                  <Home className="w-6 h-6" />
                  <span className="text-[10px] font-medium">Home</span>
              </button>
              
              <button 
                  onClick={() => setActiveTab('history')}
                  className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'history' ? 'text-blue-500 dark:text-blue-400' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}
              >
                  <List className="w-6 h-6" />
                  <span className="text-[10px] font-medium">History</span>
              </button>

              {/* Middle Action Button */}
              <div className="relative -top-6">
                  <button 
                      onClick={() => setActiveTab('home')}
                      className="w-14 h-14 rounded-full bg-white dark:bg-[#2c2c2e] border-4 border-slate-50 dark:border-[#121212] flex items-center justify-center shadow-lg shadow-blue-500/20 dark:shadow-black/50 text-blue-500 dark:text-blue-400 hover:scale-105 transition-transform"
                  >
                      <PlusCircle className="w-8 h-8" />
                  </button>
              </div>

              <button 
                  onClick={() => setActiveTab('insights')}
                  className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'insights' ? 'text-blue-500 dark:text-blue-400' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}
              >
                  <Sparkles className="w-6 h-6" />
                  <span className="text-[10px] font-medium">Insights</span>
              </button>

              <button 
                  onClick={() => setActiveTab('profile')}
                  className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'profile' ? 'text-blue-500 dark:text-blue-400' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}
              >
                  <User className="w-6 h-6" />
                  <span className="text-[10px] font-medium">Profile</span>
              </button>
           </div>
        </nav>
      </div>
    </div>
  );
};

export default App;