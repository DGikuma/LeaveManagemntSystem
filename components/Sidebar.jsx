import Link from "next/link";
import { useRouter } from "next/router";

export default function Sidebar({ user }) {
  const router = useRouter();

  const links = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/apply-leave", label: "Apply Leave" },
    { href: "/admin", label: "Admin Panel" },
    { href: "/leave-request", label: "Leave Request" },
    { href: "/registers", label: "Register User" },
    { href: "/supervisor-dashboard", label: "Supervisor Dashboard" },
    { href: "/supervisor-leave-request", label: "Supervisor Leave Request" },
    { href: "/user-dashboard", label: "User Dashboard" },
    { href: "/withdraw-leave", label: "Withdraw Leave" },
    { href: "/registers", label: "Users"},
    { href: "remind-leave", label: "Leave Approval Reminder"},
    { href: "/reports/department_leave_report", label: "Department Leave Report" },
    { href: "/reports/leave_approval_report", label: "Leave Approval Report" },
    { href: "/reports/leave_balance_report", label: "Leave Balance Report" },
    { href: "/reports/leave_expiry_report", label: "Leave Expiry Report" },
    { href: "/reports/leave_history_report", label: "Leave History Report" },
    { href: "/reports/leave_summary_report", label: "Leave Summary Report" },
    { href: "/reports/leave_trends_report", label: "Leave Trends Report" },
    { href: "/reports/leave_utilization_report", label: "Leave Utilization Report" },
  ];

  return (
    <aside className="w-64 bg-gray-800 text-white p-4 flex flex-col min-h-screen">
      <div className="sidebar-header flex items-center mb-6">
        <div className="avatar rounded-full bg-gray-600 w-10 h-10 flex items-center justify-center text-xl font-bold">
          {user?.fullname?.charAt(0).toUpperCase()}
        </div>
        <div className="ml-3">
          <p className="text-sm text-gray-300">Welcome back,</p>
          <p className="text-lg font-semibold">{user?.fullname}</p>
        </div>
      </div>

      <h2 className="text-2xl font-semibold mb-4">Dashboard</h2>

      <nav className="flex-1 overflow-auto">
        {links.map(({ href, label }) => {
          const isActive = router.pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`block px-4 py-2 rounded mb-1 transition-colors ${
                isActive
                  ? "bg-blue-600 text-white font-semibold"
                  : "text-gray-300 hover:bg-gray-700 hover:text-white"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
