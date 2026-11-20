import { useEffect, useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { authApi, oauthStartUrl } from "../../api/api";
import { anonId, readTryReturn, source, track } from "../../lib/track";

/**
 * Serverda Google sozlanganmi — sahifalar orasida bir marta so'raladi.
 *  - true  → tugma ko'rinadi
 *  - false → server aniq "sozlanmagan" dedi (GOOGLE_CLIENT_ID/SECRET yo'q) — tugma yashiriladi
 *  - so'rov xato bersa (server uyg'onyapti, tarmoq) — tugma baribir ko'rinadi:
 *    bosilganda server o'zi tekshiradi va kerak bo'lsa tushunarli xato bilan qaytaradi.
 */
let cached: boolean | null = null;

/** "Google bilan davom etish". Kirish va ro'yxatdan o'tish bir xil: akkaunt bo'lmasa yaratiladi. */
export default function SocialAuth({ returnTo }: { returnTo?: string | null }) {
  const [enabled, setEnabled] = useState<boolean>(cached ?? true);
  const [going, setGoing] = useState(false);

  useEffect(() => {
    if (cached !== null) return;
    authApi
      .oauthProviders()
      .then((list) => {
        cached = Array.isArray(list) ? list.includes("google") : true;
        setEnabled(cached);
      })
      .catch(() => undefined);
  }, []);

  if (!enabled) {
    if (import.meta.env.DEV) {
      return (
        <p className="rounded-xl border border-dashed border-line px-3 py-2 text-[12px] text-muted">
          Dev: "Google bilan kirish" yashirin — backend .env ga GOOGLE_CLIENT_ID va GOOGLE_CLIENT_SECRET qo'shing.
        </p>
      );
    }
    return null;
  }

  const go = () => {
    setGoing(true);
    track("register_google");
    // Ro'yxatdan o'tmasdan sinab ko'rilgan task bo'lsa — kirgandan keyin o'sha taskka qaytamiz
    const tried = readTryReturn();
    window.location.assign(
      oauthStartUrl("google", {
        source: source(),
        anonId: anonId(),
        returnTo: tried ? `/dashboard/tasks/${tried.taskId}` : returnTo,
      })
    );
  };

  return (
    <div className="flex flex-col gap-2.5">
      <button
        type="button"
        onClick={go}
        disabled={going}
        className="w-full h-12 rounded-full border border-line bg-surface hover:border-ink text-[15px] font-semibold text-ink flex items-center justify-center gap-2.5 cursor-pointer transition-colors disabled:opacity-60"
      >
        <FcGoogle size={20} aria-hidden />
        {going ? "Google'ga yo'naltirilmoqda..." : "Google bilan davom etish"}
      </button>
      <div className="flex items-center gap-3 my-1 text-[13px] text-muted" aria-hidden>
        <span className="h-px flex-1 bg-line" />
        yoki telefon raqam bilan
        <span className="h-px flex-1 bg-line" />
      </div>
    </div>
  );
}
