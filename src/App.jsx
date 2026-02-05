import { useState, useEffect } from 'react'

function App() {
  // --- ระบบดึงข้อมูลจาก LocalStorage เมื่อเปิดเว็บ ---
  const [isRegistered, setIsRegistered] = useState(() => {
    return JSON.parse(localStorage.getItem('isRegistered')) || false
  })
  const [role, setRole] = useState(() => {
    return localStorage.getItem('role') || 'user'
  })
  const [userName, setUserName] = useState(() => {
    return localStorage.getItem('userName') || ''
  })
  const [educationLevel, setEducationLevel] = useState(() => {
    return localStorage.getItem('educationLevel') || 'ปวช. 1'
  })
  const [adventurers, setAdventurers] = useState(() => {
    const saved = localStorage.getItem('adventurers')
    return saved ? JSON.parse(saved) : [{ id: 1, name: "ผู้กล้าสายช่าง", level: "ปวช. 3", activity: "E-Sport", status: "รอการยืนยัน" }]
  })

  // --- [ใหม่] State สำหรับมินิเกม ---
  const [monsterHP, setMonsterHP] = useState(() => {
    return Number(localStorage.getItem('monsterHP')) || 100
  })

  const [adminPassword, setAdminPassword] = useState('')
  const SECRET_ADMIN_KEY = "ADMIN1234"; 
  const MAX_SEATS = 10;

  // --- ระบบบันทึกข้อมูลอัตโนมัติเมื่อ State เปลี่ยน ---
  useEffect(() => {
    localStorage.setItem('isRegistered', JSON.stringify(isRegistered))
    localStorage.setItem('role', role)
    localStorage.setItem('userName', userName)
    localStorage.setItem('educationLevel', educationLevel)
    localStorage.setItem('adventurers', JSON.stringify(adventurers))
    localStorage.setItem('monsterHP', monsterHP) // เซฟเลือดมอนสเตอร์
  }, [isRegistered, role, userName, educationLevel, adventurers, monsterHP])

  const getRemainingSeats = (activityName) => {
    const booked = adventurers.filter(a => a.activity === activityName).length;
    return MAX_SEATS - booked;
  };

  const handleBook = (activityName) => {
    if (getRemainingSeats(activityName) <= 0) {
      alert("❌ ขออภัย ภารกิจนี้ที่นั่งเต็มแล้ว!");
      return;
    }
    const newBooking = {
      id: Date.now(),
      name: userName || "นักผจญภัยนิรนาม",
      level: educationLevel,
      activity: activityName,
      status: "รอการยืนยัน"
    };
    setAdventurers([...adventurers, newBooking]);
    alert(`📢 บันทึกคำขอ "ภารกิจ ${activityName}" เรียบร้อย!`);
  }

  // --- [ใหม่] ฟังก์ชันโจมตีมอนสเตอร์ ---
  const attackMonster = () => {
    if (monsterHP > 0) {
      setMonsterHP(prev => Math.max(0, prev - 10));
    }
  };

  const handleStart = () => {
    if (role === 'staff') {
      if (adminPassword === SECRET_ADMIN_KEY) {
        setIsRegistered(true); 
      } else {
        alert("❌ รหัสแอดมินผิด!");
      }
    } else {
      if (!userName) {
        alert("✍️ กรุณาใส่ชื่อก่อนเข้าหมู่บ้าน!");
        return;
      }
      setIsRegistered(true);
    }
  }

  const handleLogout = () => {
    setIsRegistered(false);
    setAdminPassword('');
  }

  const confirmBooking = (id) => {
    setAdventurers(adventurers.map(adv => adv.id === id ? { ...adv, status: "สำเร็จ ✨" } : adv));
  };
  const removeBooking = (id) => {
    if(confirm("❗ ลบรายชื่อนี้ใช่หรือไม่?")) {
      setAdventurers(adventurers.filter(adv => adv.id !== id));
    }
  };

  // ==========================================
  // 1. หน้า ADMIN
  // ==========================================
  if (isRegistered && role === 'staff') {
    const countAct = (name) => adventurers.filter(a => a.activity === name && a.status === "สำเร็จ ✨").length;

    return (
      <div className="min-h-screen bg-slate-900 p-8 font-sans flex flex-col items-center">
        <div className="bg-white border-[6px] border-black rounded-[40px] shadow-[12px_12px_0px_0px_rgba(255,255,255,0.2)] p-10 max-w-4xl w-full">
          <h1 className="text-4xl font-[1000] mb-8 uppercase italic text-red-600 border-b-8 border-black pb-2 text-center text-black italic">🛡️ Admin Control</h1>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10 text-black">
            {[{ id: "อบรมสายอาชีพ", label: "อบรมสายอาชีพ" }, { id: "E-Sport", label: "E-SPORT" }, { id: "จิตอาสา", label: "จิตอาสา" }].map((act) => (
              <div key={act.id} className="bg-white border-4 border-black p-4 rounded-2xl text-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <p className="font-black uppercase text-[10px] mb-1">{act.label}</p>
                <p className="text-3xl font-[1000]">{countAct(act.id)} / {MAX_SEATS}</p>
              </div>
            ))}
          </div>

          <div className="space-y-4 text-black text-left">
            <h2 className="text-xl font-black uppercase mb-2 flex items-center">📋 รายชื่อผู้สมัคร:</h2>
            {adventurers.map((adv) => (
              <div key={adv.id} className="bg-white border-4 border-black p-5 rounded-2xl flex justify-between items-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <div>
                  <p className="text-2xl font-black leading-tight">{adv.name}</p>
                  <p className="font-bold text-blue-600 text-sm">ระดับชั้น: {adv.level}</p>
                  <p className="font-bold text-gray-500 uppercase text-[10px]">กิจกรรม: {adv.activity}</p>
                  <p className={`text-sm font-bold mt-1 ${adv.status === 'สำเร็จ ✨' ? 'text-green-500' : 'text-orange-500'}`}>สถานะ: {adv.status}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => confirmBooking(adv.id)} className="bg-green-400 border-2 border-black p-3 rounded-xl font-black hover:bg-green-500 active:translate-y-1 transition-all">✅</button>
                  <button onClick={() => removeBooking(adv.id)} className="bg-red-400 border-2 border-black p-3 rounded-xl font-black text-white hover:bg-red-500 active:translate-y-1 transition-all">🗑️</button>
                </div>
              </div>
            ))}
          </div>
          <button onClick={handleLogout} className="mt-10 font-black text-red-600 underline block mx-auto text-sm italic">← ออกจากระบบ</button>
        </div>
      </div>
    );
  }

  // ==========================================
  // 2. หน้า USER (เพิ่มมินิเกม)
  // ==========================================
  if (isRegistered && role === 'user') {
    const activities = [
      { name: "อบรมสายอาชีพ", icon: "🛠️", color: "bg-orange-400", textColor: "text-orange-500" },
      { name: "E-Sport", icon: "🎮", color: "bg-purple-400", textColor: "text-purple-600" },
      { name: "จิตอาสา", icon: "🤝", color: "bg-green-400", textColor: "text-green-600" }
    ];

    return (
      <div className="min-h-screen bg-yellow-300 p-8 flex flex-col items-center font-sans">
        <div className="mb-8 text-center text-black">
          <h1 className="text-4xl font-[1000] uppercase italic border-b-8 border-black pb-2 text-center">เลือกภารกิจของคุณ! 🗺️</h1>
          <p className="mt-4 font-black text-xl text-blue-700 italic">
            นักผจญภัย: {userName} ({educationLevel}) {monsterHP === 0 && "🏆 [นักล่าตำนาน]"}
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-6xl">
          {activities.map((act) => {
            const left = getRemainingSeats(act.name);
            const isFull = left <= 0;
            return (
              <div key={act.name} className="bg-white border-[6px] border-black p-6 rounded-[40px] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:scale-105 transition-transform text-center group text-black">
                <span className="text-7xl block group-hover:animate-bounce">{act.icon}</span>
                <h3 className="text-xl font-[1000] mt-4 uppercase leading-tight">
                  {act.name === "อบรมสายอาชีพ" ? <>อบรมทักษะ <br/> <span className={act.textColor}>สายอาชีพ</span></> : 
                   act.name === "E-Sport" ? <>แข่งเดือด <br/> <span className={act.textColor}>E-Sport</span></> : 
                   <>ภารกิจ <br/> <span className={act.textColor}>จิตอาสา</span></>}
                </h3>
                <div className={`mt-4 py-1 px-4 border-2 border-black rounded-full inline-block font-black text-sm ${isFull ? 'bg-red-500 text-white' : 'bg-yellow-100'}`}>
                  {isFull ? "⚠️ เต็มแล้ว" : `🔥 เหลืออีก ${left} ที่นั่ง`}
                </div>
                <button disabled={isFull} onClick={() => handleBook(act.name)} className={`w-full mt-6 border-4 border-black py-3 rounded-2xl font-black text-lg shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:shadow-none transition-all uppercase ${isFull ? 'bg-gray-300 cursor-not-allowed opacity-50 shadow-none' : act.color}`}>
                  {isFull ? "CLOSED" : "จองเลย!"}
                </button>
              </div>
            );
          })}
        </div>

        {/* --- [มินิเกมเริ่มตรงนี้] --- */}
        <div className="mt-12 p-8 bg-white border-8 border-black rounded-[50px] shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] w-full max-w-md text-center text-black">
          <h3 className="text-2xl font-[1000] uppercase italic mb-4">👾 ปราบมอนสเตอร์รอ!</h3>
          <div onClick={attackMonster} className={`text-8xl cursor-pointer select-none transition-transform active:scale-75 active:-rotate-12 duration-75 ${monsterHP > 0 ? 'animate-bounce' : 'grayscale opacity-50'}`}>
            {monsterHP > 60 ? '🐲' : monsterHP > 0 ? '🦖' : '💀'}
          </div>
          <div className="w-full bg-gray-200 h-8 border-4 border-black rounded-full mt-6 overflow-hidden relative shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <div className="bg-red-500 h-full transition-all duration-300" style={{ width: `${monsterHP}%` }}></div>
            <span className="absolute inset-0 flex items-center justify-center font-black text-sm">HP: {monsterHP} / 100</span>
          </div>
          {monsterHP === 0 ? (
            <p className="mt-4 text-green-600 font-[1000] animate-pulse text-xl uppercase italic">🏆 สุดยอด! คุณปราบมันได้แล้ว!</p>
          ) : (
            <p className="text-xs mt-3 font-bold text-gray-500 uppercase italic">จิ้มที่ตัวมอนสเตอร์เพื่อโจมตี!</p>
          )}
        </div>

        <button onClick={handleLogout} className="mt-12 font-black underline text-xl text-black italic">← ออกจากระบบ</button>
      </div>
    );
  }

  // ==========================================
  // 3. หน้า LOGIN / REGISTER
  // ==========================================
  return (
    <div className="min-h-screen w-full bg-[#5CE1E6] flex items-center justify-center p-4 font-sans text-black">
      <div className="bg-white border-[6px] border-black rounded-[40px] shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] p-10 max-w-md w-full text-center">
        <span className="text-8xl block animate-bounce mb-4">{role === 'staff' ? '🛡️' : '🎒'}</span>
        <h1 className="text-4xl font-[1000] uppercase italic mb-6"> {role === 'staff' ? 'Admin Portal' : 'Join Us!'}</h1>
        <div className="flex flex-col gap-4 text-black">
          {role === 'user' && (
            <>
              <input type="text" placeholder="ชื่อ-นามสกุล..." value={userName} onChange={(e) => setUserName(e.target.value)} className="border-4 border-black rounded-2xl p-4 font-bold outline-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] focus:bg-yellow-50 text-black" />
              <select value={educationLevel} onChange={(e) => setEducationLevel(e.target.value)} className="border-4 border-black rounded-2xl p-4 font-bold outline-none bg-yellow-100 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] cursor-pointer text-black">
                <optgroup label="ระดับ ปวช."><option value="ปวช. 1">ปวช. 1</option><option value="ปวช. 2">ปวช. 2</option><option value="ปวช. 3">ปวช. 3</option></optgroup>
                <optgroup label="ระดับ ปวส."><option value="ปวส. 1">ปวส. 1</option><option value="ปวส. 2">ปวส. 2</option></optgroup>
              </select>
            </>
          )}
          <select value={role} onChange={(e) => setRole(e.target.value)} className="border-4 border-black rounded-2xl p-4 font-bold outline-none bg-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] cursor-pointer text-black">
            <option value="user">🎒 นักเรียน (ปวช./ปวส.)</option>
            <option value="staff">🛡️ ผู้ดูแล (แอดมิน)</option>
          </select>
          {role === 'staff' && (
            <input type="password" placeholder="รหัสผ่านแอดมิน..." value={adminPassword} onChange={(e) => setAdminPassword(e.target.value)} className="border-4 border-red-500 rounded-2xl p-4 font-bold outline-none shadow-[4px_4px_0px_0px_rgba(239,68,68,0.3)] text-black" />
          )}
          <button onClick={handleStart} className="bg-[#FFDE59] border-4 border-black py-4 rounded-3xl font-[1000] text-2xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none transition-all mt-2 uppercase text-black">เข้าสู่ระบบ!</button>
        </div>
      </div>
    </div>
  )
}

export default App