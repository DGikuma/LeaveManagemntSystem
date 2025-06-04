import AuthGuard from '../components/AuthGuard';
import ApplyLeave from './apply-leave';
import AdminPanel from './admin';
import Dashboard from './dashboard';
import LeaveRequest from './leave-request';
import RegisterUser from './registers';
import SupervisorDashboard from './supervisor-dashboard';
import SupervisorLeaveRequest from './supervisor-leave-request';
import RemindLeave from './remind-leave';
import UserDashboard from './user-dashboard';
import WithdrawLeave from './withdraw-leave';
import DepartmentLeaveReport from './reports/department_leave_report';
import LeaveApprovalReport from './reports/leave_approval_report';
import LeaveBalanceReport from './reports/leave_balance_report';
import LeaveExpiryReport from './reports/leave_expiry_report';
import LeaveHistoryReport from './reports/leave_history_report';
import LeaveSummaryReport from './reports/leave_summary_report';
import LeaveTrendsReport from './reports/leave_trends_report';
import LeaveUtilizationReport from './reports/leave_utilization_report';

const ProtectedPage = () => {
    return (
        <AuthGuard>
            <ApplyLeave />
            <AdminPanel/>
            <Dashboard/>
            <LeaveRequest/>
            <RegisterUser/>
            <SupervisorDashboard/>
            <SupervisorLeaveRequest/>
            <UserDashboard/>
            <WithdrawLeave/>
            <RegisterUser/> 
            <RemindLeave/>  
            <DepartmentLeaveReport/>
            <LeaveApprovalReport/>
            <LeaveBalanceReport/>
            <LeaveExpiryReport/>
            <LeaveHistoryReport/>
            <LeaveSummaryReport/>
            <LeaveTrendsReport/>
            <LeaveUtilizationReport/>

        </AuthGuard>
    );
};

export default ProtectedPage;
