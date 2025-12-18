import { useState, useEffect } from "react";
import { FaUserCircle, FaHome } from "react-icons/fa";
import CircularProgress from "@mui/material/CircularProgress";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import moment from 'moment';

import DatePicker from "react-multi-date-picker";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from "@mui/material";
import {
  eachMonthOfInterval,
  startOfMonth,
  endOfMonth,
  format,
} from "date-fns";

import DashboardLoader from "../components/DashboardLoader";

function generateMonthlyRangesFromDates(startDate, endDate) {
  const start = moment(startDate);
  const end = moment(endDate);
  const monthlyRanges = {};

  let current = start.clone().startOf("month");

  while (current.isSameOrBefore(end, "month")) {
    const monthStart = moment.max(current.clone(), start);
    const monthEnd = moment.min(current.clone().endOf("month"), end);

    const dates = [];
    let d = monthStart.clone();
    while (d.isSameOrBefore(monthEnd)) {
      dates.push(d.format("YYYY-MM-DD")); // Use ISO format for consistency/backend parsing
      d.add(1, "day");
    }

    const monthKey = current.format("YYYY-MM");
    monthlyRanges[monthKey] = dates;

    current.add(1, "month");
  }

  return monthlyRanges;
}


export default function ApplyLeave({ children }) {
  const [loaderIcon, setLoaderIcon] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [alertType, setAlertType] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [department, setDepartment] = useState("");
  const [selectedDays, setSelectedDays] = useState([]);
  const [formData, setFormData] = useState({
    employee_id: "",
    fullname: "",
    department: "",
    leave_state: "",
    leave_type: "",
    start_date: "",
    end_date: "",
    leave_dates: [],
    monthly_leave_ranges: [],
    preplan_note: "",
  });

  const [openPreview, setOpenPreview] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (
      formData.start_date &&
      formData.end_date &&
      formData.leave_type &&
      (formData.leave_state !== "pre-plan" || (formData.leave_dates && formData.leave_dates.length > 0))
    ) {
      setOpenPreview(true);
    } else {
      setOpenPreview(false);
    }
  }, [formData.start_date, formData.end_date, formData.leave_type, formData.leave_state, formData.leave_dates]);

  const handlePreviewClose = () => {
    setOpenPreview(false);
  };
  const handlePreviewOpen = () => {
    setOpenPreview(true);
  };

  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
  };
  const handleSnackbarOpen = () => {
    setSnackbarOpen(true);
  };

  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const handleChange = (e) => {
    const { name, type, checked, value } = e.target;

    if (name === "apply_leave") {
      setFormData((prev) => ({
        ...prev,
        leave_state: checked ? "apply" : "",
        leave_dates: [],
        monthly_leave_ranges: [],
        start_date: "",
        end_date: "",
      }));
    } else if (name === "pre_plan_leave") {
      setFormData((prev) => ({
        ...prev,
        leave_state: checked ? "pre-plan" : "",
        leave_dates: [],
        monthly_leave_ranges: [],
        start_date: "",
        end_date: "",
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: type === "checkbox" ? checked : value,
      }));
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      const decodedToken = JSON.parse(atob(token.split(".")[1]));
      const userDepartment = decodedToken.department || "";
      setDepartment(userDepartment);
      setFormData((prevData) => ({
        ...prevData,
        department: userDepartment,
      }));
    }

    const fetchUser = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setAlertType("error");
          setAlertMessage("No token found. Please log in.");
          setSnackbarOpen(true);
          setIsLoading(false);
          return;
        }

        const response = await fetch("/api/user", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          setAlertType("error");
          setAlertMessage("Failed to fetch user data");
          setSnackbarOpen(true);
          setIsLoading(false);
          return;
        }

        const data = await response.json();
        setUser(data);
        setFormData((prevData) => ({
          ...prevData,
          department: data.department || "",
          employee_id: data.username || "",
          fullname: data.fullname || "",
        }));
        setIsLoading(false);
      } catch (error) {
        setAlertType("error");
        setAlertMessage("Error fetching user data");
        setSnackbarOpen(true);
        setIsLoading(false);
      }
    };

    fetchUser();
  }, []);

  useEffect(() => {
    if (
      formData.leave_state === "pre-plan" &&
      formData.leave_dates.length > 0
    ) {
      const sortedDates = [...formData.leave_dates].sort();
      setFormData((prev) => ({
        ...prev,
        start_date: sortedDates[0],
        end_date: sortedDates[sortedDates.length - 1],
      }));
    }
  }, [formData.leave_state, formData.leave_dates]);

  const generateMonthlyRanges = (start_date, end_date) => {
    const range = eachMonthOfInterval({
      start: new Date(start_date),
      end: new Date(end_date),
    });

    return range.map((monthDate) => {
      const monthStart = startOfMonth(monthDate);
      const monthEnd = endOfMonth(monthDate);

      // Calculate the actual start and end dates within the month
      const actualStart = new Date(
        Math.max(monthStart.getTime(), new Date(start_date).getTime())
      );
      const actualEnd = new Date(
        Math.min(monthEnd.getTime(), new Date(end_date).getTime())
      );

      return {
        month: format(monthDate, "MMMM yyyy"),
        start_date: format(actualStart, "dd-MM-yyyy"),
        end_date: format(actualEnd, "dd-MM-yyyy"),
        dates: [], // Optional, can be filled later
      };
    });
  };

  const validateForm = () => {
    const requiredFields = [
      "employee_id",
      "fullname",
      "department",
      "leave_state",
      "leave_type",
    ];

    for (const field of requiredFields) {
      if (!formData[field]) {
        setAlertType("error");
        setAlertMessage(`Please fill in the ${field.replace("_", " ")}.`);
        setSnackbarOpen(true);
        return false;
      }
    }

    if (formData.leave_state === "apply") {
      if (!formData.start_date || !formData.end_date) {
        setAlertType("error");
        setAlertMessage("Please select start and end dates.");
        setSnackbarOpen(true);
        return false;
      }

      const start = new Date(formData.start_date);
      const end = new Date(formData.end_date);
      if (start > end) {
        setAlertType("error");
        setAlertMessage("Start date cannot be after end date.");
        setSnackbarOpen(true);
        return false;
      }
    } else if (formData.leave_state === "pre-plan") {
      if (!formData.leave_dates || formData.leave_dates.length === 0) {
        setAlertType("error");
        setAlertMessage("Please select leave dates.");
        setSnackbarOpen(true);
        return false;
      }
    }

    return true;
  };



  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoaderIcon(true);

    if (!validateForm()) {
      setLoaderIcon(false);
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      setAlertType("error");
      setAlertMessage("No token found. Please log in.");
      setSnackbarOpen(true);
      setLoaderIcon(false);
      return;
    }

    try {
      // Generate monthly_leave_ranges only if leave_state is 'pre-plan'
      const monthly_leave_ranges =
        formData.leave_state === "pre-plan" && formData.leave_dates.length > 0
          ? formData.leave_dates.reduce((acc, dateStr) => {
            const monthKey = dateStr.slice(0, 7); // "YYYY-MM"
            if (!acc[monthKey]) acc[monthKey] = [];
            acc[monthKey].push(dateStr);
            return acc;
          }, {})
          : {};

      const payload = {
        employee_id: formData.employee_id,
        fullname: formData.fullname,
        department: formData.department,
        leave_state: formData.leave_state,
        leave_type: formData.leave_type,
        start_date: formData.leave_state === "apply" ? formData.start_date : null,
        end_date: formData.leave_state === "apply" ? formData.end_date : null,
        leave_dates: formData.leave_state === "pre-plan" ? formData.leave_dates : [],
        monthly_leave_ranges: formData.leave_state === "pre-plan" ? monthly_leave_ranges : {},
        preplan_note: formData.leave_state === "pre-plan" ? formData.preplan_note : "",
      };

      console.log("Submitting Leave Application Payload:", payload);

      const res = await fetch("/api/apply-leave", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setAlertType("error");
        setAlertMessage(`Error: ${data.error || "Something went wrong"}`);
        throw new Error(data.error);
      }

      setAlertType("success");
      setAlertMessage(data.message || "Leave request submitted successfully!");
      handleReset();
    } catch (error) {
      setAlertType("error");
      setAlertMessage(`Error: ${error.message || "An unknown error occurred"}`);
    } finally {
      setSnackbarOpen(true);
      setLoaderIcon(false);
    }
  };


  // Reset form data

  const handleReset = () => {
    setFormData({
      employee_id: "",
      fullname: "",
      department: "",
      leave_state: "",
      leave_type: "",
      start_date: "",
      end_date: "",
      leave_dates: [],
      monthly_leave_ranges: [],
      preplan_note: "",
    });
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/logout", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      localStorage.removeItem("token");
      sessionStorage.removeItem("token");
      window.location.href = "/login";
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="centered-loader">
        <CircularProgress size={60} thickness={4} />
      </div>
    );
  }

  if (loading) return <DashboardLoader />;

  return (
    <div className="dashboard-container">
      {/* Removed full-page spinner overlay */}

      {/* Sidebar */}
      <aside className="sidebar flex flex-col justify-between min-h-screen">
        <div>
          <h2 className="logo">Employee Leave Application</h2>
          <ul className="menu">
            <li className="menu-item">
              <a
                href="/user-dashboard"
                className="menu-link flex items-center gap-2"
              >
                <FaHome className="menu-icon text-xl" />
                <span className="menu-text">Home</span>
              </a>
            </li>
          </ul>
        </div>

        <div className="sidebar-footer text-xs text-gray-400 text-center p-4">
          © 2025 BirdSure Software Systems
        </div>
      </aside>

      {/* Main Content */}
      <main className="content">
        {children}
        <header className="top-bar">
          <div className="account-info flex items-center gap-2">
            <div className="user-profile">
              <FaUserCircle className="account-icon" />
              <div>
                {department ? (
                  <span className="username">{department}</span>
                ) : (
                  <span className="loading">Loading...</span>
                )}
                <span className="mx-1 text-white">:</span>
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

        {/* Leave Application Form */}
        <section className="apply-leave-section">
          <h2 className="section-title">Apply for Leave</h2>
          <form onSubmit={handleSubmit} className="leave-form">
            <input
              type="text"
              name="employee_id"
              placeholder="Employee ID"
              value={formData.employee_id}
              onChange={handleChange}
              className="form-input"
              readOnly
              required
            />
            <input
              type="text"
              name="fullname"
              placeholder="Full Name"
              value={formData.fullname}
              onChange={handleChange}
              className="form-input"
              readOnly
              required
            />
            <input
              type="text"
              name="department"
              value={formData.department || ""}
              className="form-input"
              readOnly
              required
            />

            <div className="flex items-center space-x-4">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  name="apply_leave"
                  checked={formData.leave_state === "apply"}
                  onChange={handleChange}
                  disabled={formData.leave_state === "pre-plan"}
                  className="form-checkbox"
                />
                <span>Apply Leave</span>
              </label>

              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  name="pre_plan_leave"
                  checked={formData.leave_state === "pre-plan"}
                  onChange={handleChange}
                  disabled={formData.leave_state === "apply"}
                  className="form-checkbox"
                />
                <span>Pre-Plan Leave</span>
              </label>
            </div>

            {formData.leave_state === "apply" && (
              <>
                <select
                  name="leave_type"
                  value={formData.leave_type}
                  onChange={handleInputChange}
                  className="form-input"
                  required
                  disabled={loaderIcon}
                >
                  <option value="">Select Leave Type</option>
                  <option value="Annual Leave">Annual Leave</option>
                  <option value="Sick Leave">Sick Leave</option>
                  <option value="Maternity Leave">Maternity Leave</option>
                  <option value="Paternity Leave">Paternity Leave</option>
                  <option value="Study Leave">Study Leave</option>
                  <option value="Unpaid Leave">Unpaid Leave</option>
                  <option value="Compassionate Leave">
                    Compassionate Leave
                  </option>
                  <option value="Pre-Adoptive Leave & Adoption Leave">
                    Pre-Adoptive Leave & Adoption Leave
                  </option>
                </select>

                <input
                  type="date"
                  name="start_date"
                  value={formData.start_date}
                  onChange={handleInputChange}
                  className="form-input"
                  required
                  min={new Date().toISOString().split("T")[0]}
                  disabled={loaderIcon}
                />
                <input
                  type="date"
                  name="end_date"
                  value={formData.end_date}
                  onChange={handleInputChange}
                  className="form-input"
                  required
                  min={new Date().toISOString().split("T")[0]}
                  disabled={loaderIcon}
                />
              </>
            )}

            {formData.leave_state === "pre-plan" && (
              <>
                <label className="block mb-1 text-sm font-medium">Leave Type</label>
                <select
                  name="leave_type"
                  value={formData.leave_type}
                  onChange={handleInputChange}
                  className="form-input"
                  required
                  disabled={loaderIcon}
                >
                  <option value="">Select Leave Type</option>
                  <option value="Annual Leave">Annual Leave</option>
                </select>

                <div className="calendar-container my-4 border p-4 rounded shadow">
                  <label className="block mb-2 text-sm font-semibold">Select Leave Dates:</label>
                  <DatePicker
                    multiple
                    value={formData.leave_dates.map(d => new Date(d))}
                    onChange={(dates) => {
                      if (loaderIcon) return; // Prevent date selection during submission
                      // Convert Date objects to "yyyy-MM-dd" strings
                      const formattedDates = dates.map(date =>
                        date.format ? date.format("YYYY-MM-DD") : format(date, "yyyy-MM-dd")
                      );
                      const sortedDates = [...formattedDates].sort();
                      setFormData(prev => ({
                        ...prev,
                        leave_dates: sortedDates,
                      }));
                    }}
                    format="YYYY-MM-DD"
                    sort
                    disabled={loaderIcon}
                  />

                  <div className="mb-4">
                    <label htmlFor="preplan_note" className="block text-sm font-medium text-gray-700">
                      Pre-Plan Note (Optional)
                    </label>
                    <textarea
                      id="preplan_note"
                      name="preplan_note"
                      rows="4"
                      value={formData.preplan_note}
                      onChange={handleInputChange}
                      className="form-textarea"
                      placeholder="Briefly explain your reason for planning this leave"
                      disabled={loaderIcon}
                    />
                  </div>

                </div>
              </>
            )}


            <div className="flex justify-center gap-6 mt-6">
              <button
                type="submit"
                className="submit-button w-1/3 bg-blue-500 text-white p-2 rounded text-sm flex items-center justify-center"
                disabled={loaderIcon}
              >
                {loaderIcon ? (
                  <>
                    <CircularProgress size={20} color="inherit" className="mr-2" />
                    Submitting...
                  </>
                ) : (
                  "Submit"
                )}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="reset-button w-1/3 bg-gray-500 text-white p-2 rounded text-sm"
                disabled={loaderIcon}
              >
                Reset
              </button>
            </div>
          </form>

          <Dialog
            open={openPreview}
            onClose={() => setOpenPreview(false)}
            fullWidth
            maxWidth="md"
            sx={{
              "& .MuiPaper-root": {
                borderRadius: "1.5rem", // More rounded corners
                boxShadow:
                  "0 12px 24px rgba(0, 105, 217, 0.25), 0 8px 16px rgba(0, 71, 170, 0.15)", // vivid blue shadows
                background: "linear-gradient(135deg, #f0f7ff 0%, #d9eaff 100%)", // soft corporate blue gradient
                border: "1px solid #0071bc", // crisp blue border
                backdropFilter: "blur(8px)", // subtle glass effect
                overflow: "hidden",
              },
            }}
          >
            <DialogTitle
              className="bg-gradient-to-r from-blue-800 to-blue-600 text-white text-2xl font-extrabold rounded-t-2xl px-8 py-5 tracking-wide shadow-lg"
              sx={{ letterSpacing: "0.05em" }}
            >
              Leave Preview
            </DialogTitle>

            <DialogContent
              dividers
              className="px-8 py-6 space-y-8 text-gray-900 text-base sm:text-lg"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                {[
                  ["Employee ID :-", formData.employee_id],
                  ["Full Name :-", formData.fullname],
                  ["Department :-", formData.department],
                  ["Leave Type :-", formData.leave_type],
                ].map(([label, value], idx) => (
                  <div
                    key={idx}
                    className="bg-white rounded-xl shadow-lg border-l-8 border-blue-600 p-5 flex flex-col justify-center"
                  >
                    <span className="text-sm font-semibold text-blue-700 tracking-wide">
                      {label}
                    </span>
                    <span className="mt-1 text-gray-800 font-semibold text-lg">
                      {value}
                    </span>
                  </div>
                ))}
              </div>

              {formData.leave_state === "pre-plan" ? (
                <>
                  <div className="bg-white rounded-xl shadow-lg border-l-8 border-blue-600 p-5">
                    <p className="text-sm font-semibold text-blue-700 mb-3 tracking-wide">
                      Selected Dates:-
                    </p>
                    <ul className="list-disc ml-6 text-blue-900 space-y-1 text-base max-h-36 overflow-auto scrollbar-thin scrollbar-thumb-blue-400 scrollbar-track-blue-100">
                      {formData.leave_dates?.map((date, idx) => (
                        <li key={idx}>{date}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-white rounded-xl shadow-lg border-l-8 border-blue-600 p-5 flex flex-col justify-center">
                    <span className="text-sm font-semibold text-blue-700 tracking-wide">
                      Leave Period:-
                    </span>
                    <span className="mt-1 text-gray-800 font-semibold text-lg">
                      {formData.start_date} to {formData.end_date}
                    </span>
                  </div>
                </>
              ) : (
                <div className="bg-white rounded-xl shadow-lg border-l-8 border-blue-600 p-5 flex flex-col justify-center">
                  <span className="text-sm font-semibold text-blue-700 tracking-wide">
                    Leave Period:-
                  </span>
                  <span className="mt-1 text-gray-800 font-semibold text-lg">
                    {formData.start_date} to {formData.end_date}
                  </span>
                </div>
              )}
            </DialogContent>

            <DialogActions className="px-8 py-5 bg-blue-50 rounded-b-2xl flex justify-end gap-4">
              <Button
                onClick={() => setOpenPreview(false)}
                variant="outlined"
                sx={{
                  borderColor: "#0d47a1",
                  color: "#0d47a1",
                  fontWeight: "600",
                  paddingX: 4,
                  paddingY: 1.5,
                  borderRadius: "0.75rem",
                  textTransform: "none",
                  boxShadow: "0 3px 8px rgb(13 71 161 / 0.4)",
                  transition: "background-color 0.3s ease",
                  "&:hover": {
                    backgroundColor: "#bbdefb",
                    borderColor: "#0d47a1",
                    color: "#0d47a1",
                  },
                }}
              >
                Close
              </Button>
            </DialogActions>
          </Dialog>
        </section>
      </main>

      {/* Snackbar for Alerts */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity={alertType}
          sx={{ width: "100%" }}
        >
          {alertMessage}
        </Alert>
      </Snackbar>
    </div>
  );
}