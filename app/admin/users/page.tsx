import prisma from "@/lib/prisma";
import Link from "next/link";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import { 
  ArrowLeft, 
  Users, 
  ShieldAlert, 
  User as UserIcon, 
  Crown,
  Trash2
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  // 🟢 1. เช็คสิทธิ์: ต้องเป็น Admin ถึงจะเข้าหน้านี้ได้
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "admin") {
    redirect("/");
  }

  const currentUserEmail = session.user?.email;

  // 🟢 2. ดึงข้อมูลผู้ใช้งานทั้งหมดจาก Database
  const allUsers = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
  });

  // 🟢 Server Action: สลับตำแหน่ง (User <-> Admin)
  async function toggleRole(formData: FormData) {
    "use server";
    const id = formData.get("id") as string;
    const currentRole = formData.get("currentRole") as string;
    const userEmail = formData.get("email") as string;

    // ป้องกันไม่ให้ Admin ปลดตำแหน่งตัวเอง (เดี๋ยวเข้าหลังบ้านไม่ได้ 😅)
    if (userEmail === currentUserEmail) return;

    const newRole = currentRole === "admin" ? "user" : "admin";

    await prisma.user.update({
      where: { id },
      data: { role: newRole },
    });

    revalidatePath("/admin/users");
  }

  // 🟢 Server Action: ลบบัญชีผู้ใช้
  async function deleteUser(formData: FormData) {
    "use server";
    const id = formData.get("id") as string;
    const userEmail = formData.get("email") as string;

    // ป้องกันการลบตัวเอง
    if (userEmail === currentUserEmail) return;

    await prisma.user.delete({ where: { id } });
    revalidatePath("/admin/users");
  }

  return (
    <div className="min-h-screen bg-[#0B0914] text-gray-200 font-sans pb-20 pt-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* ส่วนหัว */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link href="/admin" className="inline-flex items-center gap-2 text-gray-400 hover:text-purple-400 font-semibold mb-4 transition-colors">
              <ArrowLeft className="w-5 h-5" /> กลับหน้า Dashboard
            </Link>
            <h1 className="text-3xl font-black text-white flex items-center gap-3">
              <Users className="w-8 h-8 text-blue-500" />
              ระบบจัดการสมาชิก (User Management)
            </h1>
            <p className="text-gray-400 mt-2">ตั้งค่าแอดมิน และจัดการลูกค้าในระบบ</p>
          </div>
        </div>

        {/* ตารางจัดการผู้ใช้ */}
        <div className="bg-[#120F1D] rounded-3xl border border-gray-800 shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#1A1625] text-gray-400 text-sm uppercase tracking-wider">
                  <th className="px-6 py-5 font-semibold">ชื่อ / อีเมล</th>
                  <th className="px-6 py-5 font-semibold">ยอดเงินคงเหลือ</th>
                  <th className="px-6 py-5 font-semibold text-center">สถานะ (Role)</th>
                  <th className="px-6 py-5 font-semibold text-right">จัดการสิทธิ์</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {allUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-[#1A1625]/50 transition-colors group">
                    
                    {/* ข้อมูลทั่วไป */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold shadow-lg ${u.role === 'admin' ? 'bg-gradient-to-br from-red-500 to-orange-500' : 'bg-gradient-to-br from-purple-500 to-blue-500'}`}>
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-white font-bold text-base flex items-center gap-2">
                            {u.name}
                            {u.email === currentUserEmail && (
                              <span className="bg-purple-500/20 text-purple-400 text-[10px] px-2 py-0.5 rounded-full border border-purple-500/30">คุณเอง</span>
                            )}
                          </p>
                          <p className="text-gray-500 text-sm">{u.email}</p>
                        </div>
                      </div>
                    </td>

                    {/* ยอดเงิน */}
                    <td className="px-6 py-4">
                      <span className="text-white font-bold bg-[#1A1625] px-3 py-1.5 rounded-lg border border-gray-700">
                        ฿{u.balance.toLocaleString()}
                      </span>
                    </td>

                    {/* สถานะ Role */}
                    <td className="px-6 py-4 text-center">
                      {u.role === "admin" ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-500/10 text-red-500 border border-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.2)]">
                          <Crown className="w-3.5 h-3.5" /> แอดมิน
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                          <UserIcon className="w-3.5 h-3.5" /> ลูกค้าทั่วไป
                        </span>
                      )}
                    </td>

                    {/* ปุ่มจัดการ */}
                    <td className="px-6 py-4 text-right">
                      {u.email !== currentUserEmail ? (
                        <div className="flex items-center justify-end gap-3">
                          
                          {/* ปุ่มเปลี่ยน Role */}
                          <form action={toggleRole}>
                            <input type="hidden" name="id" value={u.id} />
                            <input type="hidden" name="email" value={u.email} />
                            <input type="hidden" name="currentRole" value={u.role} />
                            
                            {u.role === "admin" ? (
                              <button title="ลดขั้นเป็นลูกค้าธรรมดา" className="flex items-center gap-1 text-xs font-bold bg-gray-800 hover:bg-gray-700 text-gray-300 px-3 py-2 rounded-lg transition-colors border border-gray-600">
                                ปลดแอดมิน
                              </button>
                            ) : (
                              <button title="ตั้งให้เป็นแอดมิน" className="flex items-center gap-1 text-xs font-bold bg-red-500/20 hover:bg-red-500 text-red-400 hover:text-white px-3 py-2 rounded-lg transition-colors border border-red-500/30">
                                <ShieldAlert className="w-3.5 h-3.5" /> ตั้งแอดมิน
                              </button>
                            )}
                          </form>

                          {/* ปุ่มลบ User (ออฟชั่นเสริม) */}
                          <form action={deleteUser}>
                            <input type="hidden" name="id" value={u.id} />
                            <input type="hidden" name="email" value={u.email} />
                            <button title="ลบบัญชีนี้ทิ้ง" className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </form>

                        </div>
                      ) : (
                        <span className="text-xs text-gray-600 italic">ไม่สามารถแก้สิทธิ์ตัวเองได้</span>
                      )}
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}