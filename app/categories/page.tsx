import prisma from "@/lib/prisma";
import Link from "next/link";
import { Gamepad2, ArrowLeft, ChevronRight, Hash } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  // ดึงข้อมูลเฉพาะไอดีที่ยังไม่ถูกขาย
  const accounts = await prisma.gameAccount.findMany({
    where: { isSold: false },
  });

  // จัดกลุ่มและนับจำนวนไอดีตามชื่อเกม
  const gameStats = accounts.reduce((acc, curr) => {
    acc[curr.gameName] = (acc[curr.gameName] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const categories = Object.entries(gameStats)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count); // เรียงจากเกมที่มีไอดีเยอะสุดไปน้อยสุด

  return (
    <div className="min-h-screen bg-[#0B0914] text-gray-200 font-sans selection:bg-purple-500 selection:text-white pb-20 pt-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <Link href="/" className="inline-flex items-center gap-2 text-purple-400 hover:text-purple-300 font-semibold mb-8 transition-colors bg-purple-500/10 px-4 py-2 rounded-full border border-purple-500/20 w-fit hover:bg-purple-500/20">
          <ArrowLeft className="w-5 h-5" /> กลับหน้าหลักร้านค้า
        </Link>

        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-black text-white mb-4 flex items-center justify-center gap-3">
            <Gamepad2 className="w-10 h-10 text-purple-500" />
            หมวดหมู่เกมทั้งหมด
          </h1>
          <p className="text-gray-400 text-lg">เลือกเกมที่คุณหลงใหล แล้วไปลุยกันเลย!</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.length === 0 ? (
            <div className="col-span-full py-20 text-center bg-[#120F1D] rounded-3xl border border-dashed border-gray-700">
              <Hash className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-xl text-gray-400 font-semibold">ยังไม่มีสินค้าในระบบตอนนี้</p>
            </div>
          ) : (
            categories.map((cat, index) => (
              <Link 
                href={`/?game=${cat.name}`} // สมมติว่าในอนาคตเราจะทำ Filter
                key={index} 
                className="group bg-gradient-to-br from-[#120F1D] to-[#1A1625] rounded-3xl p-6 border border-purple-500/20 hover:border-purple-500/60 shadow-lg hover:shadow-[0_0_30px_rgba(168,85,247,0.2)] transition-all duration-300 relative overflow-hidden flex flex-col justify-between h-48"
              >
                <div className="absolute -right-6 -top-6 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl group-hover:bg-purple-500/20 transition-all"></div>
                
                <div>
                  <h2 className="text-2xl font-black text-white mb-1 group-hover:text-purple-300 transition-colors">
                    {cat.name}
                  </h2>
                  <p className="text-gray-500 text-sm">อัปเดตล่าสุดวันนี้</p>
                </div>

                <div className="flex items-end justify-between mt-auto relative z-10">
                  <div className="bg-purple-500/10 border border-purple-500/30 px-4 py-1.5 rounded-full">
                    <span className="text-purple-400 font-bold">{cat.count} ไอดีพร้อมขาย</span>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-purple-600/20 flex items-center justify-center text-purple-400 group-hover:bg-purple-600 group-hover:text-white transition-colors transform group-hover:scale-110">
                    <ChevronRight className="w-5 h-5" />
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}