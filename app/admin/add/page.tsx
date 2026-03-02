import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import { Gamepad2, PlusCircle, ArrowLeft, Save, Image as ImageIcon, Lock, User, Tag, FileText, DollarSign } from "lucide-react";

// 🟢 เปลี่ยนฟังก์ชันหลักให้เป็น async เพื่อให้รองรับการเช็ค Session
export default async function AdminPage() {
  
  // 🟢 เพิ่มโค้ดเช็คสถานะแอดมินตรงนี้ (ป้องกันคนธรรมดาแอบเข้าหน้าเพิ่มสินค้า)
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "admin") {
    redirect("/"); // ถ้าไม่ได้ล็อกอิน หรือไม่ใช่แอดมิน ให้เตะกลับหน้าแรกทันที
  }

  // 🟢 Server Action: ฟังก์ชันนี้จะทำงานบน Server เมื่อกดปุ่ม "บันทึกข้อมูล"
  async function addProduct(formData: FormData) {
    "use server"; // บังคับให้โค้ดส่วนนี้รันบน Server เท่านั้น เพื่อความปลอดภัย

    // 1. ดึงข้อมูลจากฟอร์ม
    const gameName = formData.get("gameName") as string;
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const price = parseFloat(formData.get("price") as string);
    const username = formData.get("username") as string;
    const password = formData.get("password") as string;
    const imageUrl = formData.get("imageUrl") as string;

    // 2. บันทึกลง Database ผ่าน Prisma
    await prisma.gameAccount.create({
      data: {
        gameName,
        title,
        description,
        price,
        username,
        password,
        imageUrl: imageUrl || null, // ถ้าไม่ใส่รูปให้เป็น null
      },
    });

    // 3. สั่งให้ Next.js เคลียร์ Cache หน้าแรก เพื่อให้โชว์สินค้าใหม่ทันที
    revalidatePath("/");
    
    // 4. เด้งกลับไปหน้าแรก
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-[#0B0914] text-gray-200 font-sans pb-20 pt-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* ส่วนหัว */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link href="/admin" className="inline-flex items-center gap-2 text-gray-400 hover:text-purple-400 font-semibold mb-4 transition-colors">
              <ArrowLeft className="w-5 h-5" /> กลับหน้า Dashboard
            </Link>
            <h1 className="text-3xl font-black text-white flex items-center gap-3">
              <PlusCircle className="w-8 h-8 text-fuchsia-500" />
              เพิ่มสินค้าใหม่ (Admin)
            </h1>
          </div>
        </div>

        {/* ฟอร์มกรอกข้อมูล */}
        <div className="bg-[#120F1D] rounded-3xl border border-purple-500/20 shadow-[0_0_30px_rgba(168,85,247,0.05)] p-8 md:p-10">
          <form action={addProduct} className="space-y-6">
            
            {/* โซนที่ 1: ข้อมูลทั่วไปที่ลูกค้าเห็น */}
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-purple-400 border-b border-purple-500/20 pb-2 flex items-center gap-2">
                <FileText className="w-5 h-5" /> ข้อมูลที่แสดงหน้าร้าน
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2 flex items-center gap-2">
                    <Gamepad2 className="w-4 h-4" /> ชื่อเกม (เช่น Valorant)
                  </label>
                  <input required type="text" name="gameName" placeholder="เช่น RoV, Genshin Impact" className="w-full bg-[#1A1625] border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2 flex items-center gap-2">
                    <DollarSign className="w-4 h-4" /> ราคา (บาท)
                  </label>
                  <input required type="number" name="price" min="0" placeholder="เช่น 1500" className="w-full bg-[#1A1625] border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2 flex items-center gap-2">
                  <Tag className="w-4 h-4" /> หัวข้อโพสต์ขาย (Title)
                </label>
                <input required type="text" name="title" placeholder="เช่น ไอดีแร็งค์ Diamond สกินแรร์" className="w-full bg-[#1A1625] border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2 flex items-center gap-2">
                  <FileText className="w-4 h-4" /> รายละเอียดเพิ่มเติม
                </label>
                <textarea rows={4} name="description" placeholder="พิมพ์รายละเอียดไอดี สกินที่มี หรือคำอธิบายเพิ่มเติม..." className="w-full bg-[#1A1625] border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"></textarea>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2 flex items-center gap-2">
                  <ImageIcon className="w-4 h-4" /> ลิงก์รูปภาพปก (URL)
                </label>
                <input type="url" name="imageUrl" placeholder="เช่น https://example.com/image.jpg (ใส่หรือไม่ใส่ก็ได้)" className="w-full bg-[#1A1625] border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all" />
              </div>
            </div>

            {/* โซนที่ 2: ข้อมูลลับ (ส่งให้ลูกค้าตอนจ่ายเงินเสร็จ) */}
            <div className="space-y-6 pt-6">
              <h2 className="text-xl font-bold text-fuchsia-400 border-b border-fuchsia-500/20 pb-2 flex items-center gap-2">
                <Lock className="w-5 h-5" /> ข้อมูลลับ (จัดส่งอัตโนมัติ)
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2 flex items-center gap-2">
                    <User className="w-4 h-4" /> Username / ID เกม
                  </label>
                  <input required type="text" name="username" placeholder="ไอดีสำหรับล็อกอิน" className="w-full bg-[#1A1625] border border-fuchsia-900/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-fuchsia-500 focus:ring-1 focus:ring-fuchsia-500 transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2 flex items-center gap-2">
                    <Lock className="w-4 h-4" /> Password เกม
                  </label>
                  <input required type="text" name="password" placeholder="รหัสผ่าน" className="w-full bg-[#1A1625] border border-fuchsia-900/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-fuchsia-500 focus:ring-1 focus:ring-fuchsia-500 transition-all" />
                </div>
              </div>
              <p className="text-xs text-gray-500 flex items-center gap-1">
                * ข้อมูลในส่วนนี้จะถูกซ่อนไว้ และแสดงให้ลูกค้าเห็นเมื่อสถานะการชำระเงินเสร็จสมบูรณ์เท่านั้น
              </p>
            </div>

            {/* ปุ่ม Submit */}
            <div className="pt-8">
              <button 
                type="submit" 
                className="w-full bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 text-white font-bold py-4 rounded-xl shadow-[0_0_20px_rgba(168,85,247,0.4)] transition-all transform hover:-translate-y-1 flex items-center justify-center gap-2 text-lg"
              >
                <Save className="w-6 h-6" /> บันทึกสินค้าลงร้านค้า
              </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
}