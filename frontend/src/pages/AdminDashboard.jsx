
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Users,
  UserRoundCog,
  ShoppingBag,
  ChartNoAxesCombined,
  Search,
  Bell,
  ChevronDown,
  IndianRupee,
  Clock,
  CheckCircle2,
  Menu,
  X,
  Eye,
  Pencil,
  UserCheck,
  UserX,
  ArrowLeft,
  Plus,
  Filter,
  TrendingUp,
PackageCheck,
Sparkles

} from "lucide-react";
import {
  // keep all your existing imports
  LogOut
} from "lucide-react";
import "../styles/admin-dashboard.css";
import grabbitLogo from "../assets/grabbit-logo.png";

// DEMO STAFF DATA
// Student records are fetched directly from MySQL.

const initialStaff = [
  { id: "SF001", name: "Ramesh Kumar", email: "ramesh@gmail.com", role: "Canteen Manager", status: "Active" },
  { id: "SF002", name: "Anita Rao", email: "anita@gmail.com", role: "Kitchen Staff", status: "Active" },
  { id: "SF003", name: "Suresh B", email: "suresh@gmail.com", role: "Kitchen Staff", status: "Active" },
  { id: "SF004", name: "Meena S", email: "meena@gmail.com", role: "Canteen Manager", status: "Inactive" }
];

const navigation = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Students", icon: Users },
  { name: "Staff", icon: UserRoundCog },
  { name: "Orders", icon: ShoppingBag },
  { name: "Reports", icon: ChartNoAxesCombined },
  { name: "Demand Insights", icon: TrendingUp }
];

function AdminDashboard() {
  const [activePage, setActivePage] = useState("Overview");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [mobileMenu, setMobileMenu] = useState(false);

  // REAL DATABASE STUDENTS
  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(true);
  const [studentsError, setStudentsError] = useState("");

  const [staff, setStaff] = useState(initialStaff);

  // REAL DATABASE ORDERS
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedStaff, setSelectedStaff] = useState(null);

  const [editingStudent, setEditingStudent] = useState(false);
  const [editingStaff, setEditingStaff] = useState(false);
  const [showStaffForm, setShowStaffForm] = useState(false);

  const [showConfirm, setShowConfirm] = useState(null);

  const [studentForm, setStudentForm] = useState({
    name: "",
    email: ""
  });
const handleLogout = () => {
  localStorage.removeItem("grabbit_token");
  localStorage.removeItem("grabbit_user");
  window.location.href = "/login?role=admin";
};
  const [staffForm, setStaffForm] = useState({
    name: "",
    email: "",
    role: "Kitchen Staff"
  });
// AI DEMAND INSIGHTS
const [demandData, setDemandData] = useState(null);
const [demandLoading, setDemandLoading] = useState(true);
const [demandError, setDemandError] = useState("");
  // FETCH REAL STUDENTS FROM MYSQL
  useEffect(() => {
    let isMounted = true;

    const fetchStudents = async () => {
      try {
        const token = localStorage.getItem("grabbit_token");

        if (!token) {
          throw new Error("Authentication token not found. Please log in again.");
        }

        const response = await fetch(
          "http://localhost:5001/api/auth/students",
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to fetch students.");
        }

        const studentList = Array.isArray(data.data)
          ? data.data
          : [];

        if (isMounted) {
          const formattedStudents = studentList.map(student => ({
            id: student.user_id,
            name: student.name,
            email: student.email,
            orders: 0,
            status: "Active"
          }));

          setStudents(formattedStudents);
          setStudentsError("");

          // Update an open profile if the list refreshes.
          setSelectedStudent(current => {
            if (!current) return null;

            return formattedStudents.find(
              student => student.id === current.id
            ) || null;
          });
        }

      } catch (error) {
        console.error("Student fetch error:", error);

        if (isMounted) {
          setStudentsError(error.message);
        }

      } finally {
        if (isMounted) {
          setStudentsLoading(false);
        }
      }
    };

    fetchStudents();

    const interval = setInterval(fetchStudents, 10000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // FETCH REAL ORDERS FROM DATABASE
  useEffect(() => {
    let isMounted = true;

    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem("grabbit_token");

        if (!token) {
          throw new Error("Authentication token not found. Please log in again.");
        }

        const response = await fetch(
          "http://localhost:5001/api/orders",
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to fetch orders.");
        }

        const statusMap = {
          pending: "Received",
          received: "Received",
          accepted: "Preparing",
          preparing: "Preparing",
          ready: "Ready",
          completed: "Completed",
          cancelled: "Rejected",
          rejected: "Rejected"
        };

        const formattedOrders = (data.orders || []).map(order => {
          const orderItems = Array.isArray(order.items)
            ? order.items
            : [];

          const itemNames = orderItems.map(item =>
            item.food_name || item.name || "Food item"
          );

          return {
            id: `#GR${order.order_id}`,
            orderId: order.order_id,
            studentId: order.user_id,
            studentName:
              order.student_name ||
              `Student #${order.user_id}`,
            items: orderItems,
            item: itemNames.length > 0
              ? itemNames.join(", ")
              : "Order details unavailable",
            amount: Number(order.total_amount) || 0,
            status:
              statusMap[String(order.status).toLowerCase()] ||
              order.status,
            date: order.order_date
          };
        });

        if (isMounted) {
          setOrders(formattedOrders);
          setOrdersError("");
        }

      } catch (error) {
        console.error("Admin dashboard order fetch error:", error);

        if (isMounted) {
          setOrdersError(
            error.message || "Could not load database orders."
          );
        }

      } finally {
        if (isMounted) {
          setOrdersLoading(false);
        }
      }
    };

    fetchOrders();

    const interval = setInterval(fetchOrders, 10000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);
// FETCH AI DEMAND INSIGHTS
useEffect(() => {
  let isMounted = true;

  const fetchDemand = async () => {
    try {
      const token = localStorage.getItem("grabbit_token");

      if (!token) {
        throw new Error("Please log in again.");
      }

      const response = await fetch(
        "http://localhost:5001/api/demand",
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to fetch demand insights.");
      }

      if (isMounted) {
        setDemandData(data);
        setDemandError("");
      }

    } catch (error) {
      console.error("Demand insights fetch error:", error);

      if (isMounted) {
        setDemandError(error.message);
      }

    } finally {
      if (isMounted) {
        setDemandLoading(false);
      }
    }
  };

  fetchDemand();

  const interval = setInterval(fetchDemand, 30000);

  return () => {
    isMounted = false;
    clearInterval(interval);
  };
}, []);
  // STUDENT NAME LOOKUP
  const getStudentName = order => {
    return order.studentName || `Student #${order.studentId}`;
  };

  // SEARCH AND FILTERING
  const matchesSearch = text =>
    String(text).toLowerCase().includes(search.trim().toLowerCase());

  const filteredStudents = students.filter(student => {
    const matchesText = matchesSearch(
      `${student.name} ${student.email} ${student.id}`
    );

    const matchesStatus =
      statusFilter === "All" || student.status === statusFilter;

    return matchesText && matchesStatus;
  });

  const filteredStaff = staff.filter(member => {
    const matchesText = matchesSearch(
      `${member.name} ${member.email} ${member.role} ${member.id}`
    );

    const matchesStatus =
      statusFilter === "All" || member.status === statusFilter;

    return matchesText && matchesStatus;
  });

  const filteredOrders = orders.filter(order => {
    const matchesText = matchesSearch(
      `${order.id} ${getStudentName(order)} ${order.item} ${order.status}`
    );

    const matchesStatus =
      statusFilter === "All" || order.status === statusFilter;

    return matchesText && matchesStatus;
  });

  // FORM VALIDATION
  const isValidEmail = email =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const isDuplicateEmail = (email, records, currentId = null) =>
    records.some(record =>
      record.email.toLowerCase() === email.toLowerCase() &&
      record.id !== currentId
    );

  // STUDENT MANAGEMENT
  const openStudent = student => {
    setSelectedStudent(student);

    setStudentForm({
      name: student.name,
      email: student.email
    });

    setEditingStudent(false);
  };

  // Note: Student editing is currently local only.
  const saveStudent = () => {
    const name = studentForm.name.trim();
    const email = studentForm.email.trim();

    if (!name || !email) {
      alert("Please fill in all fields.");
      return;
    }

    if (!isValidEmail(email)) {
      alert("Please enter a valid email address.");
      return;
    }

    if (isDuplicateEmail(email, students, selectedStudent.id)) {
      alert("This email address is already registered.");
      return;
    }

    const updatedStudent = {
      ...selectedStudent,
      name,
      email
    };

    setStudents(previous =>
      previous.map(student =>
        student.id === selectedStudent.id
          ? updatedStudent
          : student
      )
    );

    setSelectedStudent(updatedStudent);
    setEditingStudent(false);

    alert("Student details updated locally. Database update is not connected yet.");
  };

  // STAFF MANAGEMENT
  const openStaff = member => {
    setSelectedStaff(member);

    setStaffForm({
      name: member.name,
      email: member.email,
      role: member.role
    });

    setEditingStaff(false);
  };

  const resetStaffForm = () => {
    setStaffForm({
      name: "",
      email: "",
      role: "Kitchen Staff"
    });

    setShowStaffForm(false);
    setEditingStaff(false);
    setSelectedStaff(null);
  };

  const saveStaff = () => {
    const name = staffForm.name.trim();
    const email = staffForm.email.trim();
    const role = staffForm.role;

    if (!name || !email || !role) {
      alert("Please fill in all fields.");
      return;
    }

    if (!isValidEmail(email)) {
      alert("Please enter a valid email address.");
      return;
    }

    const currentId = editingStaff ? selectedStaff.id : null;

    if (isDuplicateEmail(email, staff, currentId)) {
      alert("A staff member with this email already exists.");
      return;
    }

    if (editingStaff) {
      const updatedStaff = {
        ...selectedStaff,
        name,
        email,
        role
      };

      setStaff(previous =>
        previous.map(member =>
          member.id === selectedStaff.id ? updatedStaff : member
        )
      );

      setSelectedStaff(updatedStaff);
      setEditingStaff(false);

      alert("Staff details updated successfully.");
    } else {
      const nextNumber =
        staff.reduce((maximum, member) => {
          const number = Number(member.id.replace("SF", ""));
          return Math.max(maximum, number);
        }, 0) + 1;

      const newStaff = {
        id: `SF${String(nextNumber).padStart(3, "0")}`,
        name,
        email,
        role,
        status: "Active"
      };

      setStaff(previous => [...previous, newStaff]);
      resetStaffForm();

      alert("New staff member added successfully.");
    }
  };

  // ACCOUNT STATUS MANAGEMENT
  // Status changes are local only until account management APIs are added.
  const changeAccountStatus = () => {
    if (!showConfirm) return;

    const updatedStatus =
      showConfirm.status === "Active" ? "Inactive" : "Active";

    if (showConfirm.type === "Student") {
      const updatedStudent = {
        ...showConfirm,
        status: updatedStatus
      };

      setStudents(previous =>
        previous.map(student =>
          student.id === showConfirm.id ? updatedStudent : student
        )
      );

      if (selectedStudent?.id === showConfirm.id) {
        setSelectedStudent(updatedStudent);
      }
    } else {
      const updatedMember = {
        ...showConfirm,
        status: updatedStatus
      };

      setStaff(previous =>
        previous.map(member =>
          member.id === showConfirm.id ? updatedMember : member
        )
      );

      if (selectedStaff?.id === showConfirm.id) {
        setSelectedStaff(updatedMember);
      }
    }

    setShowConfirm(null);
  };

  // DYNAMIC DASHBOARD STATISTICS
  const totalStudents = students.length;
  const totalStaff = staff.length;
  const totalOrders = orders.length;

  const totalRevenue = orders.reduce(
    (total, order) => total + order.amount,
    0
  );

  const pendingOrders = orders.filter(order =>
    ["Received", "Preparing"].includes(order.status)
  ).length;

  const completedOrders = orders.filter(
    order => order.status === "Completed"
  ).length;

  // REPORT CALCULATIONS
  const averageOrderValue =
    totalOrders > 0 ? totalRevenue / totalOrders : 0;

  // POPULAR FOOD ITEMS
  const popularItemsMap = {};

  orders.forEach(order => {
    order.items.forEach(item => {
      const name = item.food_name || item.name || "Unknown item";
      const quantity = Number(item.quantity) || 0;
      const price = Number(item.price) || 0;

      if (!popularItemsMap[name]) {
        popularItemsMap[name] = {
          name,
          count: 0,
          revenue: 0
        };
      }

      popularItemsMap[name].count += quantity;
      popularItemsMap[name].revenue += quantity * price;
    });
  });

  const popularItems = Object.values(popularItemsMap)
    .sort((a, b) => b.count - a.count);

  // TABLE COMPONENT
  const renderTable = (headers, rows) => (
    <div className="admin-table-wrapper">
      <table className="admin-table">
        <thead>
          <tr>
            {headers.map(header => (
              <th key={header}>{header}</th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.length > 0 ? rows : (
            <tr>
              <td colSpan={headers.length} className="admin-empty">
                No matching records found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );

  // SEARCH AND STATUS FILTER CONTROLS
  const renderFilters = statuses => (
    <div className="admin-filter-row">
      <Filter size={16} />

      <select
        value={statusFilter}
        onChange={e => setStatusFilter(e.target.value)}
        aria-label="Filter by status"
      >
        {statuses.map(status => (
          <option key={status} value={status}>
            {status === "All" ? "All Statuses" : status}
          </option>
        ))}
      </select>
    </div>
  );

  // PAGE CONTENT
  const renderContent = () => {
    switch (activePage) {

      // AI DEMAND INSIGHTS
      case "Demand Insights": {
        const predictions = demandData?.predictions || [];
        const categories = demandData?.categoryDemand || [];
        const popular = demandData?.popularFoods || [];

        const maxCategoryDemand = Math.max(
          ...categories.map(category => category.total_sold),
          1
        );

        const highDemandFoods = predictions.filter(
          food => food.predicted_demand > 0
        );

        return (
          <>
            <section className="admin-panel-card">
              <div className="admin-card-heading">
                <div>
                  <span className="admin-eyebrow">
                    <Sparkles size={14} /> GRABBIT INTELLIGENCE
                  </span>
                  <h2>Food Demand Insights</h2>
                  <p>
                    Understand food popularity and estimate daily
                    preparation requirements.
                  </p>
                </div>
              </div>

              {demandError && (
                <p role="alert">{demandError}</p>
              )}

              {demandLoading ? (
                <p>Analysing food demand...</p>
              ) : demandData ? (
                <>
                  <div className="report-grid">
                    <div>
                      <span>Total Portions Sold</span>
                      <h2>
                        {demandData.summary.totalPortionsSold}
                      </h2>
                    </div>

                    <div>
                      <span>Food Items Analysed</span>
                      <h2>
                        {demandData.summary.totalFoodItems}
                      </h2>
                    </div>

                    <div>
                      <span>Top Selling Dish</span>
                      <h2>
                        {demandData.summary.topFood?.food_name || "N/A"}
                      </h2>
                    </div>

                    <div>
                      <span>Active Ordering Days</span>
                      <h2>
                        {demandData.summary.activeDays}
                      </h2>
                    </div>
                  </div>

                  {demandData.summary.dataQuality ===
                    "Limited historical data" && (
                    <div
                      style={{
                        padding: "14px 16px",
                        marginTop: "20px",
                        borderRadius: "10px",
                        background: "#fff5e8",
                        color: "#865b25",
                        fontSize: "14px"
                      }}
                    >
                      <strong>Limited historical data</strong>
                      <p style={{ margin: "5px 0 0" }}>
                        Predictions are preliminary because Grabbit
                        needs more completed orders to produce
                        reliable estimates.
                      </p>
                    </div>
                  )}
                </>
              ) : (
                <p>No demand information available.</p>
              )}
            </section>

            {demandData && (
              <>
                <section className="admin-panel-card">
                  <span className="admin-eyebrow">
                    CATEGORY PERFORMANCE
                  </span>
                  <h2>Category Demand</h2>
                  <p>
                    Total portions sold in each food category.
                  </p>

                  {categories.map(category => (
                    <div
                      key={category.category_name}
                      style={{ margin: "20px 0" }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          marginBottom: "8px"
                        }}
                      >
                        <strong>{category.category_name}</strong>
                        <strong>{category.total_sold} portions</strong>
                      </div>

                      <div
                        style={{
                          height: "10px",
                          background: "#f0eee9",
                          borderRadius: "20px",
                          overflow: "hidden"
                        }}
                      >
                        <div
                          style={{
                            width: `${
                              (category.total_sold /
                                maxCategoryDemand) * 100
                            }%`,
                            height: "100%",
                            background: "#e99a62",
                            borderRadius: "20px",
                            transition: "width 0.3s ease"
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </section>

                <section className="admin-panel-card">
                  <span className="admin-eyebrow">
                    HISTORICAL PERFORMANCE
                  </span>
                  <h2>Most Demanded Dishes</h2>

                  {popular.length > 0 ? (
                    popular.map((food, index) => (
                      <div
                        className="popular-food"
                        key={food.food_id}
                      >
                        <span>
                          {index + 1}. {food.food_name}
                          <small
                            style={{
                              display: "block",
                              color: "#888",
                              marginTop: "4px"
                            }}
                          >
                            {food.category_name}
                          </small>
                        </span>

                        <strong>
                          {food.total_sold} portions
                        </strong>
                      </div>
                    ))
                  ) : (
                    <p>No completed orders available yet.</p>
                  )}
                </section>

                <section className="admin-panel-card">
                  <span className="admin-eyebrow">
                    <TrendingUp size={14} /> BASELINE FORECAST
                  </span>
                  <h2>Predicted Food Demand</h2>
                  <p>
                    Estimated portions per active ordering day,
                    based on the last seven days.
                  </p>

                  {predictions.length === 0 ? (
                    <p>
                      No recent completed orders available for
                      calculating predictions.
                    </p>
                  ) : (
                    predictions.map(food => (
                      <div
                        className="popular-food"
                        key={food.food_id}
                      >
                        <span>
                          <strong>{food.food_name}</strong>
                          <small
                            style={{
                              display: "block",
                              color: "#888",
                              marginTop: "4px"
                            }}
                          >
                            {food.recent_sold} portions sold recently
                          </small>
                        </span>

                        <strong>
                          {food.predicted_demand} portions/day
                        </strong>
                      </div>
                    ))
                  )}
                </section>

                <section className="admin-panel-card">
                  <span className="admin-eyebrow">
                    <PackageCheck size={14} /> KITCHEN PLANNING
                  </span>
                  <h2>Preparation Suggestions</h2>
                  <p>
                    Suggested preparation quantities based on
                    the current baseline estimates.
                  </p>

                  {highDemandFoods.length === 0 ? (
                    <p>
                      Not enough recent demand to suggest
                      preparation quantities.
                    </p>
                  ) : (
                    highDemandFoods.map(food => (
                      <div
                        className="popular-food"
                        key={food.food_id}
                      >
                        <span>{food.food_name}</span>
                        <strong>
                          Prepare approximately{" "}
                          {food.predicted_demand} portions
                        </strong>
                      </div>
                    ))
                  )}
                </section>
              </>
            )}
          </>
        );
      }

      // STUDENTS
      case "Students":

        if (selectedStudent) {
          return (
            <section className="admin-panel-card student-detail">

              <button
                className="student-back"
                onClick={() => {
                  setSelectedStudent(null);
                  setEditingStudent(false);
                }}
              >
                <ArrowLeft size={16} /> Back to Students
              </button>

              <div className="admin-card-heading">
                <div>
                  <span className="admin-eyebrow">STUDENT PROFILE</span>
                  <h2>{selectedStudent.name}</h2>
                  <p>Student ID: {selectedStudent.id}</p>
                </div>

                <span className={`admin-status ${selectedStudent.status.toLowerCase()}`}>
                  {selectedStudent.status}
                </span>
              </div>

              {editingStudent ? (
                <div className="student-edit-form">
                  <label>
                    Student Name
                    <input
                      value={studentForm.name}
                      onChange={e =>
                        setStudentForm({
                          ...studentForm,
                          name: e.target.value
                        })
                      }
                    />
                  </label>

                  <label>
                    Email Address
                    <input
                      type="email"
                      value={studentForm.email}
                      onChange={e =>
                        setStudentForm({
                          ...studentForm,
                          email: e.target.value
                        })
                      }
                    />
                  </label>

                  <div className="student-actions">
                    <button className="admin-action-btn save" onClick={saveStudent}>
                      Save Changes
                    </button>

                    <button
                      className="admin-action-btn cancel"
                      onClick={() => setEditingStudent(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="student-detail-grid">
                    <div>
                      <span>Student ID</span>
                      <strong>{selectedStudent.id}</strong>
                    </div>

                    <div>
                      <span>Full Name</span>
                      <strong>{selectedStudent.name}</strong>
                    </div>

                    <div>
                      <span>Email Address</span>
                      <strong>{selectedStudent.email}</strong>
                    </div>

                    <div>
                      <span>Total Orders</span>
                      <strong>{selectedStudent.orders}</strong>
                    </div>

                    <div>
                      <span>Account Status</span>
                      <strong>{selectedStudent.status}</strong>
                    </div>
                  </div>

                  <div className="student-actions">
                    <button
                      className="admin-action-btn save"
                      onClick={() => setEditingStudent(true)}
                    >
                      <Pencil size={15} /> Edit Details
                    </button>

                    <button
                      className={`admin-action-btn ${
                        selectedStudent.status === "Active"
                          ? "deactivate"
                          : "activate"
                      }`}
                      onClick={() =>
                        setShowConfirm({
                          ...selectedStudent,
                          type: "Student"
                        })
                      }
                    >
                      {selectedStudent.status === "Active"
                        ? <><UserX size={15} /> Deactivate Account</>
                        : <><UserCheck size={15} /> Activate Account</>
                      }
                    </button>
                  </div>
                </>
              )}
            </section>
          );
        }

        return (
          <section className="admin-panel-card">
            <div className="admin-card-heading">
              <div>
                <span className="admin-eyebrow">USER MANAGEMENT</span>
                <h2>Student Directory</h2>
                <p>View and manage registered students.</p>
              </div>
            </div>

            {renderFilters(["All", "Active", "Inactive"])}

            {studentsError && (
              <p role="alert">{studentsError}</p>
            )}

            {studentsLoading ? (
              <p>Loading registered students...</p>
            ) : (
              renderTable(
                ["STUDENT ID", "NAME", "EMAIL", "ORDERS", "STATUS", "ACTIONS"],
                filteredStudents.map(student => (
                  <tr key={student.id}>
                    <td>{student.id}</td>
                    <td className="admin-name">{student.name}</td>
                    <td>{student.email}</td>
                    <td>{student.orders}</td>
                    <td>
                      <span className={`admin-status ${student.status.toLowerCase()}`}>
                        {student.status}
                      </span>
                    </td>
                    <td>
                      <button
                        className="student-view-btn"
                        onClick={() => openStudent(student)}
                      >
                        <Eye size={15} /> View
                      </button>
                    </td>
                  </tr>
                ))
              )
            )}
          </section>
        );

      // STAFF
      case "Staff":

        if (selectedStaff) {
          return (
            <section className="admin-panel-card student-detail">
              <button
                className="student-back"
                onClick={() => {
                  setSelectedStaff(null);
                  setEditingStaff(false);
                }}
              >
                <ArrowLeft size={16} /> Back to Staff
              </button>

              <div className="admin-card-heading">
                <div>
                  <span className="admin-eyebrow">STAFF PROFILE</span>
                  <h2>{selectedStaff.name}</h2>
                  <p>Staff ID: {selectedStaff.id}</p>
                </div>

                <span className={`admin-status ${selectedStaff.status.toLowerCase()}`}>
                  {selectedStaff.status}
                </span>
              </div>

              {editingStaff ? (
                <div className="student-edit-form">
                  <label>
                    Full Name
                    <input
                      value={staffForm.name}
                      onChange={e =>
                        setStaffForm({
                          ...staffForm,
                          name: e.target.value
                        })
                      }
                    />
                  </label>

                  <label>
                    Email Address
                    <input
                      type="email"
                      value={staffForm.email}
                      onChange={e =>
                        setStaffForm({
                          ...staffForm,
                          email: e.target.value
                        })
                      }
                    />
                  </label>

                  <label>
                    Staff Role
                    <select
                      value={staffForm.role}
                      onChange={e =>
                        setStaffForm({
                          ...staffForm,
                          role: e.target.value
                        })
                      }
                    >
                      <option value="Canteen Manager">Canteen Manager</option>
                      <option value="Kitchen Staff">Kitchen Staff</option>
                    </select>
                  </label>

                  <div className="student-actions">
                    <button className="admin-action-btn save" onClick={saveStaff}>
                      Save Changes
                    </button>

                    <button
                      className="admin-action-btn cancel"
                      onClick={() => setEditingStaff(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="student-detail-grid">
                    <div>
                      <span>Staff ID</span>
                      <strong>{selectedStaff.id}</strong>
                    </div>

                    <div>
                      <span>Full Name</span>
                      <strong>{selectedStaff.name}</strong>
                    </div>

                    <div>
                      <span>Email Address</span>
                      <strong>{selectedStaff.email}</strong>
                    </div>

                    <div>
                      <span>Role</span>
                      <strong>{selectedStaff.role}</strong>
                    </div>

                    <div>
                      <span>Account Status</span>
                      <strong>{selectedStaff.status}</strong>
                    </div>
                  </div>

                  <div className="student-actions">
                    <button
                      className="admin-action-btn save"
                      onClick={() => {
                        setStaffForm({
                          name: selectedStaff.name,
                          email: selectedStaff.email,
                          role: selectedStaff.role
                        });
                        setEditingStaff(true);
                      }}
                    >
                      <Pencil size={15} /> Edit Details
                    </button>

                    <button
                      className={`admin-action-btn ${
                        selectedStaff.status === "Active"
                          ? "deactivate"
                          : "activate"
                      }`}
                      onClick={() =>
                        setShowConfirm({
                          ...selectedStaff,
                          type: "Staff"
                        })
                      }
                    >
                      {selectedStaff.status === "Active"
                        ? <><UserX size={15} /> Deactivate Account</>
                        : <><UserCheck size={15} /> Activate Account</>
                      }
                    </button>
                  </div>
                </>
              )}
            </section>
          );
        }

        return (
          <section className="admin-panel-card">
            <div className="admin-card-heading">
              <div>
                <span className="admin-eyebrow">WORKFORCE MANAGEMENT</span>
                <h2>Staff Directory</h2>
                <p>Add and manage canteen staff members.</p>
              </div>

              <button
                className="admin-action-btn save"
                onClick={() => {
                  setShowStaffForm(true);
                  setSelectedStaff(null);
                }}
              >
                <Plus size={16} /> Add Staff
              </button>
            </div>

            {showStaffForm && (
              <div className="admin-panel-card">
                <h2>Add New Staff Member</h2>

                <div className="student-edit-form">
                  <label>
                    Full Name
                    <input
                      value={staffForm.name}
                      onChange={e =>
                        setStaffForm({
                          ...staffForm,
                          name: e.target.value
                        })
                      }
                      placeholder="Enter staff name"
                    />
                  </label>

                  <label>
                    Email Address
                    <input
                      type="email"
                      value={staffForm.email}
                      onChange={e =>
                        setStaffForm({
                          ...staffForm,
                          email: e.target.value
                        })
                      }
                      placeholder="Enter email address"
                    />
                  </label>

                  <label>
                    Staff Role
                    <select
                      value={staffForm.role}
                      onChange={e =>
                        setStaffForm({
                          ...staffForm,
                          role: e.target.value
                        })
                      }
                    >
                      <option value="Canteen Manager">Canteen Manager</option>
                      <option value="Kitchen Staff">Kitchen Staff</option>
                    </select>
                  </label>

                  <div className="student-actions">
                    <button className="admin-action-btn save" onClick={saveStaff}>
                      Add Staff Member
                    </button>

                    <button className="admin-action-btn cancel" onClick={resetStaffForm}>
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}

            {renderFilters(["All", "Active", "Inactive"])}

            {renderTable(
              ["STAFF ID", "NAME", "EMAIL", "ROLE", "STATUS", "ACTIONS"],
              filteredStaff.map(member => (
                <tr key={member.id}>
                  <td>{member.id}</td>
                  <td className="admin-name">{member.name}</td>
                  <td>{member.email}</td>
                  <td>{member.role}</td>
                  <td>
                    <span className={`admin-status ${member.status.toLowerCase()}`}>
                      {member.status}
                    </span>
                  </td>
                  <td>
                    <button
                      className="student-view-btn"
                      onClick={() => openStaff(member)}
                    >
                      <Eye size={15} /> View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </section>
        );

      // ORDERS
      case "Orders":

        return (
          <section className="admin-panel-card">
            <div className="admin-card-heading">
              <div>
                <span className="admin-eyebrow">ORDER MONITORING</span>
                <h2>All Orders</h2>
                <p>Monitor orders across the application.</p>
              </div>
            </div>

            {ordersError && <p role="alert">{ordersError}</p>}

            {renderFilters([
              "All",
              "Received",
              "Preparing",
              "Ready",
              "Completed",
              "Rejected"
            ])}

            {ordersLoading ? (
              <p>Loading orders...</p>
            ) : (
              renderTable(
                ["ORDER ID", "STUDENT", "ITEM", "AMOUNT", "STATUS"],
                filteredOrders.map(order => (
                  <tr key={order.orderId}>
                    <td>{order.id}</td>
                    <td className="admin-name">
                      {getStudentName(order)}
                    </td>
                    <td>{order.item}</td>
                    <td>₹{order.amount.toFixed(2)}</td>
                    <td>
                      <span className={`admin-status ${order.status.toLowerCase()}`}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))
              )
            )}
          </section>
        );

      // REPORTS
      case "Reports":

        return (
          <>
            <section className="admin-panel-card">
              <span className="admin-eyebrow">PERFORMANCE OVERVIEW</span>
              <h2>Reports & Analytics</h2>
              <p>Statistics calculated from live database order records.</p>

              {ordersError && <p role="alert">{ordersError}</p>}

              <div className="report-grid">
                <div>
                  <span>Total Sales</span>
                  <h2>₹{totalRevenue.toLocaleString("en-IN")}</h2>
                </div>

                <div>
                  <span>Total Orders</span>
                  <h2>{ordersLoading ? "..." : totalOrders}</h2>
                </div>

                <div>
                  <span>Average Order Value</span>
                  <h2>₹{averageOrderValue.toFixed(2)}</h2>
                </div>

                <div>
                  <span>Completed Orders</span>
                  <h2>{completedOrders}</h2>
                </div>

                <div>
                  <span>Pending Orders</span>
                  <h2>{pendingOrders}</h2>
                </div>
              </div>
            </section>

            <section className="admin-panel-card">
              <span className="admin-eyebrow">FOOD INSIGHTS</span>
              <h2>Popular Food Items</h2>

              {ordersLoading ? (
                <p>Loading food insights...</p>
              ) : popularItems.length > 0 ? (
                popularItems.map(item => (
                  <div className="popular-food" key={item.name}>
                    <span>{item.name}</span>
                    <strong>
                      {item.count} sold · ₹{item.revenue.toFixed(2)}
                    </strong>
                  </div>
                ))
              ) : (
                <p>No food item data available yet.</p>
              )}
            </section>
          </>
        );

      // OVERVIEW
      default:

        return (
          <>
            <div className="admin-stats">
              <div className="admin-stat-card">
                <div className="admin-stat-icon green">
                  <Users />
                </div>
                <span>Total Students</span>
                <h2>{studentsLoading ? "..." : totalStudents}</h2>
                <small>Registered student accounts</small>
              </div>

              <div className="admin-stat-card">
                <div className="admin-stat-icon orange">
                  <UserRoundCog />
                </div>
                <span>Total Staff</span>
                <h2>{totalStaff}</h2>
                <small>Demo staff records</small>
              </div>

              <div className="admin-stat-card">
                <div className="admin-stat-icon yellow">
                  <ShoppingBag />
                </div>
                <span>Total Orders</span>
                <h2>{ordersLoading ? "..." : totalOrders}</h2>
                <small>Live database order records</small>
              </div>

              <div className="admin-stat-card">
                <div className="admin-stat-icon purple">
                  <IndianRupee />
                </div>
                <span>Total Revenue</span>
                <h2>₹{totalRevenue.toLocaleString("en-IN")}</h2>
                <small>Calculated from database orders</small>
              </div>
            </div>

            <div className="admin-content-grid">
              <section className="admin-panel-card">
                <div className="admin-card-heading">
                  <div>
                    <span className="admin-eyebrow">APPLICATION ACTIVITY</span>
                    <h2>Recent Orders</h2>
                  </div>

                  <button onClick={() => {
                    setActivePage("Orders");
                    setSearch("");
                    setStatusFilter("All");
                  }}>
                    View all →
                  </button>
                </div>

                {ordersError && <p role="alert">{ordersError}</p>}

                {ordersLoading ? (
                  <p>Loading orders...</p>
                ) : orders.length === 0 ? (
                  <p>No orders available.</p>
                ) : (
                  orders.slice(0, 4).map(order => (
                    <div className="admin-order-row" key={order.orderId}>
                      <div className="order-icon">
                        <ShoppingBag size={18} />
                      </div>

                      <div className="order-details">
                        <strong>{getStudentName(order)}</strong>
                        <span>Order {order.id} · {order.item}</span>
                      </div>

                      <div className="order-amount">
                        <strong>₹{order.amount.toFixed(2)}</strong>
                        <span>{order.status}</span>
                      </div>
                    </div>
                  ))
                )}
              </section>

              <section className="admin-panel-card">
                <span className="admin-eyebrow">QUICK OVERVIEW</span>
                <h2>Platform Health</h2>

                <div className="health-item">
                  <CheckCircle2 />
                  <div>
                    <strong>Student accounts</strong>
                    <span>
                      {studentsLoading
                        ? "Loading..."
                        : `${students.length} registered accounts`}
                    </span>
                  </div>
                </div>

                <div className="health-item">
                  <CheckCircle2 />
                  <div>
                    <strong>Staff accounts</strong>
                    <span>
                      {staff.filter(member => member.status === "Active").length}
                      {" "}active demo staff members
                    </span>
                  </div>
                </div>

                <div className="health-item">
                  <Clock />
                  <div>
                    <strong>Pending orders</strong>
                    <span>{pendingOrders} orders require monitoring</span>
                  </div>
                </div>
              </section>
            </div>
          </>
        );
    }
  };

  // MAIN DASHBOARD
  return (
    <div className="admin-layout">

      <aside className={`admin-sidebar ${mobileMenu ? "open" : ""}`}>

        <div className="admin-brand">
          <img src={grabbitLogo} alt="Grabbit Logo" />

          <button
            className="mobile-close"
            onClick={() => setMobileMenu(false)}
            aria-label="Close menu"
          >
            <X />
          </button>
        </div>

        <p className="sidebar-label">MAIN MENU</p>

        <nav>
          {navigation.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`admin-nav-item ${activePage === item.name ? "active" : ""}`}
                onClick={() => {
                  setActivePage(item.name);
                  setSearch("");
                  setStatusFilter("All");
                  setSelectedStudent(null);
                  setSelectedStaff(null);
                  setEditingStudent(false);
                  setEditingStaff(false);
                  setShowStaffForm(false);
                  setMobileMenu(false);
                }}
              >
                <Icon size={19} />
                {item.name}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
  <div className="admin-profile">
    <div className="profile-avatar">A</div>

    <div>
      <strong>Administrator</strong>
      <span>System Admin</span>
    </div>
  </div>

  <button className="admin-logout-btn" onClick={handleLogout}>
    <LogOut size={18} />
    <span>Logout</span>
  </button>
</div>

      </aside>

      <main className="admin-main">

        <header className="admin-topbar">

          <button
            className="mobile-menu"
            onClick={() => setMobileMenu(true)}
            aria-label="Open menu"
          >
            <Menu />
          </button>

          <div className="admin-page-title">
            <span className="admin-eyebrow">GRABBIT / MANAGEMENT</span>
            <h1>{activePage}</h1>
          </div>

          <div className="admin-top-actions">

            <div className="admin-search">
              <Search size={17} />

              <input
                placeholder={`Search ${activePage.toLowerCase()}...`}
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <button
              className="notification-button"
              aria-label="Notifications"
            >
              <Bell size={19} />
            </button>

            <div className="top-profile">
              <div className="profile-avatar">A</div>
              <ChevronDown size={15} />
            </div>

          </div>

        </header>

        <div className="admin-page-content">

          <div className="admin-welcome">
            <div>
              <span className="admin-eyebrow">GOOD FOOD. ZERO WAITING.</span>
              <h2>Welcome back, <span>Admin!</span></h2>
              <p>Here's what's happening across Grabbit today.</p>
            </div>
          </div>

          {renderContent()}

          <footer className="admin-footer">
            GRABBIT ADMIN PANEL
          </footer>

        </div>

      </main>

      {/* ACCOUNT STATUS CONFIRMATION */}
      {showConfirm && (
        <div className="admin-modal-overlay">

          <div className="admin-confirm-modal">

            <h2>
              {showConfirm.status === "Active"
                ? `Deactivate ${showConfirm.type}?`
                : `Activate ${showConfirm.type}?`}
            </h2>

            <p>
              Are you sure you want to{" "}
              {showConfirm.status === "Active" ? "deactivate" : "activate"}{" "}
              {showConfirm.name}'s account?
            </p>

            <div className="student-actions">

              <button
                className="admin-action-btn cancel"
                onClick={() => setShowConfirm(null)}
              >
                Cancel
              </button>

              <button
                className={`admin-action-btn ${
                  showConfirm.status === "Active"
                    ? "deactivate"
                    : "activate"
                }`}
                onClick={changeAccountStatus}
              >
                Confirm
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}

export default AdminDashboard;
