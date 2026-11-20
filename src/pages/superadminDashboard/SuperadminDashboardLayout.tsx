import {
  HiOutlineAcademicCap,
  HiOutlineBanknotes,
  HiOutlineClipboardDocumentCheck,
  HiOutlineClipboardDocumentList,
  HiOutlineCog6Tooth,
  HiOutlineCreditCard,
  HiOutlineHome,
  HiOutlineQuestionMarkCircle,
  HiOutlineUsers,
  HiOutlineFunnel,
  HiOutlineTrophy,
} from "react-icons/hi2";
import DashboardLayout, { type NavItem } from "../../components/layout/DashboardLayout";

// AI'siz challenge sinovi (2026-11 — 2026-12): musobaqa, o'quv markazlari, mentor to'lovlari, promokod va postlar
// menyudan yashirilgan — sahifalar to'g'ridan-to'g'ri havola orqali ochilaveradi.
const NAV: NavItem[] = [
  { to: "/superadmin/dashboard", label: "Statistika", icon: HiOutlineHome, end: true },
  { to: "/superadmin/dashboard/challenge", label: "Challenge", icon: HiOutlineTrophy },
  { to: "/superadmin/dashboard/funnel", label: "Voronka", icon: HiOutlineFunnel },
  { to: "/superadmin/dashboard/users", label: "Foydalanuvchilar", icon: HiOutlineUsers },
  { to: "/superadmin/dashboard/mentors", label: "Mentorlar", icon: HiOutlineAcademicCap },
  { to: "/superadmin/dashboard/tasks", label: "Tasklar", icon: HiOutlineClipboardDocumentList },
  { to: "/superadmin/dashboard/submissions", label: "Topshiriqlar", icon: HiOutlineClipboardDocumentCheck },
  { to: "/superadmin/dashboard/payments", label: "To'lovlar", icon: HiOutlineBanknotes },
  { to: "/superadmin/dashboard/plans", label: "Tariflar", icon: HiOutlineCreditCard },
  { to: "/superadmin/dashboard/questions", label: "Test savollari", icon: HiOutlineQuestionMarkCircle },
  { to: "/superadmin/dashboard/settings", label: "Sozlamalar", icon: HiOutlineCog6Tooth },
];

export default function SuperadminDashboardLayout() {
  return <DashboardLayout nav={NAV} title="Superadmin" />;
}
