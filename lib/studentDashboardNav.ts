export const STUDENT_DASHBOARD_NAV = [
  { label: "Dashboard", href: "/user/dashboard" },
  { label: "Enrolled Courses", href: "/user/dashboard/enrolled-courses" },
  { label: "Learning Report", href: "/user/dashboard/learning-report" },
  { label: "My Assignments", href: "/user/dashboard/assignments" },
  { label: "My Profile", href: "/user/dashboard/profile" },
  { label: "কুইজ", href: "/user/dashboard/quizzes" },
  { label: "Certificates", href: "/user/dashboard/certificates" },
  { label: "Order History", href: "/user/dashboard/orders" },
  { label: "Notifications", href: "/user/dashboard/notifications" },
] as const;

export type StudentDashboardNavItem = (typeof STUDENT_DASHBOARD_NAV)[number];
