"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { LogIn, Mail, Lock, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    // เรียกใช้ฟังก์ชัน signIn ของ NextAuth
    const res = await signIn("credentials", {
      redirect: false,
      email,
      password,
    });

    if (res?.error) {
      setError("อีเมลหรือรหัสผ่านไม่ถูกต้อง!");
      setLoading(false);
    } else {
      router.push("/profile"); // ล็อกอินสำเร็จ เด้งไปหน้าโปรไฟล์
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0914] flex items-center justify-center p-4 selection:bg-purple-500 selection:text-white">
      <div className="w-full max-w-md bg-[#120F1D] rounded-3xl border border-purple-500/30 shadow-[0_0_40px_rgba(168,85,247,0.1)] p-8">
        
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-purple-500/20 text-purple-400 mb-4 shadow-[0_0_15px_rgba(168,85,247,0.5)]">
            <LogIn className="w-8 h-8 ml-1" />
          </div>
          <h1 className="text-3xl font-black text-white mb-2">เข้าสู่ระบบ</h1>
          <p className="text-gray-400 text-sm">ยินดีต้อนรับกลับสู่ TC-SHOP</p>
        </div>

        {/* กล่องแจ้งเตือน Error */}
        {error && (
          <div className="mb-6 bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded-xl flex items-center gap-2 text-sm font-semibold">
            <AlertCircle className="w-5 h-5" /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1 flex items-center gap-2">
              <Mail className="w-4 h-4" /> อีเมล (Email)
            </label>
            <input required type="email" name="email" placeholder="youremail@example.com" className="w-full bg-[#1A1625] border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 transition-colors" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1 flex items-center gap-2">
              <Lock className="w-4 h-4" /> รหัสผ่าน (Password)
            </label>
            <input required type="password" name="password" placeholder="••••••••" className="w-full bg-[#1A1625] border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 transition-colors" />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className={`w-full text-white font-bold py-3.5 rounded-xl shadow-[0_0_20px_rgba(168,85,247,0.4)] transition-all transform hover:-translate-y-1 mt-4 flex justify-center items-center gap-2 ${loading ? 'bg-gray-600 cursor-not-allowed' : 'bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500'}`}
          >
            {loading ? "กำลังตรวจสอบ..." : "เข้าสู่ระบบ"}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-500">
          ยังไม่มีบัญชีใช่ไหม? <Link href="/register" className="text-purple-400 font-bold hover:text-purple-300 transition-colors">สมัครสมาชิกที่นี่</Link>
        </div>
        
      </div>
    </div>
  );
}