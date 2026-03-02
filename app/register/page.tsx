import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import Link from "next/link";
import { UserPlus, Mail, Lock, User } from "lucide-react";

export default function RegisterPage() {
  
  // Server Action สำหรับสมัครสมาชิก
  async function registerUser(formData: FormData) {
    "use server";
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    // 1. เช็คว่ามีอีเมลนี้หรือยัง
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      // ในระบบจริงควรส่ง Error กลับไป แต่เพื่อให้ง่ายเราจะข้ามไปก่อน
      console.log("อีเมลนี้ถูกใช้งานแล้ว");
      return;
    }

    // 2. เข้ารหัสผ่าน (Hash Password) ก่อนลง Database
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3. บันทึกข้อมูล
    await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: "user", // ค่าเริ่มต้นให้เป็นลูกค้าทั่วไป
      },
    });

    // 4. สมัครเสร็จ เด้งไปหน้าล็อกอิน
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-[#0B0914] flex items-center justify-center p-4 selection:bg-purple-500 selection:text-white">
      <div className="w-full max-w-md bg-[#120F1D] rounded-3xl border border-purple-500/30 shadow-[0_0_40px_rgba(168,85,247,0.1)] p-8">
        
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-purple-500/20 text-purple-400 mb-4 shadow-[0_0_15px_rgba(168,85,247,0.5)]">
            <UserPlus className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-black text-white mb-2">สร้างบัญชีใหม่</h1>
          <p className="text-gray-400 text-sm">สมัครสมาชิกเพื่อเลือกซื้อไอดีเกมสุดเทพ</p>
        </div>

        <form action={registerUser} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1 flex items-center gap-2">
              <User className="w-4 h-4" /> ชื่อแสดงผล (Username)
            </label>
            <input required type="text" name="name" placeholder="เช่น TC_Gamer" className="w-full bg-[#1A1625] border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 transition-colors" />
          </div>
          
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
            <input required type="password" name="password" minLength={6} placeholder="รหัสผ่านอย่างน้อย 6 ตัวอักษร" className="w-full bg-[#1A1625] border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 transition-colors" />
          </div>

          <button type="submit" className="w-full bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 text-white font-bold py-3.5 rounded-xl shadow-[0_0_20px_rgba(168,85,247,0.4)] transition-all transform hover:-translate-y-1 mt-4">
            สมัครสมาชิกเลย
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-500">
          มีบัญชีอยู่แล้วใช่ไหม? <Link href="/login" className="text-purple-400 font-bold hover:text-purple-300 transition-colors">เข้าสู่ระบบที่นี่</Link>
        </div>
        
      </div>
    </div>
  );
}