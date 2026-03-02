import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import Link from "next/link";
import { User, Mail, ShieldAlert, LayoutDashboard, History, ArrowLeft, Wallet } from "lucide-react";
import LogoutButton from "@/components/LogoutButton";

export default async function ProfilePage() {
  // ดึงข้อมูลคนที่ล็อกอินอยู่จาก Session
  const session = await getServerSession(authOptions);

  // ถ้ายังไม่ล็อกอิน ให้เตะกลับไปหน้า login
  if (!session) {
    redirect("/login");
  }

  // 🟢 ดึงข้อมูล User จาก Database เพื่อเอายอดเงิน (Balance) แบบ Real-time
  const dbUser = await prisma.user.findUnique({
    where: { email: session.user?.email as string }
  });

  // ดึงข้อมูลมาเก็บในตัวแปรให้เรียกง่ายๆ
  const user = session.user as any;

  return (
    <div className="min-h-screen bg-[#0B0914] text-gray-200 font-sans pb-20 pt-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <Link href="/" className="inline-flex items-center gap-2 text-purple-400 hover:text-purple-300 font-semibold mb-8 transition-colors bg-purple-500/10 px-4 py-2 rounded-full border border-purple-500/20 w-fit">
          <ArrowLeft className="w-5 h-5" /> กลับหน้าหลักร้านค้า
        </Link>

        <div className="bg-[#120F1D] rounded-3xl border border-purple-500/20 shadow-[0_0_40px_rgba(168,85,247,0.05)] overflow-hidden">
          
          {/* แบนเนอร์ด้านบน */}
          <div className="h-32 bg-gradient-to-r from-purple-900 to-fuchsia-900 relative">
            <div className="absolute -bottom-12 left-8 border-4 border-[#120F1D] rounded-full">
              <div className="w-24 h-24 bg-gradient-to-br from-purple-500 to-fuchsia-500 rounded-full flex items-center justify-center text-4xl font-black text-white shadow-[0_0_20px_rgba(168,85,247,0.5)]">
                {user.name?.charAt(0).toUpperCase()}
              </div>
            </div>
            {/* ป้ายบอกสถานะ Admin (โชว์เฉพาะแอดมิน) */}
            {user.role === "admin" && (
              <div className="absolute top-4 right-4 bg-red-600 text-white text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full shadow-[0_0_15px_rgba(220,38,38,0.8)] flex items-center gap-1">
                <ShieldAlert className="w-4 h-4" /> แอดมินระบบ
              </div>
            )}
          </div>

          <div className="pt-16 px-8 pb-8">
            <h1 className="text-3xl font-black text-white mb-1">{user.name}</h1>
            <p className="text-gray-400 flex items-center gap-2 mb-8">
              <Mail className="w-4 h-4" /> {user.email}
            </p>

            {/* 🟢 กล่องกระเป๋าเงินและปุ่มเติมเงิน (เพิ่มเข้ามาใหม่) */}
            <div className="bg-gradient-to-r from-[#1A1625] to-[#120F1D] rounded-2xl p-6 border border-purple-500/30 flex flex-col md:flex-row items-center justify-between gap-6 mb-8 shadow-[0_0_20px_rgba(168,85,247,0.1)]">
              <div className="flex items-center gap-4">
                <div className="bg-purple-500/20 p-4 rounded-xl text-purple-400">
                  <Wallet className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-gray-400 text-sm font-semibold mb-1">ยอดเงินคงเหลือ (Balance)</p>
                  <h2 className="text-3xl font-black text-white">฿{dbUser?.balance.toLocaleString()}</h2>
                </div>
              </div>
              <Link href="/topup" className="w-full md:w-auto bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 px-8 rounded-xl shadow-[0_0_15px_rgba(168,85,247,0.4)] transition-all text-center">
                + เติมเงิน
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {/* ปุ่มประวัติการสั่งซื้อ (สำหรับอนาคต) */}
              <button className="bg-[#1A1625] border border-gray-800 hover:border-purple-500/50 p-6 rounded-2xl flex items-center gap-4 transition-all group text-left">
                <div className="bg-blue-500/20 p-3 rounded-xl text-blue-400 group-hover:scale-110 transition-transform">
                  <History className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-white font-bold text-lg">ประวัติการสั่งซื้อ</h3>
                  <p className="text-gray-500 text-sm">ดูไอดีเกมที่คุณซื้อไปแล้ว</p>
                </div>
              </button>

              {/* ปุ่มเข้าหลังบ้าน (โชว์เฉพาะคนที่ role เป็น admin) */}
              {user.role === "admin" && (
                <Link href="/admin" className="bg-gradient-to-br from-purple-900/50 to-fuchsia-900/50 border border-purple-500/50 hover:border-fuchsia-400 p-6 rounded-2xl flex items-center gap-4 transition-all group text-left shadow-[0_0_20px_rgba(168,85,247,0.1)]">
                  <div className="bg-purple-500/20 p-3 rounded-xl text-fuchsia-400 group-hover:scale-110 transition-transform">
                    <LayoutDashboard className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-white font-bold text-lg">จัดการหลังบ้าน</h3>
                    <p className="text-purple-300 text-sm">เข้าสู่ระบบจัดการร้านค้า</p>
                  </div>
                </Link>
              )}
            </div>

            <div className="border-t border-gray-800 pt-8 flex justify-end">
              {/* เรียกใช้ Component ปุ่ม Logout */}
              <LogoutButton />
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}