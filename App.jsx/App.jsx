import React, { useState, useEffect } from 'react';
import { Dumbbell, Trophy, Flame, Zap, CheckCircle2, Circle, Medal, Award, Star, Activity, Calendar, Plus, Trash2, X, RotateCcw } from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, getDoc } from 'firebase/firestore';

// আপনার Firebase কনফিগারেশন এখানে বসান
const firebaseConfig = {
  apiKey: "AIzaSyDkqk--CQ1V7J2ipurnXWDfrhL0w9QsxyQ",
  authDomain: "push-pull-legs-2c0bf.firebaseapp.com",
  projectId: "push-pull-legs-2c0bf",
  storageBucket: "push-pull-legs-2c0bf.firebasestorage.app",
  messagingSenderId: "894753097105",
  appId: "1:894753097105:web:d49fcfc62cfdff3985c630"
};

// Firebase ইনিশিয়ালাইজেশন
let app, db;
try {
  app = initializeApp(firebaseConfig);
  db = getFirestore(app);
} catch (error) {
  console.error("Firebase ইনিশিয়ালাইজেশনে সমস্যা হয়েছে। আপনার কনফিগারেশন চেক করুন।", error);
}

// আজকের বারের নাম বের করার ফাংশন
const getCurrentDayName = () => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[new Date().getDay()];
};

export default function App() {
  // গেম স্টেট
  const [level, setLevel] = useState(1);
  const [xp, setXp] = useState(0);
  const [unlockedBadges, setUnlockedBadges] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);

  // UI স্টেট
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [newBadgeNotification, setNewBadgeNotification] = useState(null);
  const [activeTab, setActiveTab] = useState(getCurrentDayName());
  
  // কাস্টম ডেটা অ্যাড করার মডেল স্টেট
  const [showDayModal, setShowDayModal] = useState(false);
  const [newDayName, setNewDayName] = useState('');
  const [showExerciseModal, setShowExerciseModal] = useState(false);
  const [newExercise, setNewExercise] = useState({ name: '', sets: '', reps: '', xp: 15 });
  
  const XP_PER_LEVEL = 100;
  const USER_ID = 'user_shoaib_123'; // উদাহরণ ইউজার আইডি

  // ৭ দিনের সাপ্তাহিক রুটিন স্টেট
  const [routineDays, setRoutineDays] = useState({
    'Monday': 'সোমবার (বিশ্রাম / রোজা)',
    'Tuesday': 'মঙ্গলবার (Push)',
    'Wednesday': 'বুধবার (Pull)',
    'Thursday': 'বৃহস্পতিবার (Legs)',
    'Friday': 'শুক্রবার (Push)',
    'Saturday': 'শনিবার (Pull)',
    'Sunday': 'রবিবার (Legs)'
  });

  // ৭ দিনের ব্যায়ামের ডাটাবেস
  const [exercises, setExercises] = useState({
    'Monday': [], // রেস্ট ডে
    'Tuesday': [
      { id: 'tue_1', name: 'ফ্ল্যাট বেঞ্চ প্রেস (Barbell)', sets: '৩', reps: '৮-১০', completed: false, xp: 15 },
      { id: 'tue_2', name: 'ওভারহেড শোল্ডার প্রেস', sets: '৩', reps: '৮-১০', completed: false, xp: 15 },
      { id: 'tue_3', name: 'ইনক্লাইন ডাম্বেল প্রেস', sets: '৩', reps: '১০-১২', completed: false, xp: 10 },
      { id: 'tue_4', name: 'ল্যাটারাল রেইজ', sets: '৪', reps: '১২-১৫', completed: false, xp: 10 },
      { id: 'tue_5', name: 'ট্রাইসেপস পুশডাউন', sets: '৩', reps: '১২-১৫', completed: false, xp: 10 },
    ],
    'Wednesday': [
      { id: 'wed_1', name: 'ডেডলিফ্ট', sets: '৩', reps: '৫-৮', completed: false, xp: 20 },
      { id: 'wed_2', name: 'পুল-আপস / ল্যাট পুলডাউন', sets: '৩', reps: '৮-১২', completed: false, xp: 15 },
      { id: 'wed_3', name: 'বারবেল রো', sets: '৩', reps: '৮-১০', completed: false, xp: 15 },
      { id: 'wed_4', name: 'ফেস পুল', sets: '৩', reps: '১২-১৫', completed: false, xp: 10 },
      { id: 'wed_5', name: 'বাইসেপ কার্ল', sets: '৩', reps: '১০-১২', completed: false, xp: 10 },
    ],
    'Thursday': [
      { id: 'thu_1', name: 'স্কোয়াট (Barbell)', sets: '৩', reps: '৬-৮', completed: false, xp: 20 },
      { id: 'thu_2', name: 'লেগ প্রেস', sets: '৩', reps: '১০-১২', completed: false, xp: 15 },
      { id: 'thu_3', name: 'রোমানিয়ান ডেডলিফ্ট (RDL)', sets: '৩', reps: '৮-১০', completed: false, xp: 15 },
      { id: 'thu_4', name: 'লেগ এক্সটেনশন', sets: '৩', reps: '১২-১৫', completed: false, xp: 10 },
      { id: 'thu_5', name: 'কাফ রেইজ', sets: '৪', reps: '১৫-২০', completed: false, xp: 10 },
    ],
    'Friday': [
      { id: 'fri_1', name: 'ইনক্লাইন বেঞ্চ প্রেস (Dumbbell)', sets: '৩', reps: '৮-১২', completed: false, xp: 15 },
      { id: 'fri_2', name: 'ডাম্বেল শোল্ডার প্রেস', sets: '৩', reps: '১০-১২', completed: false, xp: 15 },
      { id: 'fri_3', name: 'ফ্ল্যাট ডাম্বেল ফ্লাই', sets: '৩', reps: '১২-১৫', completed: false, xp: 10 },
      { id: 'fri_4', name: 'ল্যাটারাল রেইজ (Cable)', sets: '৩', reps: '১৫-২০', completed: false, xp: 10 },
      { id: 'fri_5', name: 'স্কাল ক্রাশার', sets: '৩', reps: '১০-১২', completed: false, xp: 10 },
    ],
    'Saturday': [
      { id: 'sat_1', name: 'বারবেল রো (Underhand)', sets: '৩', reps: '৮-১২', completed: false, xp: 15 },
      { id: 'sat_2', name: 'পুল-আপস / অ্যাসিস্টেড', sets: '৩', reps: 'Max', completed: false, xp: 15 },
      { id: 'sat_3', name: 'সিটেড ক্যাবল রো', sets: '৩', reps: '১২-১৫', completed: false, xp: 15 },
      { id: 'sat_4', name: 'রিয়ার ডেল্ট ফ্লাই', sets: '৩', reps: '১৫-২০', completed: false, xp: 10 },
      { id: 'sat_5', name: 'হ্যামার কার্ল', sets: '৩', reps: '১০-১২', completed: false, xp: 10 },
    ],
    'Sunday': [
      { id: 'sun_1', name: 'ফ্রন্ট স্কোয়াট / গবলেট স্কোয়াট', sets: '৩', reps: '৮-১০', completed: false, xp: 15 },
      { id: 'sun_2', name: 'লাঞ্জেস (Lunges)', sets: '৩', reps: '১০-১২ (প্রতি পা)', completed: false, xp: 15 },
      { id: 'sun_3', name: 'লেগ কার্ল', sets: '৩', reps: '১২-১৫', completed: false, xp: 10 },
      { id: 'sun_4', name: 'কাফ রেইজ (সিটেড)', sets: '৪', reps: '১৫-২০', completed: false, xp: 10 },
    ]
  });

  // ডাটাবেস থেকে ইউজারের ডেটা লোড করা
  useEffect(() => {
    const loadUserData = async () => {
      if (!db) {
        setIsLoading(false);
        setIsInitialized(true);
        return;
      }
      setIsLoading(true);
      try {
        const docRef = doc(db, 'users', USER_ID);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          setLevel(data.level || 1);
          setXp(data.xp || 0);
          setUnlockedBadges(data.unlockedBadges || []);
          
          // যদি ইউজারের আগের রুটিন থাকে, তবে লোড করুন। না হলে ডিফল্ট সাপ্তাহিক রুটিন থাকবে।
          if (data.routineDays && Object.keys(data.routineDays).includes('Monday')) {
             setRoutineDays(data.routineDays);
          }
          if (data.exercises && Object.keys(data.exercises).includes('Monday')) {
             setExercises(data.exercises);
          }
        }
      } catch (error) {
        console.error("ডাটা লোড করতে সমস্যা হয়েছে।", error);
      }
      setIsLoading(false);
      setIsInitialized(true);
    };

    loadUserData();
  }, []);

  // ডাটাবেসে ইউজারের ডেটা অটো-সেভ করা
  useEffect(() => {
    const saveUserData = async () => {
      if (!db || !isInitialized) return;
      try {
        await setDoc(doc(db, 'users', USER_ID), {
          level,
          xp,
          unlockedBadges,
          routineDays,
          exercises
        }, { merge: true });
      } catch (error) {
        console.error("ডাটা সেভ করতে সমস্যা হয়েছে।", error);
      }
    };
    
    saveUserData();
  }, [level, xp, unlockedBadges, routineDays, exercises, isInitialized]);

  // লেভেল আপ লজিক
  useEffect(() => {
    if (xp >= XP_PER_LEVEL) {
      const newLevel = level + Math.floor(xp / XP_PER_LEVEL);
      const newXp = xp % XP_PER_LEVEL;
      
      setLevel(newLevel);
      setXp(newXp);
      setShowLevelUp(true);
      setTimeout(() => setShowLevelUp(false), 3000);
      
      checkAndAwardBadge('level_up_master', 'লেভেল আপ!', 'আপনার ফিটনেস লেভেল বৃদ্ধি পেয়েছে', 'Star', 'from-yellow-400 to-orange-500');
    }
  }, [xp, level]);

  // ব্যাজ আনলক করার ফাংশন
  const checkAndAwardBadge = (id, name, desc, iconName, colorClass) => {
    if (!unlockedBadges.find(b => b.id === id)) {
      const newBadge = { id, name, desc, iconName, colorClass };
      setUnlockedBadges(prev => [...prev, newBadge]);
      setNewBadgeNotification(newBadge);
      setTimeout(() => setNewBadgeNotification(null), 5000);
    }
  };

  // ব্যায়াম কমপ্লিট টগল ফাংশন
  const toggleExercise = (day, id) => {
    setExercises(prev => {
      const newExercises = { ...prev };
      const exerciseIndex = newExercises[day].findIndex(e => e.id === id);
      const exercise = newExercises[day][exerciseIndex];
      
      if (!exercise.completed) {
        setXp(currentXp => currentXp + exercise.xp);
        checkAndAwardBadge('first_blood', 'ওয়ার্কআউট শুরু!', 'জীবনের প্রথম ব্যায়াম সম্পন্ন করেছেন', 'Flame', 'from-orange-500 to-red-500');
      } else {
        setXp(currentXp => Math.max(0, currentXp - exercise.xp));
      }
      
      exercise.completed = !exercise.completed;
      return newExercises;
    });
  };

  // দিন রিসেট করার ফাংশন (যাতে পরের সপ্তাহে আবার করা যায়)
  const resetDayExercises = (dayKey) => {
    const confirmReset = window.confirm("আপনি কি আজকের সমস্ত চেক-মার্ক ক্লিয়ার করতে চান? (আপনার অর্জিত XP কাটা যাবে না)");
    if (!confirmReset) return;

    setExercises(prev => {
      const newExercises = { ...prev };
      if (newExercises[dayKey]) {
        newExercises[dayKey] = newExercises[dayKey].map(ex => ({ ...ex, completed: false }));
      }
      return newExercises;
    });
  };

  // কাস্টম ডে (Day) যোগ করার ফাংশন
  const handleAddDay = () => {
    if (!newDayName.trim()) return;
    const newDayKey = 'Day_' + Date.now();
    setRoutineDays(prev => ({ ...prev, [newDayKey]: newDayName }));
    setExercises(prev => ({ ...prev, [newDayKey]: [] }));
    setActiveTab(newDayKey);
    setShowDayModal(false);
    setNewDayName('');
  };

  // ডে (Day) ডিলিট করার ফাংশন
  const handleDeleteDay = (dayKey) => {
    if (Object.keys(routineDays).length <= 1) {
      alert("কমপক্ষে একটি দিন রুটিনে থাকতে হবে!");
      return;
    }
    const confirmDelete = window.confirm("আপনি কি নিশ্চিত যে এই দিনটি ডিলিট করতে চান?");
    if (!confirmDelete) return;

    setRoutineDays(prev => {
      const updated = { ...prev };
      delete updated[dayKey];
      if (activeTab === dayKey) setActiveTab(Object.keys(updated)[0]);
      return updated;
    });
    
    setExercises(prev => {
      const updated = { ...prev };
      delete updated[dayKey];
      return updated;
    });
  };

  // কাস্টম ব্যায়াম যোগ করার ফাংশন
  const handleAddExercise = () => {
    if (!newExercise.name.trim()) return;
    const exercise = {
      id: 'ex_' + Date.now(),
      name: newExercise.name,
      sets: newExercise.sets || '৩',
      reps: newExercise.reps || '১০',
      completed: false,
      xp: parseInt(newExercise.xp) || 15
    };
    setExercises(prev => ({
      ...prev,
      [activeTab]: [...(prev[activeTab] || []), exercise]
    }));
    setShowExerciseModal(false);
    setNewExercise({ name: '', sets: '', reps: '', xp: 15 });
  };

  // ব্যায়াম ডিলিট করার ফাংশন
  const handleDeleteExercise = (dayKey, exerciseId, e) => {
    e.stopPropagation();
    setExercises(prev => ({
      ...prev,
      [dayKey]: prev[dayKey].filter(ex => ex.id !== exerciseId)
    }));
  };

  // আইকন রেন্ডার হেল্পার
  const renderIcon = (iconName, className) => {
    const icons = {
      Flame: <Flame className={className} size={28} />,
      Zap: <Zap className={className} size={28} />,
      Medal: <Medal className={className} size={28} />,
      Star: <Star className={className} size={28} />,
      Award: <Award className={className} size={28} />,
      Activity: <Activity className={className} size={28} />
    };
    return icons[iconName] || <Award className={className} size={28} />;
  };

  if (isLoading) {
    return <div className="min-h-screen bg-slate-950 text-white flex justify-center items-center">লোড হচ্ছে...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-4 sm:p-6 flex justify-center pb-20 overflow-x-hidden relative">
      <div className="w-full max-w-md bg-slate-900/80 backdrop-blur-md rounded-3xl shadow-2xl overflow-hidden border border-slate-800/50 relative">
        
        {/* লেভেল আপ অ্যানিমেশন */}
        {showLevelUp && (
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-600/95 to-teal-600/95 z-50 flex flex-col items-center justify-center animate-in fade-in zoom-in duration-500 text-white">
            <div className="relative mb-6">
              <div className="absolute inset-0 bg-yellow-300/40 blur-2xl rounded-full animate-pulse"></div>
              <Trophy size={100} className="relative text-yellow-300 animate-[bounce_1s_infinite]" />
            </div>
            <h2 className="text-5xl font-black tracking-wider drop-shadow-lg animate-[pulse_1s_infinite]">LEVEL UP!</h2>
            <p className="text-2xl mt-4 font-bold">আপনি এখন লেভেল {level}</p>
          </div>
        )}

        {/* নতুন ব্যাজ নোটিফিকেশন */}
        {newBadgeNotification && (
          <div className="absolute top-4 left-4 right-4 bg-slate-800/90 border-2 border-slate-600/50 rounded-2xl p-4 shadow-2xl z-40 flex items-center gap-4 animate-in slide-in-from-top-4 fade-in duration-500">
            <div className={`p-3 rounded-full bg-gradient-to-br ${newBadgeNotification.colorClass} shadow-lg shadow-${newBadgeNotification.colorClass.split('-')[1]}/30`}>
              {renderIcon(newBadgeNotification.iconName, 'text-white drop-shadow-sm')}
            </div>
            <div>
              <p className="text-xs text-slate-300 font-bold uppercase tracking-wider animate-pulse">নতুন ব্যাজ আনলকড!</p>
              <h3 className="text-xl font-black text-white drop-shadow-sm">{newBadgeNotification.name}</h3>
            </div>
          </div>
        )}

        {/* প্রোফাইল ও স্ট্যাটস সেকশন */}
        <div className="bg-gradient-to-b from-slate-800 to-slate-900 p-6 border-b border-slate-800/50">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-1 rounded-full shadow-lg shadow-indigo-500/30 relative">
                 <div className="bg-slate-900 rounded-full p-3 relative z-10">
                   <Dumbbell className="text-indigo-400" size={28} />
                 </div>
              </div>
              <div>
                <h1 className="text-3xl font-black bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent tracking-tight">
                  শোয়েব
                </h1>
                <p className="text-xs text-indigo-400 font-bold uppercase tracking-wider">ফিটনেস মাস্টার</p>
              </div>
            </div>
            <div className="flex flex-col items-end">
              <div className="text-4xl font-black text-white flex items-baseline gap-1 tracking-tighter">
                <span className="text-base text-slate-400 font-bold uppercase">Lvl</span> {level}
              </div>
            </div>
          </div>

          {/* XP প্রগ্রেস বার */}
          <div className="relative">
            <div className="flex justify-between text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">
              <span>অভিজ্ঞতা (XP)</span>
              <span className="text-emerald-400">{xp} / {XP_PER_LEVEL}</span>
            </div>
            <div className="w-full bg-slate-800/50 rounded-full h-4 overflow-hidden shadow-inner border border-slate-700/50 relative">
              <div 
                className="bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500 h-full rounded-full transition-all duration-700 ease-out relative shadow-lg shadow-emerald-500/20"
                style={{ width: `${(xp / XP_PER_LEVEL) * 100}%` }}
              >
                <div className="absolute inset-0 bg-white/30 w-full animate-[shimmer_2s_infinite_linear] -skew-x-12 origin-left"></div>
              </div>
            </div>
          </div>
        </div>

        {/* সাপ্তাহিক রুটিন ট্যাব (Horizontal Scroll) */}
        <div className="p-6">
          <div className="flex overflow-x-auto bg-slate-900/50 rounded-xl p-1 mb-6 border border-slate-800/50 shadow-inner gap-2 scrollbar-hide items-center">
            {Object.keys(routineDays).map(dayKey => (
              <button
                key={dayKey}
                onClick={() => setActiveTab(dayKey)}
                title={routineDays[dayKey]}
                className={`flex-shrink-0 px-4 py-2 text-xs font-bold rounded-lg transition-all duration-300 uppercase tracking-wider whitespace-nowrap max-w-[140px] truncate ${
                  activeTab === dayKey 
                    ? 'bg-gradient-to-r from-slate-700 to-slate-800 text-white shadow-md border border-slate-600/50' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
                } ${dayKey === getCurrentDayName() && activeTab !== dayKey ? 'ring-2 ring-indigo-500/50' : ''}`}
              >
                {routineDays[dayKey].split(' ')[0]} {/* শুধু বারের নাম দেখানোর জন্য */}
              </button>
            ))}
            
            {/* কাস্টম দিন যোগ করার বাটন */}
            <button 
              onClick={() => {
                setNewDayName(`নতুন দিন`);
                setShowDayModal(true);
              }}
              className="flex-shrink-0 px-3 py-2 text-xs font-black rounded-lg bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 hover:bg-indigo-500/40 hover:text-white transition-all flex items-center shadow-lg shadow-indigo-500/10"
              title="কাস্টম দিন যোগ করুন"
            >
              <Plus size={16} />
            </button>
          </div>

          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500" key={activeTab}>
            
            {/* ডাইনামিক হেডার ও বাটন */}
            <div className="flex flex-col gap-3 mb-4 border-b border-slate-800/50 pb-4">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-black text-white flex items-center gap-3 tracking-tight">
                  {activeTab === 'Monday' ? (
                    <Calendar size={24} className="text-emerald-400 flex-shrink-0" />
                  ) : (
                    <Activity size={24} className="text-indigo-400 flex-shrink-0" />
                  )}
                  <span className="truncate">{routineDays[activeTab]}</span>
                </h2>
                
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleDeleteDay(activeTab)} 
                    className="text-slate-500 hover:text-red-400 bg-slate-800/50 p-2 rounded-lg transition-colors"
                    title="এই দিনটি ডিলিট করুন"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
              
              <div className="flex gap-2">
                <button 
                  onClick={() => setShowExerciseModal(true)}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 border border-slate-700/50 text-slate-300 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-sm"
                >
                  <Plus size={18} className="text-emerald-400" /> ব্যায়াম যুক্ত করুন
                </button>
                
                {exercises[activeTab]?.length > 0 && (
                  <button 
                    onClick={() => resetDayExercises(activeTab)}
                    className="flex-1 bg-slate-800/80 hover:bg-indigo-900/40 border border-slate-700/50 text-indigo-300 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-sm"
                    title="পরবর্তী সপ্তাহের জন্য টিকমার্কগুলো মুছে ফেলুন"
                  >
                    <RotateCcw size={18} /> দিনটি রিসেট করুন
                  </button>
                )}
              </div>
            </div>

            {/* ব্যায়ামের তালিকা */}
            {(!exercises[activeTab] || exercises[activeTab].length === 0) ? (
              <div className="bg-slate-800/50 p-8 rounded-2xl border border-slate-700/50 text-center flex flex-col items-center gap-4">
                <Calendar size={48} className="text-slate-600" />
                <h3 className="text-lg font-bold text-slate-300">আজ বিশ্রামের দিন!</h3>
                <p className="text-sm text-slate-500">আপনার শরীরকে রিকভার করার সময় দিন। অথবা নতুন ব্যায়াম যোগ করতে ওপরের বাটনে ক্লিক করুন।</p>
              </div>
            ) : (
              exercises[activeTab].map((exercise) => (
                <div 
                  key={exercise.id}
                  onClick={() => toggleExercise(activeTab, exercise.id)}
                  className={`group relative flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all duration-300 hover:bg-slate-800/80 hover:scale-[1.02] ${
                    exercise.completed 
                      ? 'bg-gradient-to-r from-emerald-900/30 to-teal-900/20 border-emerald-500/30 shadow-md shadow-emerald-500/10' 
                      : 'bg-slate-800/50 border-slate-700/50'
                  }`}
                >
                  <div className="flex items-center gap-4 pr-10">
                    <div className="relative flex-shrink-0">
                      {exercise.completed ? (
                        <CheckCircle2 size={28} className="text-emerald-500 transition-transform duration-300 scale-110 animate-[bounce_0.5s]" />
                      ) : (
                        <Circle size={28} className="text-slate-600 group-hover:text-indigo-400 transition-colors" />
                      )}
                    </div>
                    <div>
                      <h4 className={`font-bold text-base transition-colors ${exercise.completed ? 'text-slate-400 line-through decoration-2 decoration-emerald-500/50' : 'text-white group-hover:text-indigo-300'}`}>
                        {exercise.name}
                      </h4>
                      <p className="text-xs font-medium text-slate-500 mt-1 uppercase tracking-wide">
                        {exercise.sets} Sets x {exercise.reps} Reps
                      </p>
                    </div>
                  </div>
                  
                  {/* ডানদিকের XP এবং ডিলিট বাটন */}
                  <div className="flex flex-col items-end gap-2 absolute right-4">
                     <button 
                       onClick={(e) => handleDeleteExercise(activeTab, exercise.id, e)}
                       className="text-slate-600 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                     >
                        <Trash2 size={16} />
                     </button>
                     <div className={`text-xs font-black px-2 py-1 rounded border uppercase tracking-wider transition-all ${
                       exercise.completed 
                         ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' 
                         : 'bg-slate-900/50 text-slate-500 border-slate-700/50'
                     }`}>
                       +{exercise.xp} XP
                     </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* --- মডেলসমূহ (Overlays) --- */}

        {/* নতুন দিন যোগ করার মডেল */}
        {showDayModal && (
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-700 p-6 rounded-3xl w-full max-w-sm shadow-2xl animate-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-white">কাস্টম দিন যোগ করুন</h3>
                <button onClick={() => setShowDayModal(false)} className="text-slate-500 hover:text-white"><X size={24} /></button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">দিনের নাম</label>
                  <input 
                    type="text" 
                    value={newDayName}
                    onChange={(e) => setNewDayName(e.target.value)}
                    placeholder="যেমন: ছুটির দিন (Cardio)"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <button 
                  onClick={handleAddDay}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-indigo-500/20"
                >
                  দিনটি যুক্ত করুন
                </button>
              </div>
            </div>
          </div>
        )}

        {/* নতুন ব্যায়াম যোগ করার মডেল */}
        {showExerciseModal && (
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-700 p-6 rounded-3xl w-full max-w-sm shadow-2xl animate-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-white">নতুন ব্যায়াম</h3>
                <button onClick={() => setShowExerciseModal(false)} className="text-slate-500 hover:text-white"><X size={24} /></button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">ব্যায়ামের নাম</label>
                  <input 
                    type="text" 
                    value={newExercise.name}
                    onChange={(e) => setNewExercise({...newExercise, name: e.target.value})}
                    placeholder="যেমন: পুশ-আপস"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="flex gap-3">
                  <div className="flex-1">
                    <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">সেটস</label>
                    <input 
                      type="text" 
                      value={newExercise.sets}
                      onChange={(e) => setNewExercise({...newExercise, sets: e.target.value})}
                      placeholder="৩"
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">রেপস</label>
                    <input 
                      type="text" 
                      value={newExercise.reps}
                      onChange={(e) => setNewExercise({...newExercise, reps: e.target.value})}
                      placeholder="১০-১২"
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">প্রাপ্ত এক্সপি (XP)</label>
                  <input 
                    type="number" 
                    value={newExercise.xp}
                    onChange={(e) => setNewExercise({...newExercise, xp: e.target.value})}
                    placeholder="15"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <button 
                  onClick={handleAddExercise}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl transition-all mt-2"
                >
                  ব্যায়াম যুক্ত করুন
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}