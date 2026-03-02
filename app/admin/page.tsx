import prisma from "@/lib/prisma";
import Link from "next/link";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import { 
  LayoutDashboard, 
  PackagePlus, 
  Wallet, 
  Gamepad2, 
  ShoppingCart, 
  Trash2, 
  Edit, 
  Search,
  ArrowLeft,
  Activity,
  Users,
  PieChart
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  // 🟢 เพิ่มโค้ดเช็คสถานะแอดมินตรงนี้
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "admin") {
    redirect("/"); // ถ้าไม่ได้ล็อกอิน หรือไม่ใช่แอดมิน ให้เตะกลับหน้าแรกทันที
  }

  // 1. ดึงข้อมูล Database
  const accounts = await prisma.gameAccount.findMany({
    orderBy: { createdAt: "desc" },
  });

  // 2. คำนวณสถิติต่างๆ
  const totalProducts = accounts.length;
  const soldProducts = accounts.filter(acc => acc.isSold).length;
  const availableProducts = accounts.filter(acc => !acc.isSold).length;
  const totalRevenue = accounts
    .filter(acc => acc.isSold)
    .reduce((sum, acc) => sum + acc.price, 0);

  // 3. จัดกลุ่มเกมว่ามีเกมอะไรบ้าง และมีกี่ไอดี (Game Categories)
  const gameStats = accounts.reduce((acc, curr) => {
    acc[curr.gameName] = (acc[curr.gameName] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  // แปลง Object ให้เป็น Array เพื่อเอาไปลูป (เรียงจากเกมที่มีไอดีเยอะสุดไปน้อยสุด)
  const gameCategories = Object.entries(gameStats)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  // 4. ข้อมูลจำลอง: แอดมินออนไลน์ (Mock Data)
  const onlineAdmins = [
    { id: 1, name: "TC-Master", role: "Super Admin", status: "online", avatarColor: "bg-purple-500" },
    { id: 2, name: "Mod_Tony", role: "Moderator", status: "online", avatarColor: "bg-blue-500" },
    { id: 3, name: "Staff_Z", role: "Support", status: "away", avatarColor: "bg-yellow-500" },
  ];

  // 🔴 Server Action: สำหรับลบสินค้า
  async function deleteProduct(formData: FormData) {
    "use server";
    const id = formData.get("id") as string;
    await prisma.gameAccount.delete({ where: { id } });
    revalidatePath("/admin");
    revalidatePath("/");
  }

  // 🔴 Server Action: จำลองคนซื้อ
  async function markAsSold(formData: FormData) {
    "use server";
    const id = formData.get("id") as string;
    await prisma.gameAccount.update({
      where: { id },
      data: { isSold: true },
    });
    revalidatePath("/admin");
    revalidatePath("/");
  }

  return (
    <div className="min-h-screen bg-[#0B0914] text-gray-200 font-sans selection:bg-purple-500 selection:text-white pb-20">
      
      {/* 🔴 แถบเมนูด้านบน (Admin Navbar) */}
      <nav className="sticky top-0 z-50 w-full backdrop-blur-md bg-[#120F1D]/90 border-b border-purple-500/20 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-3">
              <div className="bg-red-500/20 p-2 rounded-xl border border-red-500/50">
                <Activity className="w-6 h-6 text-red-500 animate-pulse" />
              </div>
              <div>
                <span className="text-xl font-black text-white tracking-widest">ADMIN<span className="text-purple-500">PANEL</span></span>
                <p className="text-[10px] text-gray-400 uppercase tracking-widest">Command Center</p>
              </div>
            </div>
            <Link href="/" className="text-gray-400 hover:text-purple-400 font-semibold transition-colors flex items-center gap-2 text-sm bg-[#1A1625] px-4 py-2 rounded-lg border border-gray-800 hover:border-purple-500/50">
              <ArrowLeft className="w-4 h-4" /> ดูหน้าร้าน
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <h1 className="text-3xl font-black text-white flex items-center gap-3">
            <LayoutDashboard className="w-8 h-8 text-purple-500" />
            ภาพรวมระบบ (Dashboard)
          </h1>
          
          {/* 🟢 กลุ่มปุ่ม Action (เพิ่มปุ่มจัดการแอดมินตรงนี้) */}
          <div className="flex items-center gap-3">
            <Link 
              href="/admin/users" 
              className="bg-[#1A1625] hover:bg-blue-500/20 border border-gray-700 hover:border-blue-500/50 text-blue-400 px-5 py-3 rounded-xl font-bold transition-all flex items-center gap-2"
            >
              <Users className="w-5 h-5" /> จัดการแอดมิน
            </Link>
            <Link 
              href="/admin/add" 
              className="bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 text-white px-5 py-3 rounded-xl font-bold shadow-[0_0_20px_rgba(168,85,247,0.4)] transition-all flex items-center gap-2"
            >
              <PackagePlus className="w-5 h-5" /> เพิ่มสินค้าใหม่
            </Link>
          </div>
        </div>

        {/* 🔴 โซนที่ 1: กล่องสถิติยอดขายและสต็อก (Stat Cards) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Card 1: รายได้ */}
          <div className="bg-gradient-to-br from-[#120F1D] to-[#1A1625] p-6 rounded-2xl border border-green-500/20 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
            <p className="text-gray-400 text-sm font-semibold mb-1">ยอดขายรวม (บาท)</p>
            <div className="flex items-end justify-between">
              <h3 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-400">
                ฿{totalRevenue.toLocaleString()}
              </h3>
              <Wallet className="w-8 h-8 text-green-500/50 mb-1" />
            </div>
          </div>

          {/* Card 2: สต็อกพร้อมขาย */}
          <div className="bg-gradient-to-br from-[#120F1D] to-[#1A1625] p-6 rounded-2xl border border-blue-500/20 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
            <p className="text-gray-400 text-sm font-semibold mb-1">มีในสต็อกพร้อมขาย</p>
            <div className="flex items-end justify-between">
              <h3 className="text-4xl font-black text-white">{availableProducts} <span className="text-lg text-gray-500">ชิ้น</span></h3>
              <Gamepad2 className="w-8 h-8 text-blue-500/50 mb-1" />
            </div>
          </div>

          {/* Card 3: สินค้าทั้งหมด */}
          <div className="bg-gradient-to-br from-[#120F1D] to-[#1A1625] p-6 rounded-2xl border border-purple-500/20 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
            <p className="text-gray-400 text-sm font-semibold mb-1">สินค้าทั้งหมดในระบบ</p>
            <div className="flex items-end justify-between">
              <h3 className="text-4xl font-black text-white">{totalProducts} <span className="text-lg text-gray-500">ชิ้น</span></h3>
              <PackagePlus className="w-8 h-8 text-purple-500/50 mb-1" />
            </div>
          </div>

          {/* Card 4: ขายออกไปแล้ว */}
          <div className="bg-gradient-to-br from-[#120F1D] to-[#1A1625] p-6 rounded-2xl border border-fuchsia-500/20 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-fuchsia-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
            <p className="text-gray-400 text-sm font-semibold mb-1">ขายออกไปแล้ว</p>
            <div className="flex items-end justify-between">
              <h3 className="text-4xl font-black text-white">{soldProducts} <span className="text-lg text-gray-500">ชิ้น</span></h3>
              <ShoppingCart className="w-8 h-8 text-fuchsia-500/50 mb-1" />
            </div>
          </div>
        </div>

        {/* 🔴 โซนที่ 2: กราฟิกสัดส่วนเกม & แอดมินออนไลน์ */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
          
          {/* ซ้าย: หมวดหมู่เกมที่มีในร้าน */}
          <div className="lg:col-span-2 bg-[#120F1D] p-6 rounded-2xl border border-gray-800 shadow-xl">
            <div className="flex items-center gap-2 mb-6 border-b border-gray-800 pb-4">
              <PieChart className="w-6 h-6 text-purple-400" />
              <h2 className="text-xl font-bold text-white">หมวดหมู่เกมในระบบ (แบ่งประเภท)</h2>
            </div>
            
            {gameCategories.length === 0 ? (
              <p className="text-gray-500 text-center py-10">ยังไม่มีข้อมูลเกม</p>
            ) : (
              <div className="space-y-4">
                {gameCategories.map((game, index) => {
                  // คำนวณเปอร์เซ็นต์ความยาวของแถบสี (Bar)
                  const percentage = Math.round((game.count / totalProducts) * 100);
                  return (
                    <div key={index}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-bold text-gray-300">{game.name}</span>
                        <span className="text-purple-400 font-bold">{game.count} ไอดี ({percentage}%)</span>
                      </div>
                      <div className="w-full bg-[#1A1625] rounded-full h-2.5">
                        <div 
                          className="bg-gradient-to-r from-purple-500 to-fuchsia-500 h-2.5 rounded-full" 
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* ขวา: แอดมินที่กำลังออนไลน์ */}
          <div className="bg-[#120F1D] p-6 rounded-2xl border border-gray-800 shadow-xl">
            <div className="flex items-center gap-2 mb-6 border-b border-gray-800 pb-4">
              <Users className="w-6 h-6 text-blue-400" />
              <h2 className="text-xl font-bold text-white">แอดมินออนไลน์</h2>
              <span className="ml-auto bg-green-500/20 text-green-400 text-xs font-bold px-2 py-1 rounded-full border border-green-500/30">
                {onlineAdmins.filter(a => a.status === 'online').length} Online
              </span>
            </div>

            <div className="space-y-4">
              {onlineAdmins.map((admin) => (
                <div key={admin.id} className="flex items-center gap-4 bg-[#1A1625] p-3 rounded-xl border border-gray-800">
                  <div className="relative">
                    {/* รูปโปรไฟล์จำลอง */}
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${admin.avatarColor}`}>
                      {admin.name.charAt(0)}
                    </div>
                    {/* จุดสีบอกสถานะ */}
                    <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#1A1625] ${admin.status === 'online' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.8)]' : 'bg-yellow-500'}`}></div>
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-bold text-white leading-none">{admin.name}</h4>
                    <span className="text-xs text-gray-500">{admin.role}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 🔴 โซนที่ 3: ตารางจัดการสินค้า (Data Table) */}
        <div className="bg-[#120F1D] rounded-2xl border border-gray-800 shadow-xl overflow-hidden">
          <div className="p-6 border-b border-gray-800 flex flex-col sm:flex-row justify-between items-center gap-4">
            <h2 className="text-xl font-bold text-white">รายการสินค้าทั้งหมด</h2>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input 
                type="text" 
                placeholder="ค้นหาสินค้า..." 
                className="w-full bg-[#1A1625] border border-gray-700 rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-purple-500 transition-colors"
              />
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#1A1625] text-gray-400 text-xs uppercase tracking-wider">
                  <th className="px-6 py-4 font-semibold">เกม / หัวข้อ</th>
                  <th className="px-6 py-4 font-semibold">ราคา</th>
                  <th className="px-6 py-4 font-semibold">ข้อมูลล็อกอิน</th>
                  <th className="px-6 py-4 font-semibold text-center">สถานะ</th>
                  <th className="px-6 py-4 font-semibold text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {accounts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-center text-gray-500">
                      ยังไม่มีข้อมูลสินค้าในระบบ
                    </td>
                  </tr>
                ) : (
                  accounts.map((acc) => (
                    <tr key={acc.id} className="hover:bg-[#1A1625]/50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-xs text-purple-400 font-bold mb-1">{acc.gameName}</span>
                          <span className="text-sm text-white font-medium line-clamp-1">{acc.title}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-bold text-white">฿{acc.price.toLocaleString()}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col text-xs text-gray-500">
                          <span>User: <span className="text-gray-300">{acc.username}</span></span>
                          <span className="blur-[3px] group-hover:blur-none transition-all cursor-pointer">Pass: {acc.password}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        {acc.isSold ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-500/10 text-red-500 border border-red-500/20">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500 shadow-[0_0_5px_red]"></span> ขายแล้ว
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-green-500/10 text-green-500 border border-green-500/20">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_5px_lime]"></span> ว่าง
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {/* ปุ่มจำลองขายออก (ใช้เทสต์ระบบ) */}
                          {!acc.isSold && (
                            <form action={markAsSold}>
                              <input type="hidden" name="id" value={acc.id} />
                              <button title="จำลองว่ามีคนซื้อ" className="p-2 text-gray-400 hover:text-blue-400 hover:bg-blue-400/10 rounded-lg transition-colors">
                                <ShoppingCart className="w-4 h-4" />
                              </button>
                            </form>
                          )}
                          
                          <button title="แก้ไข (ยังไม่เปิดใช้งาน)" className="p-2 text-gray-400 hover:text-yellow-400 hover:bg-yellow-400/10 rounded-lg transition-colors cursor-not-allowed">
                            <Edit className="w-4 h-4" />
                          </button>

                          {/* ปุ่มลบ (เอา onClick ออกแล้วเพื่อแก้ Error) */}
                          <form action={deleteProduct}>
                            <input type="hidden" name="id" value={acc.id} />
                            <button title="ลบทิ้งทันที" className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </form>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}