import prisma from "@/lib/prisma";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { 
  Gamepad2, 
  Search, 
  ShoppingCart, 
  ShieldCheck, 
  Zap, 
  ChevronRight, 
  Wallet,
  History,
  Flame,
  Menu,
  X
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function Home() {
  const session = await getServerSession(authOptions);
  const user = session?.user as any;

  const accounts = await prisma.gameAccount.findMany({
    where: { isSold: false },
    orderBy: { createdAt: "desc" },
  });

  const recentSold = await prisma.gameAccount.findMany({
    where: { isSold: true },
    orderBy: { updatedAt: "desc" },
    take: 4,
  });

  return (
    <div className="min-h-screen bg-[#0B0914] text-gray-200 font-sans selection:bg-fuchsia-500 selection:text-white pb-20 overflow-x-hidden">
      
      {/* 🟢 NAVBAR (รองรับมือถือ 100%) 🟢 */}
      <nav className="sticky top-0 z-50 w-full backdrop-blur-md bg-[#0B0914]/80 border-b border-purple-500/20 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            
            {/* Logo */}
            <div className="flex items-center gap-2 cursor-pointer z-50">
              <div className="bg-gradient-to-br from-purple-500 to-fuchsia-600 p-2 rounded-xl shadow-[0_0_15px_rgba(168,85,247,0.5)]">
                <Gamepad2 className="w-6 h-6 md:w-8 md:h-8 text-white" />
              </div>
              <span className="text-xl md:text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-fuchsia-400 tracking-wider">
                TC-SHOP
              </span>
            </div>

            {/* 🟢 เมนูสำหรับจอคอม (Desktop) */}
            <div className="hidden md:flex items-center space-x-8">
              <Link href="/" className="text-purple-400 font-bold border-b-2 border-purple-500 pb-1">หน้าแรก</Link>
              <Link href="/categories" className="text-gray-400 hover:text-purple-300 transition">หมวดหมู่เกม</Link>
              <Link href="/topup" className="flex items-center gap-1 text-fuchsia-400 hover:text-fuchsia-300 font-bold transition-colors">
                <Wallet className="w-4 h-4" /> เติมเงิน
              </Link>
              <Link href="/reviews" className="text-gray-400 hover:text-purple-300 transition">รีวิวจากลูกค้า</Link>
            </div>

            {/* 🟢 ปุ่มขวา (Desktop) */}
            <div className="hidden md:flex items-center gap-4">
              <button className="p-2 text-gray-400 hover:text-purple-400 transition">
                <Search className="w-6 h-6" />
              </button>
              
              {user ? (
                <Link href="/profile" className="flex items-center gap-2 bg-[#1A1625] hover:bg-purple-500/20 border border-purple-500/30 text-white px-5 py-2 rounded-full font-bold transition-all shadow-[0_0_15px_rgba(168,85,247,0.2)]">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-r from-purple-500 to-fuchsia-500 flex items-center justify-center text-xs font-black">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  {user.name}
                </Link>
              ) : (
                <Link href="/login" className="bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 text-white px-6 py-2.5 rounded-full font-bold shadow-[0_0_20px_rgba(168,85,247,0.4)] transition-all transform hover:scale-105">
                  เข้าสู่ระบบ
                </Link>
              )}
            </div>

            {/* 🟢 เมนูแฮมเบอร์เกอร์สำหรับมือถือ (Mobile Menu) ใช้ HTML Details */}
            <div className="md:hidden flex items-center gap-2">
              <button className="p-2 text-gray-400 hover:text-purple-400 transition">
                <Search className="w-6 h-6" />
              </button>
              
              <details className="group relative">
                <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer p-2 text-gray-400 hover:text-white bg-[#1A1625] rounded-lg border border-gray-800">
                  <Menu className="w-6 h-6 group-open:hidden" />
                  <X className="w-6 h-6 hidden group-open:block text-fuchsia-400" />
                </summary>
                
                {/* กล่อง Dropdown มือถือ */}
                <div className="absolute top-full right-0 mt-4 w-64 bg-[#120F1D] border border-purple-500/30 rounded-2xl shadow-[0_0_30px_rgba(168,85,247,0.2)] p-4 flex flex-col gap-4 z-50">
                  {user ? (
                    <div className="border-b border-gray-800 pb-4 mb-2">
                      <p className="text-gray-400 text-xs mb-2">เข้าสู่ระบบในชื่อ</p>
                      <Link href="/profile" className="flex items-center gap-3 text-white font-bold hover:text-purple-400 transition-colors">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-fuchsia-500 flex items-center justify-center text-sm font-black">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        {user.name}
                      </Link>
                    </div>
                  ) : (
                    <div className="border-b border-gray-800 pb-4 mb-2">
                      <Link href="/login" className="block w-full text-center bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white py-2.5 rounded-xl font-bold shadow-lg">
                        เข้าสู่ระบบ / สมัครสมาชิก
                      </Link>
                    </div>
                  )}
                  
                  <Link href="/" className="text-purple-400 font-bold">หน้าแรก</Link>
                  <Link href="/categories" className="text-gray-300 hover:text-white">หมวดหมู่เกม</Link>
                  <Link href="/topup" className="flex items-center gap-2 text-fuchsia-400 font-bold">
                    <Wallet className="w-4 h-4" /> เติมเงิน
                  </Link>
                  <Link href="/reviews" className="text-gray-300 hover:text-white">รีวิวจากลูกค้า</Link>
                </div>
              </details>
            </div>

          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-10">
        
        {/* 🟢 HERO BANNER (ปรับขนาดตัวอักษรให้พอดีจอมือถือ) 🟢 */}
        <div className="relative w-full h-[400px] md:h-[550px] rounded-2xl md:rounded-3xl overflow-hidden mb-12 md:mb-16 shadow-[0_0_30px_rgba(168,85,247,0.3)] border border-purple-500/30 group">
          
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-30 mix-blend-overlay group-hover:scale-105 transition-transform duration-1000"></div>
          <div className="absolute inset-0 bg-gradient-to-b from-[#0B0914]/80 via-[#0B0914]/60 to-purple-900/60 md:bg-gradient-to-r md:from-[#0B0914] md:via-[#0B0914]/70 md:to-purple-900/40"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-[800px] h-[300px] bg-purple-600/30 blur-[100px] rounded-full pointer-events-none"></div>

          <div className="relative z-10 flex flex-col items-center justify-center h-full text-center px-4">
            
            <div className="inline-flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 rounded-full bg-purple-500/20 border border-purple-500/50 text-purple-200 text-xs md:text-sm font-bold mb-4 md:mb-6 backdrop-blur-md shadow-[0_0_15px_rgba(168,85,247,0.5)]">
              <Flame className="w-3 h-3 md:w-4 md:h-4 text-fuchsia-400" />
              ระบบส่งมอบอัตโนมัติ 24 ชม.
            </div>
            
            {/* ปรับขนาดฟอนต์สำหรับมือถือ (text-4xl) และคอม (md:text-7xl) */}
            <h1 className="text-4xl sm:text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-400 via-purple-400 to-blue-400 mb-3 md:mb-4 drop-shadow-[0_0_20px_rgba(217,70,239,0.8)] tracking-tight leading-tight">
              TC-SHOP: <br className="md:hidden" /> THE ULTIMATE <br className="md:hidden" /> LEVEL UP.
            </h1>
            
            <p className="text-sm sm:text-lg md:text-2xl text-purple-200 font-bold mb-8 md:mb-10 tracking-widest drop-shadow-md px-2">
              YOUR PREMIUM GAME ID DESTINATION.
            </p>
            
            <Link 
              href="#products" 
              className="px-6 py-3 md:px-8 md:py-4 bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white rounded-full font-black text-sm md:text-lg shadow-[0_0_30px_rgba(192,38,211,0.6)] hover:shadow-[0_0_50px_rgba(192,38,211,0.9)] transition-all transform hover:-translate-y-1 flex items-center justify-center gap-2 tracking-widest border border-white/20 w-full sm:w-auto"
            >
              EXPLORE ACCOUNTS <Zap className="w-4 h-4 md:w-5 md:h-5" />
            </Link>
          </div>
        </div>

        {/* 🟢 RECENT PURCHASES (ปรับ Grid มือถือ) 🟢 */}
        {recentSold.length > 0 && (
          <div className="mb-12 md:mb-16">
            <h2 className="text-lg md:text-xl font-bold text-white mb-4 md:mb-6 flex items-center gap-2 border-b border-gray-800 pb-3 md:pb-4">
              <History className="w-5 h-5 md:w-6 md:h-6 text-fuchsia-500" /> อัปเดตการซื้อล่าสุด
            </h2>
            {/* ซ่อน Scrollbar ในมือถือ แต่ไถซ้ายขวาได้ */}
            <div className="flex overflow-x-auto pb-4 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 snap-x hide-scrollbar">
              {recentSold.map((sold) => (
                <div key={sold.id} className="min-w-[260px] sm:min-w-0 snap-start bg-[#120F1D] border border-gray-800 rounded-2xl p-3 md:p-4 flex items-center gap-3 md:gap-4 shadow-lg hover:border-purple-500/50 transition-colors">
                  <div className="bg-green-500/10 p-2 md:p-3 rounded-xl text-green-500 shadow-[0_0_15px_rgba(34,197,94,0.3)] shrink-0">
                    <ShoppingCart className="w-4 h-4 md:w-5 md:h-5" />
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className="text-[10px] text-gray-500 mb-0.5">ลูกค้าไม่ระบุตัวตน</p>
                    <p className="text-sm font-bold text-white truncate">{sold.title}</p>
                    <p className="text-xs text-fuchsia-400 font-semibold">{sold.gameName}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 🟢 PRODUCTS GRID (ปรับ Grid มือถือ) 🟢 */}
        <div id="products" className="mb-20 scroll-mt-24">
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-6 md:mb-8 gap-4 border-b border-gray-800 pb-4">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white flex items-center gap-2 md:gap-3">
              🔥 <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-fuchsia-400 drop-shadow-[0_0_10px_rgba(168,85,247,0.5)]">ไอดีพรีเมียมทั้งหมด</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
            {accounts.length === 0 ? (
              <div className="col-span-full py-16 md:py-20 text-center bg-[#1A1625] rounded-3xl border border-dashed border-gray-700 mx-2 md:mx-0">
                <Gamepad2 className="w-12 h-12 md:w-16 md:h-16 text-gray-600 mx-auto mb-3 md:mb-4" />
                <p className="text-lg md:text-xl text-gray-400 font-semibold">แอดมินกำลังเติมสต็อกสินค้า รอแป๊บนึงนะ!</p>
              </div>
            ) : (
              accounts.map((acc) => (
                <Link href={`/product/${acc.id}`} key={acc.id} className="group relative block rounded-3xl">
                  
                  <div className="absolute -inset-0.5 bg-gradient-to-b from-purple-500 to-fuchsia-500 rounded-3xl blur opacity-0 group-hover:opacity-50 transition duration-500"></div>
                  
                  <div className="relative bg-[#120F1D] rounded-3xl overflow-hidden border border-gray-800 group-hover:border-purple-500/50 flex flex-col h-full z-10 transition-colors">
                    
                    <div className="relative h-44 md:h-48 overflow-hidden bg-[#1A1625]">
                      {acc.imageUrl ? (
                        <img src={acc.imageUrl} alt={acc.title} className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700" />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-gray-600 flex-col">
                          <Gamepad2 className="w-10 h-10 md:w-12 md:h-12 mb-2 opacity-50" />
                          <span className="text-xs md:text-sm font-semibold">ไม่มีรูปภาพ</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#120F1D] via-transparent to-transparent opacity-90" />
                      
                      <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md border border-purple-500/50 px-2 py-1 md:px-3 md:py-1 rounded-lg shadow-[0_0_10px_rgba(168,85,247,0.4)]">
                        <span className="text-[10px] md:text-xs font-bold text-fuchsia-400 uppercase tracking-wider">{acc.gameName}</span>
                      </div>
                    </div>

                    <div className="p-4 md:p-5 flex flex-col flex-grow relative">
                      <h3 className="text-base md:text-lg font-bold text-white mb-2 line-clamp-2 leading-snug group-hover:text-purple-300 transition-colors">
                        {acc.title}
                      </h3>
                      
                      <div className="mt-auto pt-4 flex items-center justify-between border-t border-gray-800">
                        <div className="flex items-center gap-1 text-green-400 bg-green-500/10 px-2 py-1 rounded-md text-[10px] md:text-xs font-bold border border-green-500/20">
                          <ShieldCheck className="w-3 h-3" /> ปลอดภัย
                        </div>
                        <div className="text-right">
                          <span className="text-xl md:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-400 to-purple-400 drop-shadow-[0_0_10px_rgba(217,70,239,0.3)]">
                            ฿{acc.price.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

      </div>

      {/* เพิ่ม CSS เล็กน้อยสำหรับซ่อน Scrollbar ในมือถือ */}
      <style dangerouslySetInnerHTML={{__html: `
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
    </div>
  );
}