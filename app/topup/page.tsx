import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import Link from "next/link";
import { Wallet, QrCode, ArrowLeft, ShieldCheck, Upload, AlertCircle, CheckCircle2 } from "lucide-react";

export default async function TopupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; success?: string; amount?: string }>;
}) {
  const resolvedParams = await searchParams;
  const errorMsg = resolvedParams.error;
  const isSuccess = resolvedParams.success === "true";
  const successAmount = resolvedParams.amount;

  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const userEmail = session.user?.email as string;
  const dbUser = await prisma.user.findUnique({ where: { email: userEmail } });

  // 🟢 Server Action: ระบบตรวจสลิปของจริง!
  async function processSlipVerification(formData: FormData) {
    "use server";
    try {
      // 1. รับไฟล์รูปสลิปที่อัปโหลดมา
      const file = formData.get("slipImage") as File;
      if (!file || file.size === 0) {
        redirect("/topup?error=กรุณาแนบรูปสลิป");
      }

      // 2. แปลงไฟล์รูปภาพเป็น Base64 เพื่อเตรียมส่งให้ API
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const base64Image = buffer.toString("base64");

      // 3. ส่งข้อมูลไปให้ API ตรวจสอบ (ในตัวอย่างนี้คือ EasySlip API)
      // *หมายเหตุ: หากใช้ SlipOK URL และ Response จะเปลี่ยนไปนิดหน่อย สามารถดูได้ตาม Document ของเว็บนั้นๆ
      const response = await fetch("https://developer.easyslip.com/api/v1/verify", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.EASYSLIP_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ image: base64Image }),
      });

      const data = await response.json();

      // 4. เช็คว่าสลิปถูกต้องตามกฎของธนาคารไหม
      if (data.status !== 200) {
        redirect("/topup?error=สลิปไม่ถูกต้อง หรืออ่าน QR Code ไม่ได้");
      }

      const slipData = data.data; // ข้อมูลที่แกะได้จากสลิป
      const slipAmount = slipData.amount.amount; // จำนวนเงินในสลิป
      const slipRef = slipData.transRef; // รหัสอ้างอิงสลิป (ต้องไม่ซ้ำ)

      // 5. ป้องกันการโกง: เช็คว่าโอนเข้าบัญชีแอดมินจริงๆ ไหม (เปลี่ยนเบอร์ให้ตรงกับพร้อมเพย์คุณ)
      // if (slipData.receiver.account.name !== "ชื่อบัญชีของคุณ") {
      //   redirect("/topup?error=สลิปนี้ไม่ได้โอนเข้าบัญชีของร้านค้า");
      // }

      // 6. เช็คว่าสลิปนี้เคยถูกเติมมาแล้วหรือยัง (เช็คซ้ำใน Database)
      const existingSlip = await prisma.topupHistory.findUnique({
        where: { slipRef: slipRef },
      });

      if (existingSlip) {
        redirect("/topup?error=สลิปนี้ถูกใช้งานไปแล้ว ไม่สามารถเติมซ้ำได้!");
      }

      // 7. ✅ ผ่านทุกด่าน! ทำการเพิ่มเงินให้ลูกค้า และบันทึกประวัติสลิป
      await prisma.$transaction([
        prisma.user.update({
          where: { email: userEmail },
          data: { balance: { increment: slipAmount } },
        }),
        prisma.topupHistory.create({
          data: {
            userId: dbUser!.id,
            amount: slipAmount,
            slipRef: slipRef,
          },
        }),
      ]);

      revalidatePath("/profile");
      revalidatePath("/");
      redirect(`/topup?success=true&amount=${slipAmount}`);

    } catch (err) {
      // จับ Error เผื่อ API ล่ม
      console.error(err);
      redirect("/topup?error=เกิดข้อผิดพลาดในการตรวจสอบสลิป");
    }
  }

  return (
    <div className="min-h-screen bg-[#0B0914] text-gray-200 font-sans pb-20 pt-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <Link href="/" className="inline-flex items-center gap-2 text-purple-400 hover:text-purple-300 font-semibold mb-8 transition-colors bg-purple-500/10 px-4 py-2 rounded-full border border-purple-500/20 w-fit">
          <ArrowLeft className="w-5 h-5" /> กลับหน้าร้าน
        </Link>

        {/* 🟢 แจ้งเตือน Error (สีแดง) */}
        {errorMsg && (
          <div className="mb-8 bg-red-500/10 border border-red-500/50 p-4 rounded-2xl flex items-center gap-3 shadow-[0_0_20px_rgba(239,68,68,0.2)]">
            <AlertCircle className="w-6 h-6 text-red-500" />
            <div>
              <h3 className="text-red-500 font-bold">ทำรายการไม่สำเร็จ!</h3>
              <p className="text-sm text-red-400">{errorMsg}</p>
            </div>
          </div>
        )}

        {/* 🟢 แจ้งเตือน สำเร็จ (สีเขียว) */}
        {isSuccess && (
          <div className="mb-8 bg-green-500/10 border border-green-500/50 p-4 rounded-2xl flex items-center gap-3 shadow-[0_0_20px_rgba(34,197,94,0.2)]">
            <CheckCircle2 className="w-6 h-6 text-green-500" />
            <div>
              <h3 className="text-green-500 font-bold">ยอดเงินเข้าแล้ว!</h3>
              <p className="text-sm text-green-400">ระบบตรวจสอบสลิปสำเร็จ เติมเงิน ฿{successAmount} ให้คุณเรียบร้อยแล้ว</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* ฝั่งซ้าย: โชว์ QR Code รับเงิน */}
          <div className="bg-[#120F1D] rounded-3xl p-8 border border-gray-800 shadow-xl flex flex-col items-center text-center">
            <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
              <QrCode className="w-6 h-6 text-fuchsia-400" /> สแกนเพื่อโอนเงิน
            </h2>
            <p className="text-gray-400 text-sm mb-6">โอนเงินด้วยแอปธนาคารใดก็ได้ (พร้อมเพย์)</p>
            
            {/* 🟢 กล่อง QR Code (คุณสามารถเอารูป QR Code ของคุณมาใส่แทน DIV นี้ได้เลย) */}
            <div className="w-48 h-48 bg-white p-2 rounded-2xl mb-6 shadow-[0_0_30px_rgba(217,70,239,0.2)] flex items-center justify-center">
               {/* 🔽 เปลี่ยน <img src="ลิงก์รูป_QR_พร้อมเพย์_คุณ" /> ตรงนี้นะครับ */}
               <img src="https://img5.pic.in.th/file/secure-sv1/605855459_2042002679977112_191876752802189885_n.jpg" alt="PromptPay QR" className="w-full h-full object-contain" />
            </div>

            <div className="bg-[#1A1625] w-full p-4 rounded-xl border border-gray-700">
              <p className="text-gray-400 text-xs mb-1">ชื่อบัญชีรับเงิน</p>
              <p className="text-white font-bold text-lg">นาย ณัฐชกรณ์ ทองเต็ม (ธนาคารกสิกรไทย)</p>
              <p className="text-fuchsia-400 font-mono mt-1">140-879-8066</p>
            </div>
          </div>

          {/* ฝั่งขวา: ฟอร์มอัปโหลดสลิป & ยอดเงิน */}
          <div className="flex flex-col gap-6">
            
            {/* โชว์ยอดเงินล่าสุด */}
            <div className="bg-gradient-to-br from-purple-600 to-fuchsia-600 rounded-3xl p-6 shadow-[0_0_30px_rgba(168,85,247,0.3)] relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
              <div className="relative z-10 flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm mb-1 font-medium">ยอดเงินคงเหลือของคุณ</p>
                  <h1 className="text-4xl font-black text-white">฿{dbUser?.balance.toLocaleString()}</h1>
                </div>
                <Wallet className="w-10 h-10 text-white/80" />
              </div>
            </div>

            {/* ฟอร์มอัปโหลดสลิป */}
            <div className="bg-[#120F1D] rounded-3xl p-6 border border-gray-800 shadow-xl flex-1">
              <h2 className="text-lg font-bold text-white mb-4 border-b border-gray-800 pb-4 flex items-center gap-2">
                <Upload className="w-5 h-5 text-blue-400" /> อัปโหลดสลิปโอนเงิน
              </h2>
              
              <form action={processSlipVerification} className="flex flex-col h-full">
                
                {/* ช่องแนบไฟล์ */}
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-600 hover:border-purple-500 hover:bg-purple-500/5 rounded-2xl cursor-pointer transition-colors mb-6">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <Upload className="w-8 h-8 text-gray-400 mb-2" />
                    <p className="text-sm text-gray-400 font-semibold">คลิกเพื่อเลือกไฟล์รูปภาพสลิป</p>
                    <p className="text-xs text-gray-500 mt-1">รองรับ JPG, PNG</p>
                  </div>
                  <input required type="file" name="slipImage" accept="image/jpeg, image/png" className="hidden" />
                </label>

                <div className="flex items-start gap-2 text-xs text-gray-500 mb-6">
                  <ShieldCheck className="w-4 h-4 text-green-500 flex-shrink-0" />
                  <p>ระบบจะทำการอ่าน QR Code บนสลิปและปรับยอดเงินอัตโนมัติ ห้ามดัดแปลงรูปภาพเด็ดขาด!</p>
                </div>

                <button type="submit" className="mt-auto w-full bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 text-white font-black text-lg py-4 rounded-xl shadow-[0_0_20px_rgba(168,85,247,0.4)] transition-all transform hover:-translate-y-1">
                  ตรวจสอบสลิป & เติมเงิน
                </button>

              </form>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}