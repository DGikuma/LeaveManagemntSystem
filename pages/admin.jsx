import { useEffect, useState } from "react";
import { FaUserCircle } from "react-icons/fa";
import HomeIcon from "@mui/icons-material/Home";
import EventNoteIcon from "@mui/icons-material/EventNote";
import { Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  CategoryScale,
  LinearScale,
} from "chart.js";
import {
  Card,
  CardContent,
  Typography,
  Box,
  Avatar,
  Button,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { motion } from "framer-motion";
import React from "react";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableFooter from "@mui/material/TableFooter";
import TablePagination from "@mui/material/TablePagination";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import IconButton from "@mui/material/IconButton";
import FirstPageIcon from "@mui/icons-material/FirstPage";
import KeyboardArrowLeft from "@mui/icons-material/KeyboardArrowLeft";
import KeyboardArrowRight from "@mui/icons-material/KeyboardArrowRight";
import LastPageIcon from "@mui/icons-material/LastPage";
import PropTypes from "prop-types";
import { TextField, MenuItem } from "@mui/material";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import Alert from "@mui/material/Alert";
import Checkbox from "@mui/material/Checkbox";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import MuiAlert from "@mui/material/Alert";
import Snackbar from "@mui/material/Snackbar";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import InputLabel from "@mui/material/InputLabel";
import Menu from "@mui/material/Menu";
import MenuIcon from "@mui/icons-material/Menu";
import EditNoteIcon from "@mui/icons-material/EditNote";
import InfoIcon from "@mui/icons-material/Info";
import DeleteIcon from "@mui/icons-material/Delete";

import DashboardLoader from "../components/DashboardLoader";
import { useSnackbar } from 'notistack';

function TablePaginationActions(props) {
  const theme = useTheme();
  const { count, page, rowsPerPage, onPageChange } = props;

  const handleFirstPageButtonClick = (event) => {
    onPageChange(event, 0);
  };

  const handleBackButtonClick = (event) => {
    onPageChange(event, page - 1);
  };

  const handleNextButtonClick = (event) => {
    onPageChange(event, page + 1);
  };

  const handleLastPageButtonClick = (event) => {
    onPageChange(event, Math.max(0, Math.ceil(count / rowsPerPage) - 1));
  };

  return (
    <Box sx={{ flexShrink: 0, ml: 2.5 }}>
      <IconButton
        onClick={handleFirstPageButtonClick}
        disabled={page === 0}
        aria-label="first page"
      >
        {theme.direction === "rtl" ? <LastPageIcon /> : <FirstPageIcon />}
      </IconButton>
      <IconButton
        onClick={handleBackButtonClick}
        disabled={page === 0}
        aria-label="previous page"
      >
        {theme.direction === "rtl" ? (
          <KeyboardArrowRight />
        ) : (
          <KeyboardArrowLeft />
        )}
      </IconButton>
      <IconButton
        onClick={handleNextButtonClick}
        disabled={page >= Math.ceil(count / rowsPerPage) - 1}
        aria-label="next page"
      >
        {theme.direction === "rtl" ? (
          <KeyboardArrowLeft />
        ) : (
          <KeyboardArrowRight />
        )}
      </IconButton>
      <IconButton
        onClick={handleLastPageButtonClick}
        disabled={page >= Math.ceil(count / rowsPerPage) - 1}
        aria-label="last page"
      >
        {theme.direction === "rtl" ? <FirstPageIcon /> : <LastPageIcon />}
      </IconButton>
    </Box>
  );
}

TablePaginationActions.propTypes = {
  count: PropTypes.number.isRequired,
  onPageChange: PropTypes.func.isRequired,
  page: PropTypes.number.isRequired,
  rowsPerPage: PropTypes.number.isRequired,
};

ChartJS.register(
  Title,
  Tooltip,
  Legend,
  ArcElement,
  CategoryScale,
  LinearScale
);

export default function AdminPanel({ children }) {
  const [requests, setRequests] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const theme = useTheme(); // Access the current MUI theme

  const [users, setUsers] = useState([]);
  const [supervisors, setSupervisors] = useState([]);
  const [selectedSupervisors, setSelectedSupervisors] = useState({});
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedIds, setSelectedIds] = React.useState([]);
  const [selectAll, setSelectAll] = React.useState(false);
  const [loadingPage, setLoadingPage] = useState(true);
  const [showPage, setShowPage] = useState(false);
  const [showSnackbar, setShowSnackbar] = useState(false);
  const { enqueueSnackbar } = useSnackbar();
  const [departmentLeaveCounts, setDepartmentLeaveCounts] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState([]);
  const [singleDeleteDialogOpen, setSingleDeleteDialogOpen] = useState(false);
  const [pendingSingleDelete, setPendingSingleDelete] = useState(null);

  const Alert = React.forwardRef(function Alert(props, ref) {
    return <MuiAlert elevation={6} ref={ref} variant="filled" {...props} />;
  });
  Alert.displayName = "Alert";
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const [filteredSupervisors, setFilteredSupervisors] = useState([]);
  const [filteredSupervisorsMap, setFilteredSupervisorsMap] = useState({});
  const [supervisorSearch, setSupervisorSearch] = useState({});

  const handleSearchChange = (userId, value) => {
    setSupervisorSearch((prev) => ({ ...prev, [userId]: value }));

    const filtered = supervisors.filter((s) =>
      s.fullname.toLowerCase().includes(value.toLowerCase())
    );

    setFilteredSupervisors((prev) => ({
      ...prev,
      [userId]: filtered,
    }));
  };

  useEffect(() => {
    if (users.length > 0 && supervisors.length > 0) {
      setFilteredSupervisorsMap(
        users.reduce((acc, user) => {
          acc[user.id] = supervisors;
          return acc; getAllUsers
        }, {})
      );
    }
  }, [users, supervisors]);

  useEffect(() => {
    const fetchSupervisors = async () => {
      try {
        const res = await fetch('/api/getAllUsers');
        const data = await res.json();
        setSupervisors(data);
        console.log("✅ Supervisors loaded:", data);
      } catch (error) {
        console.error('❌ Failed to fetch supervisors:', error);
      }
    };

    fetchSupervisors();
  }, []);

  useEffect(() => {
    if (users.length > 0 && supervisors.length > 0) {
      const initialSelected = {};
      const filteredMap = {};

      users.forEach(user => {
        initialSelected[user.id] = user.supervisor || ""; // 👈 use string match
        filteredMap[user.id] = supervisors;
      });

      setSelectedSupervisors(initialSelected);
      setFilteredSupervisorsMap(filteredMap);
    }
  }, [users, supervisors]);

  // Open modals        
  const handleOpenEdit = (user) => {
    if (!user.id) {
      console.warn("User object missing 'id':", user);
      return;
    }
    setSelectedUser({ ...user }); // ensure `id` and all fields are included
    setEditOpen(true);
  };

  const handleOpenView = (user) => {
    setSelectedUser(user);
    setViewOpen(true);
  };

  // Close modals/snackbar
  const handleCloseEdit = () => setEditOpen(false);
  const handleCloseView = () => setViewOpen(false);
  const handleSnackbarClose = () => setSnackbar({ ...snackbar, open: false });

  // Handle input change in edit modal
  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setSelectedUser((prevUser) => ({
      ...prevUser,
      [name]: value, // update the field that changed
      id: prevUser.id, // explicitly preserve `id` if needed
    }));
  };

  // Save changes
  const handleUpdateUser = async () => {
    const { id, fullname, username, eimail, department, status } = selectedUser;

    if (!id || !fullname || !username || !eimail || !department || !status) {
      return setSnackbar({
        open: true,
        message: "Please fill in all fields.",
        severity: "error",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(eimail)) {
      return setSnackbar({
        open: true,
        message: "Invalid email format.",
        severity: "error",
      });
    }

    try {
      const res = await fetch("/api/users/update", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(selectedUser),
      });

      console.log("Update response:", res);

      if (!res.ok) throw new Error("Failed to update user");
      setSnackbar({
        open: true,
        message: "User updated successfully",
        severity: "success",
      });
      setEditOpen(false);

      await loadUserData();

    } catch (err) {
      setSnackbar({ open: true, message: err.message, severity: "error" });
    }
  };

  const handleSelectAllClick = (e) => {
    if (e.target.checked) {
      setSelectedIds(users.map((user) => user.id)); // Select all user IDs
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectUser = (e, id) => {
    if (e.target.checked) {
      setSelectedIds((prev) => [...prev, id]); // Add user ID to selected IDs
    } else {
      setSelectedIds((prev) => prev.filter((userId) => userId !== id)); // Remove user ID from selected IDs
    }
  };

  // Handle single user delete
  const handleDeleteUser = (user) => {
    setPendingSingleDelete(user);
    setSingleDeleteDialogOpen(true);
  };

  const confirmSingleDelete = async () => {
    if (!pendingSingleDelete) return;

    try {
      const res = await fetch("/api/users/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: pendingSingleDelete.id }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Delete failed");

      setSnackbar({
        open: true,
        message: `User "${pendingSingleDelete.fullname}" deleted successfully`,
        severity: "success",
      });

      setSingleDeleteDialogOpen(false);
      setPendingSingleDelete(null);
      await loadUserData();
    } catch (err) {
      console.error("Delete error:", err);
      setSnackbar({
        open: true,
        message: err.message || "Failed to delete user",
        severity: "error",
      });
      setSingleDeleteDialogOpen(false);
      setPendingSingleDelete(null);
    }
  };

  const loadUserData = async () => {
    setIsLoading(true);
    try {
      // Fetch both users without supervisors and all users (for supervisor selection)
      const [resUsers, resSupervisors] = await Promise.all([
        fetch("/api/users-without-supervisors"),
        fetch("/api/getAllUsers"),
      ]);

      if (!resUsers.ok || !resSupervisors.ok) {
        throw new Error("Failed to fetch one or more datasets");
      }

      const usersData = await resUsers.json();         // Expected to have { users: [...] }
      const supervisorsData = await resSupervisors.json(); // Expected to be a plain list of users

      // ✅ Correctly set users and supervisors with safety checks
      const usersArray = Array.isArray(usersData?.users) ? usersData.users : (Array.isArray(usersData) ? usersData : []);
      const supervisorsArray = Array.isArray(supervisorsData) ? supervisorsData : [];

      setUsers(usersArray);            // Assign users
      setSupervisors(supervisorsArray);      // Assign all users (for supervisor dropdown)
      setFilteredSupervisors(supervisorsArray); // Optional: populate searchable dropdowns

    } catch (err) {
      console.error("Error loading user data:", err);
      setSnackbar({
        open: true,
        message: err.message || "Error loading user data",
        severity: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Call it on mount
  useEffect(() => {
    loadUserData();
  }, []);

  const handleAssign = async (userId) => {
    const supervisor = selectedSupervisors[userId];
    if (!supervisor) return;

    try {
      const res = await fetch("/api/assign-supervisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, supervisor }),
      });

      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, supervisor } : u))
        );
        enqueueSnackbar("Supervisor assigned successfully.", {
          variant: "success",
        });
      } else {
        enqueueSnackbar("Failed to assign supervisor.", { variant: "error" });
      }
    } catch (error) {
      console.error(error);
      enqueueSnackbar("Server error while assigning supervisor.", {
        variant: "error",
      });
    }
  };

  const handleChangePage = (_, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (e) => {
    setRowsPerPage(parseInt(e.target.value, 10));
    setPage(0);
  };

  const emptyRows =
    rowsPerPage > 0 ? Math.max(0, (1 + page) * rowsPerPage - users.length) : 0;

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem("token");
        if (token) {
          const response = await fetch("/api/user", {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            credentials: "include",
          });

          if (response.ok) {
            const data = await response.json();
            setUser({
              username: data.username,
              status: data.status,
            });
          } else {
            console.error("Failed to fetch user");
          }
        } else {
          console.error("No token found");
        }
      } catch (error) {
        console.error("Failed to fetch user:", error);
      }
    };

    fetchUser();
  }, []);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const response = await fetch("/api/leave-requests");
        const data = await response.json();
        setRequests(data);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchRequests();
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/logout", {
        method: "POST",
        credentials: "include",
      });

      localStorage.removeItem("token");
      sessionStorage.removeItem("token");

      window.location.href = "/login";
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const aggregatedData = requests.reduce((acc, req) => {
    if (!acc[req.employee_id]) {
      acc[req.employee_id] = {};
    }
    if (!acc[req.employee_id][req.leave_type]) {
      acc[req.employee_id][req.leave_type] = 0;
    }
    acc[req.employee_id][req.leave_type] += 1;
    return acc;
  }, {});

  const employeeLeaveCounts = requests.reduce((acc, req) => {
    if (!acc[req.employee_id]) {
      acc[req.employee_id] = 0;
    }
    acc[req.employee_id] += 1;
    return acc;
  }, {});

  const leaveStatusCounts = requests.reduce((acc, req) => {
    const status = req.leave_status || "Unknown";
    if (!acc[status]) {
      acc[status] = 0;
    }
    acc[status] += 1;
    return acc;
  }, {});

  const leaveTypeData = {
    labels: Object.keys(aggregatedData).flatMap((employeeId) =>
      Object.keys(aggregatedData[employeeId])
    ),
    datasets: [
      {
        label: "Leave Types per Employee",
        data: Object.keys(aggregatedData).flatMap((employeeId) =>
          Object.values(aggregatedData[employeeId])
        ),
        backgroundColor: [
          theme.palette.primary.main,
          theme.palette.secondary.main,
          theme.palette.success.main,
          theme.palette.error.main,
        ],
        hoverOffset: 4,
      },
    ],
  };

  const employeeData = {
    labels: departmentLeaveCounts.map(item => item.department),
    datasets: [
      {
        label: "Leave Requests per Department",
        data: departmentLeaveCounts.map(item => item.leave_count),
        backgroundColor: [
          theme.palette.primary.light,
          theme.palette.secondary.light,
          theme.palette.success.light,
          theme.palette.error.light,
          theme.palette.warning.light,
          theme.palette.info.light,
        ],
        hoverOffset: 4,
      },
    ],
  };

  const leaveStatusData = {
    labels: Object.keys(leaveStatusCounts),
    datasets: [
      {
        label: "Leave Statuses",
        data: Object.values(leaveStatusCounts),
        backgroundColor: [
          theme.palette.success.main,
          theme.palette.warning.main,
          theme.palette.error.main,
        ],
        hoverOffset: 4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        labels: {
          font: { size: 14 },
          usePointStyle: true,
        },
      },
      tooltip: {
        backgroundColor: "rgba(0, 0, 0, 0.7)",
        titleFont: { size: 16 },
        bodyFont: { size: 14 },
        callbacks: {
          label: function (tooltipItem) {
            return `${tooltipItem.label}: ${tooltipItem.raw}%`;
          },
        },
      },
    },
    cutoutPercentage: 50,
    animation: {
      duration: 1000,
      easing: "easeOutBounce",
    },
    elements: {
      arc: {
        borderWidth: 2,
        borderColor: "#fff",
        backgroundColor: (context) => {
          return context.raw > 50
            ? "rgba(255, 99, 132, 0.8)"
            : "rgba(54, 162, 235, 0.8)";
        },
        shadowOffsetX: 4,
        shadowOffsetY: 4,
        shadowBlur: 10,
        shadowColor: "rgba(0, 0, 0, 0.5)",
      },
    },
    layout: {
      padding: 20,
    },
  };

  if (loading) return <DashboardLoader />;

  return (
    <div className="dashboard-container">
      <aside className="sidebar flex flex-col justify-between min-h-screen">
        <div>
          <h2 className="logo">Admin Panel</h2>
          <ul className="menu">
            <li className="menu-item">
              <a href="/dashboard" className="menu-link">
                <HomeIcon className="menu-icon" fontSize="large" />
                <span className="menu-text">Home</span>
              </a>
            </li>
            {user &&
              (user.status === "admin" || user.status === "supervisor") && (
                <li className="menu-item">
                  <a href="/leave-request" className="menu-link">
                    <EventNoteIcon className="menu-icon" fontSize="large" />
                    <span className="menu-text">Leave Requests</span>
                  </a>
                </li>
              )}
            {user && user.status === "admin" && (
              <li className="menu-item">
                <a href="/registers" className="menu-link">
                  <EventNoteIcon className="menu-icon" fontSize="large" />
                  <span className="menu-text">Employee Registration</span>
                </a>
              </li>
            )}
          </ul>
        </div>

        <div className="sidebar-footer text-xs text-gray-400 text-center p-4">
          © 2025 BirdSure Software Systems
        </div>
      </aside>

      <main className="content">
        {children}
        <header className="top-bar">
          <div className="account-info flex items-center gap-2">
            <div className="user-profile">
              <FaUserCircle className="account-icon" />
              <div>
                {user ? (
                  <span className="username">{user.username}</span>
                ) : (
                  <span className="loading">Loading...</span>
                )}
              </div>
            </div>
            <button onClick={handleLogout} className="logout-button">
              Logout
            </button>
          </div>
        </header>

        <section className="admin-content">
          <Typography variant="h4" gutterBottom>
            Leave Requests Data by Type
          </Typography>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              gap: 2,
              mb: 4,
            }}
          >
            <Card sx={{ width: "70%" }}>
              <CardContent>
                <Typography variant="h6">Leave Type Distribution</Typography>
                <div style={{ width: "100%", height: "220px" }}>
                  <Pie data={leaveTypeData} options={chartOptions} />
                </div>
              </CardContent>
            </Card>
            <Card sx={{ width: "70%" }}>
              <CardContent>
                <Typography variant="h6">
                  Leave Requests per Department
                </Typography>
                <div style={{ width: "100%", height: "220px" }}>
                  <Pie data={employeeData} options={chartOptions} />
                </div>
              </CardContent>
            </Card>
          </Box>
        </section>
        {/* Employee Registration Details Table */}
        <section className="leave-trends mb-6">
          <Typography variant="h4" gutterBottom>
            Employee Details
          </Typography>
          <Box sx={{ overflowX: "auto" }}>
            {selectedIds.length > 0 && (
              <Button
                variant="contained"
                color="error"
                onClick={() => {
                  if (selectedIds.length === 0) {
                    setSnackbar({
                      open: true,
                      message: "No users selected to delete.",
                      severity: "error",
                    });
                    return;
                  }

                  setPendingDelete(selectedIds); // Store selected IDs
                  setConfirmDialogOpen(true);   // Open the confirmation dialog
                }}
                sx={{ mb: 2 }}
              >
                Delete Selected ({selectedIds.length})
              </Button>
            )}

            <TableContainer component={Paper} sx={{ boxShadow: 3, borderRadius: 2 }}>
              <Table sx={{ minWidth: 650 }} aria-label="supervisor assignment table">
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#e0e0e0" }}>
                    <TableCell padding="checkbox">
                      <Checkbox
                        checked={
                          selectedIds.length ===
                          users.filter((user) => user.status !== "admin" && user.username !== "admin").length &&
                          users.filter((user) => user.status !== "admin" && user.username !== "admin").length > 0
                        }
                        indeterminate={
                          selectedIds.length > 0 &&
                          selectedIds.length <
                          users.filter((user) => user.status !== "admin" && user.username !== "admin").length
                        }
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedIds(
                              users
                                .filter((user) => user.status !== "admin" && user.username !== "admin")
                                .map((user) => user.id)
                            );
                          } else {
                            setSelectedIds([]);
                          }
                        }}
                        inputProps={{ "aria-label": "select all users" }}
                      />
                    </TableCell>
                    {[
                      "Full Name",
                      "Username",
                      "Email",
                      "Department",
                      "Supervisor",
                      "Assign Supervisor",
                      "Action",
                    ].map((heading) => (
                      <TableCell
                        key={heading}
                        sx={{
                          fontWeight: "bold",
                          color: "#333",
                          fontSize: "15px",
                          textTransform: "uppercase",
                          letterSpacing: "0.5px",
                        }}
                      >
                        {heading}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>

                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={8} align="center">
                        Loading employees...
                      </TableCell>
                    </TableRow>
                  ) : users.filter((user) => user.status !== "admin" && user.username !== "admin").length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} align="center">
                        No employees available.
                      </TableCell>
                    </TableRow>
                  ) : (
                    (
                      rowsPerPage > 0
                        ? users
                          .filter((user) => user.status !== "admin" && user.username !== "admin")
                          .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                        : users.filter((user) => user.status !== "admin" && user.username !== "admin")
                    ).map((user) => (
                      <TableRow
                        key={user.id}
                        sx={{
                          "&:hover": { backgroundColor: "#f9f9f9" },
                          transition: "background-color 0.3s ease",
                        }}
                        hover
                      >
                        <TableCell padding="checkbox">
                          <Checkbox
                            checked={selectedIds.includes(user.id)}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setSelectedIds((prev) =>
                                checked ? [...prev, user.id] : prev.filter((id) => id !== user.id)
                              );
                            }}
                            inputProps={{
                              "aria-label": `select user ${user.fullname}`,
                            }}
                          />
                        </TableCell>

                        <TableCell>{user.fullname}</TableCell>
                        <TableCell sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                          <IconButton sx={{ color: "#1976d2", p: 0 }}>
                            <PersonOutlineOutlinedIcon fontSize="large" />
                          </IconButton>
                          {user.username}
                        </TableCell>
                        <TableCell>{user.eimail}</TableCell>
                        <TableCell>{user.department}</TableCell>
                        <TableCell>{user.supervisor || "Not Assigned"}</TableCell>
                        <TableCell>
                          {/* Search input */}
                          <TextField
                            placeholder="Search Supervisor"
                            size="small"
                            fullWidth
                            value={supervisorSearch[user.id] || ""}
                            onChange={(e) => handleSearchChange(user.id, e.target.value)}
                            sx={{ mb: 1 }}
                          />
                          {filteredSupervisors[user.id]?.length > 0 && (
                            <div className="bg-white border rounded shadow p-2 mt-1 max-h-48 overflow-y-auto">
                              {filteredSupervisors[user.id].map((supervisor) => (
                                <div
                                  key={supervisor.id}
                                  className="py-1 px-2 hover:bg-gray-100 cursor-pointer"
                                  onClick={() => {
                                    // Fill the input with selected supervisor
                                    setSupervisorSearch((prev) => ({
                                      ...prev,
                                      [user.id]: supervisor.fullname,
                                    }));

                                    // Clear the filtered list (to hide dropdown)
                                    setFilteredSupervisors((prev) => ({
                                      ...prev,
                                      [user.id]: [],
                                    }));
                                  }}
                                >
                                  {supervisor.fullname}
                                </div>
                              ))}
                            </div>
                          )}
                          {/* Dropdown */}
                          <TextField
                            select
                            fullWidth
                            size="small"
                            value={selectedSupervisors[user.id] || ""}
                            onChange={(e) =>
                              setSelectedSupervisors((prev) => ({
                                ...prev,
                                [user.id]: e.target.value,
                              }))
                            }
                            slotProps={{
                              select: {
                                displayEmpty: true,
                              },
                            }}
                          >
                            <MenuItem value="">
                              <em>Select Supervisor</em>
                            </MenuItem>
                            {(filteredSupervisorsMap[user.id] || supervisors).map((s, index) => (
                              <MenuItem key={s.fullname + index} value={s.fullname}>
                                {s.fullname}
                              </MenuItem>
                            ))}
                          </TextField>
                        </TableCell>
                        <TableCell sx={{ display: "flex", gap: 1 }}>
                          <Button
                            variant="contained"
                            size="small"
                            color="primary"
                            onClick={() => handleAssign(user.id)}
                          >
                            Assign
                          </Button>
                          <Button variant="outlined" size="small" onClick={() => handleOpenView(user)}>
                            View
                          </Button>
                          <Button
                            variant="contained"
                            size="small"
                            color="primary"
                            onClick={() => handleOpenEdit(user)}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="contained"
                            size="small"
                            color="error"
                            startIcon={<DeleteIcon />}
                            onClick={() => handleDeleteUser(user)}
                          >
                            Delete
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}

                  {users.filter((user) => user.status !== "admin" && user.username !== "admin").length > 0 &&
                    rowsPerPage > 0 &&
                    rowsPerPage -
                    Math.min(
                      rowsPerPage,
                      users.filter((user) => user.status !== "admin" && user.username !== "admin").length -
                      page * rowsPerPage
                    ) >
                    0 && (
                      <TableRow
                        style={{
                          height:
                            53 *
                            (rowsPerPage -
                              Math.min(
                                rowsPerPage,
                                users.filter((user) => user.status !== "admin" && user.username !== "admin")
                                  .length -
                                page * rowsPerPage
                              )),
                        }}
                      >
                        <TableCell colSpan={8} />
                      </TableRow>
                    )}
                </TableBody>

                <TableFooter>
                  <TableRow>
                    <TablePagination
                      count={users.filter((user) => user.status !== "admin" && user.username !== "admin").length}
                      page={page}
                      onPageChange={handleChangePage}
                      rowsPerPage={rowsPerPage}
                      onRowsPerPageChange={handleChangeRowsPerPage}
                      rowsPerPageOptions={[5, 10, 25, { label: "All", value: -1 }]}
                      labelDisplayedRows={({ from, to, count }) => `${from}-${to} of ${count}`}
                      colSpan={8}
                      slotProps={{
                        select: {
                          inputProps: {
                            "aria-label": "rows per page",
                          },
                          native: true,
                        },
                      }}
                      ActionsComponent={TablePaginationActions}
                    />
                  </TableRow>
                </TableFooter>
              </Table>
            </TableContainer>

            {/* View Dialog */}
            <Dialog open={viewOpen} onClose={handleCloseView} fullWidth maxWidth="sm" PaperProps={{ className: 'dialog-tech' }}>
              <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <InfoIcon color="info" /> User Details
              </DialogTitle>
              <DialogContent>
                {selectedUser && (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
                    <Typography className="dialog-label"><strong>Full Name:</strong> {selectedUser.fullname}</Typography>
                    <Typography className="dialog-label"><strong>Username:</strong> {selectedUser.username}</Typography>
                    <Typography className="dialog-label"><strong>Email:</strong> {selectedUser.eimail}</Typography>
                    <Typography className="dialog-label"><strong>Department:</strong> {selectedUser.department}</Typography>
                    <Typography className="dialog-label"><strong>Status:</strong> <span className={`status-tag ${selectedUser.status}`}>{selectedUser.status}</span></Typography>
                  </Box>
                )}
              </DialogContent>
              <DialogActions>
                <Button onClick={handleCloseView} variant="contained" color="info">
                  Close
                </Button>
              </DialogActions>
            </Dialog>

            {/* Edit Dialog */}
            <Dialog open={editOpen} onClose={handleCloseEdit} fullWidth maxWidth="sm" PaperProps={{ className: 'dialog-tech' }}>
              <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <EditNoteIcon color="success" /> Edit User
              </DialogTitle>
              <DialogContent dividers>
                {selectedUser && (
                  <Box component="form" sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
                    <TextField
                      label="Full Name"
                      name="fullname"
                      value={selectedUser.fullname || ''}
                      onChange={handleEditChange}
                      fullWidth
                    />
                    <TextField
                      label="Username"
                      name="username"
                      value={selectedUser.username || ''}
                      onChange={handleEditChange}
                      fullWidth
                    />
                    <TextField
                      label="Email"
                      name="eimail"
                      value={selectedUser.eimail || ''}
                      onChange={handleEditChange}
                      fullWidth
                    />
                    <TextField
                      select
                      label="Department"
                      name="department"
                      value={selectedUser.department || ''}
                      onChange={handleEditChange}
                      fullWidth
                    >
                      <MenuItem value="none" disabled>Select Department</MenuItem>
                      <MenuItem value="management">Management</MenuItem>
                      <MenuItem value="claims">Claims</MenuItem>
                      <MenuItem value="underwriting">Underwriting</MenuItem>
                      <MenuItem value="ict">ICT</MenuItem>
                      <MenuItem value="finance & administration">Finance & Administration</MenuItem>
                      <MenuItem value="operations">Operations</MenuItem>
                      <MenuItem value="hr">HR</MenuItem>
                      <MenuItem value="marketing">Marketing</MenuItem>
                      <MenuItem value="business development">Business Development</MenuItem>
                      <MenuItem value="legal">Legal</MenuItem>
                      <MenuItem value="sales">Sales</MenuItem>
                      <MenuItem value="customer service">Customer Service</MenuItem>
                      <MenuItem value="procurement">Procurement</MenuItem>
                      <MenuItem value="product management">Product Management</MenuItem>
                      <MenuItem value="project management">Project Management</MenuItem>
                      <MenuItem value="data analysis">Data Analysis</MenuItem>
                    </TextField>
                    <TextField
                      select
                      label="Status"
                      name="status"
                      value={selectedUser.status || ''}
                      onChange={handleEditChange}
                      fullWidth
                    >
                      <MenuItem value="user">User</MenuItem>
                      <MenuItem value="admin">Admin</MenuItem>
                    </TextField>
                  </Box>
                )}
              </DialogContent>
              <DialogActions sx={{ justifyContent: 'space-between', px: 3, py: 2 }}>
                <Button onClick={handleCloseEdit} variant="outlined" color="warning">
                  Cancel
                </Button>
                <Button variant="contained" color="success" onClick={handleUpdateUser}>
                  Save Changes
                </Button>
              </DialogActions>
            </Dialog>

            {/* Multiple Delete Confirmation Dialog */}
            <Dialog open={confirmDialogOpen} onClose={() => setConfirmDialogOpen(false)}>
              <DialogTitle>Confirm Deletion</DialogTitle>
              <DialogContent>
                Are you sure you want to delete {pendingDelete.length} selected user(s)?
              </DialogContent>
              <DialogActions>
                <Button onClick={() => setConfirmDialogOpen(false)} color="primary">
                  Cancel
                </Button>
                <Button
                  onClick={async () => {
                    try {
                      const res = await fetch("/api/users/delete", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(
                          pendingDelete.length === 1
                            ? { id: pendingDelete[0] }         // Single delete
                            : { ids: pendingDelete }           // 🔥 Multiple delete
                        ),
                      });

                      const data = await res.json();
                      if (!res.ok) throw new Error(data.error || "Delete failed");

                      setSnackbar({
                        open: true,
                        message: "User(s) deleted successfully",
                        severity: "success",
                      });

                      setSelectedIds([]);
                      setPendingDelete([]);
                      setConfirmDialogOpen(false);
                      await loadUserData();
                    } catch (err) {
                      console.error("Delete error:", err);
                      setSnackbar({
                        open: true,
                        message: err.message,
                        severity: "error",
                      });
                      setConfirmDialogOpen(false);
                    }
                  }}
                  color="error"
                >
                  Delete
                </Button>
              </DialogActions>
            </Dialog>

            {/* Single Delete Confirmation Dialog */}
            <Dialog open={singleDeleteDialogOpen} onClose={() => setSingleDeleteDialogOpen(false)}>
              <DialogTitle>Confirm Deletion</DialogTitle>
              <DialogContent>
                {pendingSingleDelete && (
                  <>
                    Are you sure you want to delete user <strong>"{pendingSingleDelete.fullname}"</strong> ({pendingSingleDelete.username})?
                    <br />
                    <br />
                    This action cannot be undone.
                  </>
                )}
              </DialogContent>
              <DialogActions>
                <Button onClick={() => setSingleDeleteDialogOpen(false)} color="primary">
                  Cancel
                </Button>
                <Button
                  onClick={confirmSingleDelete}
                  color="error"
                  variant="contained"
                >
                  Delete
                </Button>
              </DialogActions>
            </Dialog>


            {/* Snackbar for notifications */}
            <Snackbar
              open={snackbar.open}
              autoHideDuration={3000}
              onClose={() => setSnackbar({ ...snackbar, open: false })}
              anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
              <Alert
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                severity={snackbar.severity}
                sx={{ width: '100%' }}
              >
                {snackbar.message}
              </Alert>
            </Snackbar>
          </Box>
        </section>
      </main>
    </div>
  );
}
