import { useMemo, useState } from "react";
import {
  Activity,
  BriefcaseBusiness,
  Building2,
  CalendarCheck,
  CircleUserRound,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Search,
  Users,
  X,
  Check,
  XCircle,
  Pencil, 
  Trash2,
  ClipboardList,
} from "lucide-react";
import { Toaster, toast } from "react-hot-toast";
import { AppProvider, useApp } from "./context/AppContext";
import api from "./utils/api";
import Auth from "./components/Auth";

const cn = (...x) => x.filter(Boolean).join(" ");
const input =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";
const button =
  "inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-medium transition";

function Shell() {
  const {
    user,
    logout,
    loading,
    refresh,
    employees,
    departments,
    leaves,
    attendance,
  } = useApp();
  const [page, setPage] = useState("Dashboard"),
    [mobile, setMobile] = useState(false),
    [query, setQuery] = useState(""),
    [modal, setModal] = useState(null);
  const admin = user?.role === "admin";
  const nav = [
    ["Dashboard", LayoutDashboard],
    ...(admin
      ? [
          ["Employees", Users],
          ["Departments", Building2],
        ]
      : []),
    ["Attendance", CalendarCheck],
    ["Leave Management", ClipboardList],
    ["Profile", CircleUserRound],
  ];
  const filteredEmployees = useMemo(
    () =>
      employees.filter((e) =>
        `${e.fullName} ${e.email} ${e.department?.name || ""}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [employees, query],
  );
  const save = async (url, data, method = "post") => {
    try {
      const res = await api[method](url, data);
      await refresh();
      toast.success("Saved successfully");
      setModal(null);
      return res.data;
    } catch (e) {
      toast.error(e.response?.data?.message || "Unable to save");
    }
  };
  const remove = async (url) => {
    if (!confirm("Delete this record?")) return;
    try {
      await api.delete(url);
      await refresh();
      toast.success("Record deleted");
    } catch (e) {
      toast.error(e.response?.data?.message || "Unable to delete");
    }
  };
  const open = (type, item = null) => setModal({ type, item });
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <Toaster position="top-right" />
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:translate-x-0",
          mobile ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
          <div className="flex items-center gap-2.5">
            <div className="rounded-lg bg-indigo-600 p-2 text-white">
              <BriefcaseBusiness size={18} />
            </div>
            <b className="text-lg">PeopleDesk</b>
          </div>
          <button className="lg:hidden" onClick={() => setMobile(false)}>
            <X />
          </button>
        </div>
        <div className="px-4 py-5">
          <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>
          <nav className="mt-3 space-y-1">
            {nav.map(([label, Icon]) => (
              <button
                key={label}
                onClick={() => {
                  setPage(label);
                  setMobile(false);
                }}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium",
                  page === label
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-50",
                )}
              >
                <Icon size={18} />
                {label}
              </button>
            ))}
          </nav>
        </div>
        <div className="mt-auto border-t border-slate-100 p-4">
          <div className="flex items-center gap-3 rounded-lg bg-slate-50 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700">
              {user?.fullName?.[0] || "U"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{user?.fullName}</p>
              <p className="text-xs capitalize text-slate-500">{user?.role}</p>
            </div>
            <button
              title="Logout"
              onClick={logout}
              className="text-slate-400 hover:text-rose-600"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>
      {mobile && (
        <div
          className="fixed inset-0 z-20 bg-slate-900/30 lg:hidden"
          onClick={() => setMobile(false)}
        />
      )}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobile(true)} className="lg:hidden">
              <Menu />
            </button>
            <h1 className="font-semibold">{page}</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-slate-500 sm:block">
              {new Date().toLocaleDateString(undefined, {
                weekday: "short",
                month: "short",
                day: "numeric",
              })}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold">
              {user?.fullName?.[0]}
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-7xl p-4 sm:p-8">
          {loading ? (
            <div className="py-20 text-center text-slate-500">
              Loading your workspace…
            </div>
          ) : (
            <>
              {page === "Dashboard" && (
                <Dashboard
                  admin={admin}
                  user={user}
                  employees={employees}
                  departments={departments}
                  attendance={attendance}
                  leaves={leaves}
                  setPage={setPage}
                />
              )}
              {page === "Employees" && (
                <>
                  <SectionHead
                    title="Employees"
                    description="Manage your team members and their details."
                    action={
                      <button
                        className={`${button} bg-indigo-600 text-white hover:bg-indigo-700`}
                        onClick={() => open("employee")}
                      >
                        <Plus size={17} /> Add employee
                      </button>
                    }
                  />
                  <div className="mb-4 flex flex-wrap items-center gap-3">
                    <div className="flex min-w-60 flex-1 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3">
                      <Search size={17} className="text-slate-400" />
                      <input
                        className="w-full py-2.5 text-sm outline-none"
                        placeholder="Search name, email or department"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                      />
                    </div>
                    <select
                      className={input + " w-auto"}
                      onChange={(e) => setQuery(e.target.value)}
                    >
                      <option value="">All departments</option>
                      {departments.map((d) => (
                        <option key={d._id} value={d.name}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <DataTable
                    headers={[
                      "Employee",
                      "Department",
                      "Designation",
                      "Joined",
                      "Role",
                      "Actions",
                    ]}
                    empty="No employees found"
                  >
                    <tbody>
                      {filteredEmployees.map((e) => (
                        <tr key={e._id} className="border-t border-slate-100">
                          <td className="px-5 py-3">
                            <b className="block text-sm">{e.fullName}</b>
                            <span className="text-xs text-slate-500">
                              {e.email}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-sm">
                            {e.department?.name || "—"}
                          </td>
                          <td className="px-5 py-3 text-sm">
                            {e.designation || "—"}
                          </td>
                          <td className="px-5 py-3 text-sm">
                            {e.joiningDate
                              ? new Date(e.joiningDate).toLocaleDateString()
                              : "—"}
                          </td>
                          <td className="px-5 py-3">
                            <Badge value={e.role} />
                          </td>
                          <td className="px-5 py-3">
                            <Actions
                              edit={() => open("employee", e)}
                              del={() => remove(`/employees/${e._id}`)}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </DataTable>
                </>
              )}
              {page === "Departments" && (
                <>
                  <SectionHead
                    title="Departments"
                    description="Organize teams across your organization."
                    action={
                      <button
                        className={`${button} bg-indigo-600 text-white`}
                        onClick={() => open("department")}
                      >
                        <Plus size={17} /> Add department
                      </button>
                    }
                  />
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {departments.map((d) => (
                      <div
                        key={d._id}
                        className="rounded-xl border border-slate-200 bg-white p-5"
                      >
                        <div className="flex items-start justify-between">
                          <div className="rounded-lg bg-indigo-50 p-2.5 text-indigo-600">
                            <Building2 size={20} />
                          </div>
                          <Actions
                            edit={() => open("department", d)}
                            del={() => remove(`/departments/${d._id}`)}
                          />
                        </div>
                        <h3 className="mt-4 font-semibold">{d.name}</h3>
                        <p className="mt-1 min-h-10 text-sm text-slate-500">
                          {d.description || "No description provided."}
                        </p>
                        <p className="mt-3 text-xs text-slate-400">
                          {
                            employees.filter((e) => e.department?._id === d._id)
                              .length
                          }{" "}
                          team members
                        </p>
                      </div>
                    ))}
                  </div>
                  {!departments.length && (
                    <Empty
                      title="No departments yet"
                      action="Add your first department"
                      onClick={() => open("department")}
                    />
                  )}
                </>
              )}
              {page === "Attendance" && (
                <>
                  <SectionHead
                    title="Attendance"
                    description="Daily attendance records for your team."
                    action={
                      admin ? (
                        <button
                          className={`${button} bg-indigo-600 text-white`}
                          onClick={() => open("attendance")}
                        >
                          <Plus size={17} /> Mark attendance
                        </button>
                      ) : null
                    }
                  />
                  <DataTable
                    headers={["Employee", "Date", "Status"]}
                    empty="No attendance records yet"
                  >
                    <tbody>
                      {attendance.map((a) => (
                        <tr key={a._id} className="border-t border-slate-100">
                          <td className="px-5 py-3 text-sm font-medium">
                            {a.employee?.fullName || "—"}
                          </td>
                          <td className="px-5 py-3 text-sm">
                            {new Date(a.date).toLocaleDateString()}
                          </td>
                          <td className="px-5 py-3">
                            <Badge value={a.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </DataTable>
                </>
              )}
              {page === "Leave Management" && (
                <>
                  <SectionHead
                    title="Leave management"
                    description={
                      admin
                        ? "Review and manage employee leave requests."
                        : "Submit a request and track its status."
                    }
                    action={
                      !admin ? (
                        <button
                          className={`${button} bg-indigo-600 text-white`}
                          onClick={() => open("leave")}
                        >
                          <Plus size={17} /> Request leave
                        </button>
                      ) : null
                    }
                  />
                  <DataTable
                    headers={[
                      "Employee",
                      "Leave type",
                      "Dates",
                      "Reason",
                      "Status",
                      ...(admin ? ["Actions"] : []),
                    ]}
                    empty="No leave requests yet"
                  >
                    <tbody>
                      {leaves.map((l) => (
                        <tr key={l._id} className="border-t border-slate-100">
                          <td className="px-5 py-3 text-sm font-medium">
                            {l.employee?.fullName || "You"}
                          </td>
                          <td className="px-5 py-3 text-sm">{l.leaveType}</td>
                          <td className="px-5 py-3 text-sm">
                            {new Date(l.startDate).toLocaleDateString()} –{" "}
                            {new Date(l.endDate).toLocaleDateString()}
                          </td>
                          <td className="max-w-48 truncate px-5 py-3 text-sm text-slate-500">
                            {l.reason}
                          </td>
                          <td className="px-5 py-3">
                            <Badge value={l.status} />
                          </td>
                          {admin && (
                            <td className="px-5 py-3">
                              {l.status === "pending" && (
                                <div className="flex gap-1">
                                  <button
                                    title="Approve"
                                    onClick={() =>
                                      save(
                                        `/leaves/${l._id}/status`,
                                        { status: "approved" },
                                        "patch",
                                      )
                                    }
                                    className="rounded p-1.5 text-emerald-600 hover:bg-emerald-50"
                                  >
                                    <Check size={17} />
                                  </button>
                                  <button
                                    title="Reject"
                                    onClick={() =>
                                      save(
                                        `/leaves/${l._id}/status`,
                                        { status: "rejected" },
                                        "patch",
                                      )
                                    }
                                    className="rounded p-1.5 text-rose-600 hover:bg-rose-50"
                                  >
                                    <XCircle size={17} />
                                  </button>
                                </div>
                              )}
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </DataTable>
                </>
              )}
              {page === "Profile" && (
                <Profile
                  user={user}
                  save={async (data) => {
                    try {
                      const { data: userData } = await api.patch(
                        "/auth/profile",
                        data,
                      );
                      localStorage.setItem(
                        "ems_user",
                        JSON.stringify(userData),
                      );
                      await refresh();
                      toast.success("Profile updated");
                    } catch (e) {
                      toast.error(
                        e.response?.data?.message || "Unable to update profile",
                      );
                    }
                  }}
                />
              )}
            </>
          )}
        </main>
      </div>
      {modal && (
        <Modal
          modal={modal}
          close={() => setModal(null)}
          departments={departments}
          employees={employees}
          save={save}
        />
      )}
    </div>
  );
}

function Dashboard({
  admin,
  user,
  employees,
  departments,
  attendance,
  leaves,
  setPage,
}) {
  const today = new Date().toDateString(),
    present = attendance.filter(
      (a) =>
        new Date(a.date).toDateString() === today && a.status === "present",
    ).length,
    pending = leaves.filter((l) => l.status === "pending").length;
  const recent = [...employees]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);
  const cards = admin
    ? [
        [
          "Total employees",
          employees.length,
          Users,
          "text-indigo-600 bg-indigo-50",
        ],
        [
          "Departments",
          departments.length,
          Building2,
          "text-sky-600 bg-sky-50",
        ],
        [
          "Present today",
          present,
          CalendarCheck,
          "text-emerald-600 bg-emerald-50",
        ],
        ["Pending leave", pending, ClipboardList, "text-amber-600 bg-amber-50"],
      ]
    : [
        [
          "My attendance",
          attendance.filter((a) => a.status === "present").length,
          CalendarCheck,
          "text-emerald-600 bg-emerald-50",
        ],
        [
          "My requests",
          leaves.length,
          ClipboardList,
          "text-indigo-600 bg-indigo-50",
        ],
        ["Pending requests", pending, Activity, "text-amber-600 bg-amber-50"],
      ];
  return (
    <>
      <div className="mb-7">
        <h2 className="text-2xl font-bold text-slate-900">
          Good day, {admin ? "Administrator" : user.fullName.split(" ")[0]}
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Here’s an overview of your people operations.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value, Icon, color]) => (
          <div
            key={label}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">
                {label}
              </span>
              <span className={cn("rounded-lg p-2", color)}>
                <Icon size={19} />
              </span>
            </div>
            <p className="mt-4 text-3xl font-bold text-slate-900">{value}</p>
          </div>
        ))}
      </div>
      <div className="mt-7 rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h3 className="font-semibold">Recent employees</h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Latest additions to your team
            </p>
          </div>
          <button
            onClick={() => setPage(admin ? "Employees" : "Profile")}
            className="text-sm font-medium text-indigo-600"
          >
            View all
          </button>
        </div>
        <DataTable
          headers={["Employee", "Department", "Designation", "Status"]}
          empty="No employees have been added yet"
        >
          <tbody>
            {recent.map((e) => (
              <tr key={e._id} className="border-t border-slate-100">
                <td className="px-5 py-3">
                  <b className="block text-sm">{e.fullName}</b>
                  <span className="text-xs text-slate-500">{e.email}</span>
                </td>
                <td className="px-5 py-3 text-sm">
                  {e.department?.name || "—"}
                </td>
                <td className="px-5 py-3 text-sm">{e.designation || "—"}</td>
                <td className="px-5 py-3">
                  <Badge value="Active" />
                </td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      </div>
    </>
  );
}

function SectionHead({ title, description, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-xl font-bold text-slate-900">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>
      {action}
    </div>
  );
}

function DataTable({ headers, children, empty }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-162.5 text-left">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              {headers.map((h) => (
                <th key={h} className="px-5 py-3 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          {children}
        </table>
      </div>
      {!children.props.children?.length && (
        <p className="p-10 text-center text-sm text-slate-400">{empty}</p>
      )}
    </div>
  );
}

function Badge({ value = "" }) {
  const v = value.toLowerCase();
  let color =
    v === "present" || v === "approved" || v === "active"
      ? "bg-emerald-50 text-emerald-700"
      : v === "absent" || v === "rejected"
        ? "bg-rose-50 text-rose-700"
        : v === "admin"
          ? "bg-indigo-50 text-indigo-700"
          : "bg-amber-50 text-amber-700";
  return (
    <span
      className={cn(
        "rounded-full px-2.5 py-1 text-xs font-medium capitalize",
        color,
      )}
    >
      {value}
    </span>
  );
}

function Actions({ edit, del }) {
  return (
    <div className="flex gap-1">
      <button
        title="Edit"
        onClick={edit}
        className="rounded p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
      >
        <Pencil size={16} />
      </button>
      <button
        title="Delete"
        onClick={del}
        className="rounded p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}

function Empty({ title, action, onClick }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center">
      <Building2 className="mx-auto text-slate-300" />
      <p className="mt-3 font-medium">{title}</p>
      <button onClick={onClick} className="mt-3 text-sm text-indigo-600">
        {action}
      </button>
    </div>
  );
}

function Modal({ modal, close, departments, employees, save }) {
  const edit = !!modal.item,
    type = modal.type,
    item = modal.item || {};
  const [values, setValues] = useState(
    type === "employee"
      ? {
          fullName: item.fullName || "",
          email: item.email || "",
          phone: item.phone || "",
          address: item.address || "",
          department: item.department?._id || "",
          designation: item.designation || "",
          joiningDate: item.joiningDate?.slice(0, 10) || "",
          salary: item.salary || "",
          role: item.role || "employee",
          password: "",
        }
      : type === "department"
        ? { name: item.name || "", description: item.description || "" }
        : type === "attendance"
          ? {
              employee: "",
              status: "present",
              date: new Date().toISOString().slice(0, 10),
            }
          : { leaveType: "annual", startDate: "", endDate: "", reason: "" },
  );
  const [busy, setBusy] = useState(false);
  const change = (e) =>
    setValues({ ...values, [e.target.name]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    let url =
      type === "employee"
        ? `/employees${edit ? `/${item._id}` : ""}`
        : type === "department"
          ? `/departments${edit ? `/${item._id}` : ""}`
          : type === "attendance"
            ? "/attendance"
            : "/leaves";
    let method = edit ? "put" : "post";
    const data = { ...values };
    if (type === "employee" && !data.password) delete data.password;
    await save(url, data, method, null);
    setBusy(false);
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
        <div className="mb-5 flex justify-between">
          <div>
            <h3 className="text-lg font-semibold">
              {edit ? "Edit" : "Add"} {type}
            </h3>
            <p className="text-sm text-slate-500">Enter the details below.</p>
          </div>
          <button onClick={close}>
            <X size={20} />
          </button>
        </div>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          {type === "employee" && (
            <>
              <Field label="Full name">
                <input
                  required
                  name="fullName"
                  value={values.fullName}
                  onChange={change}
                  className={input}
                />
              </Field>
              <Field label="Email">
                <input
                  required
                  type="email"
                  name="email"
                  value={values.email}
                  onChange={change}
                  className={input}
                />
              </Field>
              <Field label="Phone number">
                <input
                  name="phone"
                  value={values.phone}
                  onChange={change}
                  className={input}
                />
              </Field>
              <Field label="Designation">
                <input
                  name="designation"
                  value={values.designation}
                  onChange={change}
                  className={input}
                />
              </Field>
              <Field label="Department">
                <select
                  name="department"
                  value={values.department}
                  onChange={change}
                  className={input}
                >
                  <option value="">Select department</option>
                  {departments.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Joining date">
                <input
                  type="date"
                  name="joiningDate"
                  value={values.joiningDate}
                  onChange={change}
                  className={input}
                />
              </Field>
              <Field label="Salary">
                <input
                  type="number"
                  name="salary"
                  value={values.salary}
                  onChange={change}
                  className={input}
                />
              </Field>
              <Field label="Role">
                <select
                  name="role"
                  value={values.role}
                  onChange={change}
                  className={input}
                >
                  <option value="employee">Employee</option>
                  <option value="admin">Admin</option>
                </select>
              </Field>
              {!edit && (
                <Field label="Temporary password">
                  <input
                    required
                    minLength="8"
                    type="password"
                    name="password"
                    value={values.password}
                    onChange={change}
                    className={input}
                  />
                </Field>
              )}
              <div className="sm:col-span-2">
                <Field label="Address">
                  <input
                    name="address"
                    value={values.address}
                    onChange={change}
                    className={input}
                  />
                </Field>
              </div>
            </>
          )}
          {type === "department" && (
            <>
              <Field label="Department name">
                <input
                  required
                  name="name"
                  value={values.name}
                  onChange={change}
                  className={input}
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Description">
                  <textarea
                    name="description"
                    value={values.description}
                    onChange={change}
                    className={input}
                  />
                </Field>
              </div>
            </>
          )}
          {type === "attendance" && (
            <>
              <Field label="Employee">
                <select
                  required
                  name="employee"
                  value={values.employee}
                  onChange={change}
                  className={input}
                >
                  <option value="">Choose employee</option>
                  {employees.map((e) => (
                    <option value={e._id} key={e._id}>
                      {e.fullName}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Status">
                <select
                  name="status"
                  value={values.status}
                  onChange={change}
                  className={input}
                >
                  <option value="present">Present</option>
                  <option value="absent">Absent</option>
                </select>
              </Field>
              <Field label="Date">
                <input
                  required
                  type="date"
                  name="date"
                  value={values.date}
                  onChange={change}
                  className={input}
                />
              </Field>
            </>
          )}
          {type === "leave" && (
            <>
              <Field label="Leave type">
                <select
                  name="leaveType"
                  value={values.leaveType}
                  onChange={change}
                  className={input}
                >
                  <option value="annual">Annual</option>
                  <option value="sick">Sick</option>
                  <option value="personal">Personal</option>
                  <option value="other">Other</option>
                </select>
              </Field>
              <div />
              <Field label="Start date">
                <input
                  required
                  type="date"
                  name="startDate"
                  value={values.startDate}
                  onChange={change}
                  className={input}
                />
              </Field>
              <Field label="End date">
                <input
                  required
                  type="date"
                  name="endDate"
                  value={values.endDate}
                  onChange={change}
                  className={input}
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Reason">
                  <textarea
                    required
                    name="reason"
                    value={values.reason}
                    onChange={change}
                    className={input}
                  />
                </Field>
              </div>
            </>
          )}
          <div className="mt-2 flex justify-end gap-2 border-t border-slate-100 pt-4 sm:col-span-2">
            <button
              type="button"
              onClick={close}
              className={`${button} border border-slate-300`}
            >
              Cancel
            </button>
            <button
              disabled={busy}
              className={`${button} bg-indigo-600 text-white`}
            >
              {busy ? "Saving…" : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block space-y-1 text-sm font-medium text-slate-700">
      {label}
      {children}
    </label>
  );
}

function Profile({ user, save }) {
  const [values, setValues] = useState({
    fullName: user.fullName || "",
    phone: user.phone || "",
    address: user.address || "",
    currentPassword: "",
    newPassword: "",
  });
  const change = (e) =>
    setValues({ ...values, [e.target.name]: e.target.value });
  return (
    <div className="max-w-2xl">
      <SectionHead
        title="My profile"
        description="View and update your personal information."
      />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save(values);
        }}
        className="rounded-xl border border-slate-200 bg-white p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name">
            <input
              required
              className={input}
              name="fullName"
              value={values.fullName}
              onChange={change}
            />
          </Field>
          <Field label="Email">
            <input
              disabled
              className={input + " bg-slate-50"}
              value={user.email}
            />
          </Field>
          <Field label="Phone number">
            <input
              className={input}
              name="phone"
              value={values.phone}
              onChange={change}
            />
          </Field>
          <Field label="Role">
            <input
              disabled
              className={input + " bg-slate-50 capitalize"}
              value={user.role}
            />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Address">
              <input
                className={input}
                name="address"
                value={values.address}
                onChange={change}
              />
            </Field>
          </div>
          <div className="border-t border-slate-100 pt-4 sm:col-span-2">
            <h3 className="mb-3 font-semibold">Change password</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Current password">
                <input
                  type="password"
                  className={input}
                  name="currentPassword"
                  value={values.currentPassword}
                  onChange={change}
                />
              </Field>
              <Field label="New password">
                <input
                  type="password"
                  minLength="8"
                  className={input}
                  name="newPassword"
                  value={values.newPassword}
                  onChange={change}
                />
              </Field>
            </div>
          </div>
        </div>
        <button className={`${button} mt-5 bg-indigo-600 text-white`}>
          Save changes
        </button>
      </form>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

function AppContent() {
  const { user } = useApp();
  return user ? <Shell /> : <Auth />;
}
