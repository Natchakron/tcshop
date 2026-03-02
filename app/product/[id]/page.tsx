import prisma from "@/lib/prisma";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { ArrowLeft, ShieldCheck, Zap, ShoppingCart, Star, Gamepad2, AlertTriangle } from "lucide-react";

// รองรับ Next.js เวอร์ชันใหม่ที่ params เป็น Promise
export default async function ProductDetailPage({ 
  params 
}: { 
  params: Promise<{ id: string }> 
}) {
  const resolvedParams = await params;
  const productId = resolvedParams.id;

  // 🟢 1. ดึงข้อมูลคนล็อกอิน
  const session = await getServerSession(authOptions);

  // ดึงข้อมูลไอดีเกมจาก Database โดยใช้ ID ที่ส่งมาใน URL
  const account = await prisma.gameAccount.findUnique({
    where: { id: productId },
  });

  // ถ้าหาไม่เจอ ให้เด้งไปหน้า 404 Not Found
  if (!account) {
    notFound();
  }

  // 🟢 2. Server Action: ฟังก์ชันกดซื้อสินค้า (ระบบตัดเงิน)
  async function handleBuyProduct() {
    "use server";
    if (!session?.user?.email) return; 

    // ดึงข้อมูลผู้ใช้ปัจจุบันเพื่อเช็คยอดเงิน
    const currentUser = await prisma.user.findUnique({
      where: { email: session.user.email }
    });

    if (!currentUser) return;

    // เช็คว่าเงินพอไหม? ถ้าไม่พอให้เด้งไปหน้าเติมเงิน
    if (currentUser.balance < account!.price) {
      redirect("/topup"); 
    }

    // ถ้าเงินพอ ให้ทำ 2 อย่างพร้อมกัน: หักเงินลูกค้า + เปลี่ยนสถานะสินค้าเป็นขายแล้ว
    await prisma.$transaction([
      prisma.user.update({
        where: { email: currentUser.email },
        data: { balance: { decrement: account!.price } } 
      }),
      prisma.gameAccount.update({
        where: { id: productId },
        data: { isSold: true }
      })
    ]);
    
    // อัปเดตหน้าเว็บให้เป็นข้อมูลล่าสุด
    revalidatePath(`/product/${productId}`);
    revalidatePath(`/admin`);
    revalidatePath(`/profile`);
    revalidatePath(`/`);
  }

  return (
    <div className="min-h-screen bg-[#0B0914] text-gray-200 font-sans selection:bg-purple-500 selection:text-white pb-20 pt-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* ปุ่มย้อนกลับ */}
        <Link 
          href="/" 
          className="inline-flex items-center gap-2 text-purple-400 hover:text-purple-300 font-semibold mb-8 transition-colors bg-purple-500/10 px-4 py-2 rounded-full border border-purple-500/20 w-fit hover:bg-purple-500/20"
        >
          <ArrowLeft className="w-5 h-5" /> กลับหน้าหลัก
        </Link>

        {/* กรอบเนื้อหาหลัก */}
        <div className="bg-[#120F1D] rounded-3xl border border-purple-500/20 shadow-[0_0_40px_rgba(168,85,247,0.1)] overflow-hidden flex flex-col md:flex-row">
          
          {/* ฝั่งซ้าย: รูปภาพ */}
          <div className="w-full md:w-1/2 bg-[#1A1625] relative min-h-[300px] md:min-h-[500px]">
            {account.imageUrl ? (
              <img 
                src={account.imageUrl} 
                alt={account.title} 
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-500">
                <Gamepad2 className="w-20 h-20 mb-4 opacity-50" />
                <span className="text-lg font-semibold">ไม่มีรูปภาพประกอบ</span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#120F1D] via-transparent to-transparent opacity-90 md:bg-gradient-to-r" />
            
            {/* ป้าย Tag มุมซ้ายบนของรูป */}
            <div className="absolute top-6 left-6 flex flex-col gap-2">
              <span className="bg-fuchsia-600 text-white text-xs font-black uppercase tracking-widest px-4 py-1.5 rounded-full shadow-[0_0_15px_rgba(217,70,239,0.5)] w-fit">
                {account.gameName}
              </span>
              {account.isSold && (
                <span className="bg-red-600 text-white text-xs font-black uppercase tracking-widest px-4 py-1.5 rounded-full shadow-[0_0_15px_rgba(220,38,38,0.5)] w-fit flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> ขายแล้ว
                </span>
              )}
            </div>
          </div>

          {/* ฝั่งขวา: รายละเอียดสินค้า */}
          <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center">
            
            <div className="flex items-center gap-1 mb-4 text-yellow-400">
              <Star className="w-5 h-5 fill-current" />
              <Star className="w-5 h-5 fill-current" />
              <Star className="w-5 h-5 fill-current" />
              <Star className="w-5 h-5 fill-current" />
              <Star className="w-5 h-5 fill-current" />
              <span className="text-gray-400 text-sm ml-2">(ไอดีคุณภาพเยี่ยม)</span>
            </div>

            <h1 className="text-3xl md:text-4xl font-black text-white mb-4 leading-snug">
              {account.title}
            </h1>
            
            <p className="text-gray-400 text-lg mb-8 whitespace-pre-line">
              {account.description || "ไม่มีรายละเอียดเพิ่มเติมสำหรับสินค้านี้"}
            </p>

            {/* กล่องการันตี */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-[#1A1625] border border-gray-800 rounded-2xl p-4 flex items-center gap-3">
                <div className="bg-green-500/20 p-2 rounded-xl text-green-400">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-white font-bold text-sm">ปลอดภัย 100%</p>
                  <p className="text-gray-500 text-xs">รับประกันไอดีสะอาด</p>
                </div>
              </div>
              <div className="bg-[#1A1625] border border-gray-800 rounded-2xl p-4 flex items-center gap-3">
                <div className="bg-blue-500/20 p-2 rounded-xl text-blue-400">
                  <Zap className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-white font-bold text-sm">ส่งมอบทันที</p>
                  <p className="text-gray-500 text-xs">ระบบอัตโนมัติ 24 ชม.</p>
                </div>
              </div>
            </div>

            {/* 🟢 ส่วนราคาและปุ่มจ่ายเงินที่เชื่อมระบบล็อกอินและตัดเงินแล้ว */}
            <div className="mt-auto pt-8 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div>
                <p className="text-sm text-gray-500 font-medium mb-1">ราคาสุทธิ</p>
                <p className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-fuchsia-400">
                  ฿{account.price.toLocaleString()}
                </p>
              </div>
              
              {account.isSold ? (
                <div className="w-full sm:w-auto bg-green-500/10 border border-green-500/30 p-4 rounded-2xl">
                  <p className="text-green-400 font-bold mb-2 flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5" /> ชำระเงินสำเร็จ! ข้อมูลไอดี:
                  </p>
                  <div className="flex flex-col gap-1 text-sm bg-[#120F1D] p-3 rounded-lg border border-green-500/20">
                    <p className="text-gray-400">Username: <span className="text-white font-mono font-bold select-all">{account.username}</span></p>
                    <p className="text-gray-400">Password: <span className="text-white font-mono font-bold select-all">{account.password}</span></p>
                  </div>
                </div>
              ) : session ? (
                <form action={handleBuyProduct} className="w-full sm:w-auto">
                  <button 
                    type="submit"
                    className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white rounded-full font-bold text-lg flex items-center justify-center gap-2 transition-all transform hover:-translate-y-1 hover:shadow-[0_0_50px_rgba(168,85,247,0.6)]"
                  >
                    <ShoppingCart className="w-6 h-6" /> ชำระเงินทันที
                  </button>
                </form>
              ) : (
                <Link 
                  href="/login"
                  className="w-full sm:w-auto px-8 py-4 bg-[#1A1625] border border-purple-500/50 text-purple-400 hover:bg-purple-500/10 rounded-full font-bold text-lg flex items-center justify-center gap-2 transition-all"
                >
                  เข้าสู่ระบบเพื่อสั่งซื้อ
                </Link>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}