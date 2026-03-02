import Link from "next/link";
import { ArrowLeft, Star, MessageSquare, ThumbsUp, CheckCircle2 } from "lucide-react";

export default function ReviewsPage() {
  // ข้อมูลจำลอง (Mock Data) สำหรับรีวิว
  const mockReviews = [
    { id: 1, name: "TC_Gamerz", text: "ร้านนี้ของแท้ครับ ได้รหัสไวมาก ไม่ถึง 1 นาทีเอาไปล็อกอินเล่นได้เลย สกินตรงปก 100%", rating: 5, date: "2 วันที่แล้ว" },
    { id: 2, name: "MooYong99", text: "บริการดีเยี่ยม แอดมินตอบไว ไอดีสะอาดปลอดภัย ซื้อมา 3 ไอดีแล้วไม่เคยมีปัญหาเลยครับ", rating: 5, date: "1 สัปดาห์ที่แล้ว" },
    { id: 3, name: "Slayer_X", text: "ราคาดีกว่าร้านอื่น คุ้มค่ามากครับ มีโชว์สถานะชัดเจน", rating: 4, date: "2 สัปดาห์ที่แล้ว" },
    { id: 4, name: "NongNat_P", text: "ตอนแรกกลัวโดนโกง แต่เห็นระบบชำระเงินแล้วมั่นใจขึ้นเยอะ พอจ่ายปุ๊บรับรหัสปั๊บ สุดยอด!", rating: 5, date: "1 เดือนที่แล้ว" },
  ];

  return (
    <div className="min-h-screen bg-[#0B0914] text-gray-200 font-sans selection:bg-fuchsia-500 selection:text-white pb-20 pt-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <Link href="/" className="inline-flex items-center gap-2 text-fuchsia-400 hover:text-fuchsia-300 font-semibold mb-8 transition-colors bg-fuchsia-500/10 px-4 py-2 rounded-full border border-fuchsia-500/20 w-fit hover:bg-fuchsia-500/20">
          <ArrowLeft className="w-5 h-5" /> กลับหน้าหลักร้านค้า
        </Link>

        {/* Header สรุปคะแนน */}
        <div className="bg-[#120F1D] rounded-3xl border border-fuchsia-500/30 p-8 md:p-12 mb-12 shadow-[0_0_40px_rgba(217,70,239,0.1)] flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <h1 className="text-4xl md:text-5xl font-black text-white mb-2 flex items-center gap-3">
              <MessageSquare className="w-10 h-10 text-fuchsia-500" />
              เสียงยืนยันจากลูกค้า
            </h1>
            <p className="text-gray-400">รีวิวจากผู้ใช้งานจริง การันตีความปลอดภัยและรวดเร็ว</p>
          </div>
          
          <div className="flex flex-col items-center justify-center bg-[#1A1625] px-10 py-6 rounded-2xl border border-gray-800">
            <span className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-400 to-purple-400 mb-2">4.9</span>
            <div className="flex text-yellow-400 mb-2">
              {[1, 2, 3, 4, 5].map((s) => <Star key={s} className="w-6 h-6 fill-current" />)}
            </div>
            <span className="text-sm text-gray-500 font-semibold">จากลูกค้ากว่า 500+ ท่าน</span>
          </div>
        </div>

        {/* Grid แสดงการ์ดรีวิว */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {mockReviews.map((review) => (
            <div key={review.id} className="bg-gradient-to-br from-[#120F1D] to-[#1A1625] rounded-3xl p-6 md:p-8 border border-gray-800 hover:border-fuchsia-500/50 transition-colors shadow-lg relative">
              
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-fuchsia-500 to-purple-600 flex items-center justify-center text-white font-black text-lg shadow-[0_0_15px_rgba(217,70,239,0.4)]">
                    {review.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-white font-bold flex items-center gap-1">
                      {review.name} <CheckCircle2 className="w-4 h-4 text-green-500" />
                    </h3>
                    <p className="text-xs text-gray-500">{review.date}</p>
                  </div>
                </div>
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-4 h-4 ${i < review.rating ? "fill-current" : "text-gray-600"}`} />
                  ))}
                </div>
              </div>

              <p className="text-gray-300 leading-relaxed">"{review.text}"</p>
              
              <div className="mt-6 flex items-center gap-2 text-sm text-gray-500">
                <button className="flex items-center gap-1 hover:text-fuchsia-400 transition-colors">
                  <ThumbsUp className="w-4 h-4" /> มีประโยชน์
                </button>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}