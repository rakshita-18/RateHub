import { useState, useEffect } from "react";

import {
    LayoutDashboard,
    Users,
    Store,
    Star,
    UserPlus,
    PlusCircle,
    Eye,
    X
} from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import ChangePassword from "./ChangePassword";
import api from "../services/api";

const menuItems = [
    {
        id: "dashboard",
        label: "Dashboard",
        icon: LayoutDashboard
    },
    {
        id: "users",
        label: "Manage Users",
        icon: Users
    },
    {
        id: "stores",
        label: "Manage Stores",
        icon: Store
    },
    {
        id: "addUser",
        label: "Add User",
        icon: UserPlus
    },
    {
        id: "addStore",
        label: "Add Store",
        icon: PlusCircle
    }
];

const initialUser = {
    name: "",
    email: "",
    password: "",
    address: "",
    role: "user"
};

const initialStore = {
    name: "",
    email: "",
    address: "",
    owner_id: ""
};

function AdminDashboard() {

    const [active, setActive] = useState("dashboard");

    const [stats, setStats] = useState({
        totalUsers: 0,
        totalStores: 0,
        totalRatings: 0
    });

    const [users, setUsers] = useState([]);
    const [stores, setStores] = useState([]);
    const [owners, setOwners] = useState([]);

    const [userForm, setUserForm] = useState(initialUser);
    const [storeForm, setStoreForm] = useState(initialStore);

    const [filters, setFilters] = useState({
        name: "",
        email: "",
        address: "",
        role: "",
        sortBy: "name",
        order: "asc"
    });

    const [selectedUser, setSelectedUser] = useState(null);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    // FETCH DASHBOARD STATISTICS

    const fetchDashboard = async () => {

        const response = await api.get("/admin/dashboard");

        setStats(response.data);
    };

    // FETCH USERS

    const fetchUsers = async () => {

        const response = await api.get("/admin/users", {
            params: filters
        });

        setUsers(response.data);
    };

    // FETCH STORES

    const fetchStores = async () => {

        const { role, ...storeFilters } = filters;

        const response = await api.get("/admin/stores", {
            params: storeFilters
        });

        setStores(response.data);
    };

    // FETCH STORE OWNERS

    const fetchOwners = async () => {

        const response = await api.get("/admin/users", {
            params: { role: "owner" }
        });

        setOwners(response.data);
    };

    // LOAD DATA WHEN PAGE OR FILTER CHANGES

    useEffect(() => {

        let cancelled = false;

        const loadData = async () => {

            setLoading(true);
            setError("");

            try {

                if (active === "dashboard") {
                    await fetchDashboard();
                }

                if (active === "users") {
                    await fetchUsers();
                }

                if (active === "stores") {
                    await fetchStores();
                }

                if (active === "addStore") {
                    await fetchOwners();
                }

            } catch (err) {

                if (!cancelled) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load data."
                    );
                }

            } finally {

                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        const timer = setTimeout(loadData, 250);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };

    }, [active, filters]);

    // CHANGE DASHBOARD PAGE

    const changePage = (page) => {

        setError("");
        setMessage("");

        setFilters({
            name: "",
            email: "",
            address: "",
            role: "",
            sortBy: "name",
            order: "asc"
        });

        setActive(page);
    };

    // HANDLE FILTERS

    const handleFilter = (e) => {

        setFilters((previous) => ({
            ...previous,
            [e.target.name]: e.target.value
        }));
    };

    // SORT TABLE

    const sortTable = (column) => {

        setFilters((previous) => ({
            ...previous,
            sortBy: column,
            order:
                previous.sortBy === column &&
                previous.order === "asc"
                    ? "desc"
                    : "asc"
        }));
    };

    const sortIcon = (column) => {

        if (filters.sortBy !== column) return " ↕";

        return filters.order === "asc" ? " ↑" : " ↓";
    };

    // ADD USER

    const addUser = async (e) => {

        e.preventDefault();

        setError("");
        setMessage("");
        setSaving(true);

        try {

            const response = await api.post(
                "/admin/users",
                userForm
            );

            setMessage(response.data.message);
            setUserForm(initialUser);

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Failed to add user."
            );

        } finally {
            setSaving(false);
        }
    };

    // ADD STORE

    const addStore = async (e) => {

        e.preventDefault();

        setError("");
        setMessage("");
        setSaving(true);

        try {

            const response = await api.post(
                "/admin/stores",
                {
                    ...storeForm,
                    owner_id: storeForm.owner_id
                        ? Number(storeForm.owner_id)
                        : null
                }
            );

            setMessage(response.data.message);
            setStoreForm(initialStore);

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Failed to add store."
            );

        } finally {
            setSaving(false);
        }
    };

    // VIEW USER DETAILS

    const viewUser = async (id) => {

        try {

            const response = await api.get(
                `/admin/users/${id}`
            );

            setSelectedUser(response.data);

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to fetch user details."
            );
        }
    };

    const statCards = [
        {
            label: "Total Users",
            value: stats.totalUsers,
            icon: Users,
            color: "blue"
        },
        {
            label: "Total Stores",
            value: stats.totalStores,
            icon: Store,
            color: "green"
        },
        {
            label: "Submitted Ratings",
            value: stats.totalRatings,
            icon: Star,
            color: "gold"
        }
    ];

    return (

        <DashboardLayout
            items={menuItems}
            active={active}
            setActive={changePage}
            title="Administrator Dashboard"
        >

            {message && (
                <div className="success-message">
                    {message}
                </div>
            )}

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            {loading && (
                <p className="muted">Loading data...</p>
            )}

            {/* DASHBOARD OVERVIEW */}

            {active === "dashboard" && (

                <>

                    <div className="welcome-banner">
                        <h1>Welcome, Administrator!</h1>

                        <p>
                            Monitor and manage your RateHub platform.
                        </p>
                    </div>

                    <div className="stats-grid">

                        {statCards.map((card) => {

                            const Icon = card.icon;

                            return (
                                <div
                                    className="stat-card"
                                    key={card.label}
                                >

                                    <div className={
                                        `stat-icon ${card.color}`
                                    }>
                                        <Icon size={26} />
                                    </div>

                                    <p>{card.label}</p>
                                    <h2>{card.value}</h2>

                                </div>
                            );
                        })}

                    </div>

                    <div className="dashboard-panel">

                        <h2>Quick Actions</h2>

                        <div className="quick-actions">

                            <button
                                onClick={() => changePage("addUser")}
                            >
                                <UserPlus />
                                Add New User
                            </button>

                            <button
                                onClick={() => changePage("addStore")}
                            >
                                <PlusCircle />
                                Add New Store
                            </button>

                            <button
                                onClick={() => changePage("users")}
                            >
                                <Users />
                                View Users
                            </button>

                            <button
                                onClick={() => changePage("stores")}
                            >
                                <Store />
                                View Stores
                            </button>

                        </div>

                    </div>

                </>
            )}

            {/* USER AND STORE LISTINGS */}

            {(active === "users" || active === "stores") && (

                <div className="dashboard-panel">

                    <div className="panel-heading">

                        <h2>
                            {active === "users"
                                ? "Manage Users"
                                : "Manage Stores"}
                        </h2>

                        <button
                            className="small-btn"
                            onClick={() => changePage(
                                active === "users"
                                    ? "addUser"
                                    : "addStore"
                            )}
                        >
                            + Add New
                        </button>

                    </div>

                    <div className="filter-grid">

                        <input
                            className="form-input"
                            name="name"
                            placeholder="Search name"
                            value={filters.name}
                            onChange={handleFilter}
                        />

                        <input
                            className="form-input"
                            name="email"
                            placeholder="Search email"
                            value={filters.email}
                            onChange={handleFilter}
                        />

                        <input
                            className="form-input"
                            name="address"
                            placeholder="Search address"
                            value={filters.address}
                            onChange={handleFilter}
                        />

                        {active === "users" && (

                            <select
                                className="form-input"
                                name="role"
                                value={filters.role}
                                onChange={handleFilter}
                            >
                                <option value="">All Roles</option>
                                <option value="admin">Administrator</option>
                                <option value="user">Normal User</option>
                                <option value="owner">Store Owner</option>
                            </select>
                        )}

                    </div>

                    <div className="table-wrapper">

                        <table className="data-table">

                            <thead>
                                <tr>

                                    <th onClick={() => sortTable("name")}>
                                        Name {sortIcon("name")}
                                    </th>

                                    <th onClick={() => sortTable("email")}>
                                        Email {sortIcon("email")}
                                    </th>

                                    <th onClick={() => sortTable("address")}>
                                        Address {sortIcon("address")}
                                    </th>

                                    {active === "users" ? (

                                        <>
                                            <th onClick={() => sortTable("role")}>
                                                Role {sortIcon("role")}
                                            </th>

                                            <th>Details</th>
                                        </>

                                    ) : (

                                        <th onClick={() => sortTable("rating")}>
                                            Rating {sortIcon("rating")}
                                        </th>

                                    )}

                                </tr>
                            </thead>

                            <tbody>

                                {active === "users" && users.map((user) => (

                                    <tr key={user.id}>

                                        <td>{user.name}</td>
                                        <td>{user.email}</td>
                                        <td>{user.address}</td>

                                        <td>
                                            <span className={
                                                `role-badge ${user.role}`
                                            }>
                                                {user.role}
                                            </span>
                                        </td>

                                        <td>
                                            <button
                                                className="view-btn"
                                                onClick={() => viewUser(user.id)}
                                                aria-label="View user details"
                                            >
                                                <Eye size={18} />
                                            </button>
                                        </td>

                                    </tr>

                                ))}

                                {active === "stores" && stores.map((store) => (

                                    <tr key={store.id}>

                                        <td>{store.name}</td>
                                        <td>{store.email}</td>
                                        <td>{store.address}</td>

                                        <td className="rating-text">
                                            {store.rating == null
                                                ? "Not rated"
                                                : `★ ${Number(store.rating).toFixed(2)}`}
                                        </td>

                                    </tr>

                                ))}

                                {!loading &&
                                    (active === "users"
                                        ? users.length === 0
                                        : stores.length === 0) && (

                                    <tr>
                                        <td
                                            colSpan={active === "users" ? 5 : 4}
                                            className="empty-state"
                                        >
                                            No records found.
                                        </td>
                                    </tr>

                                )}

                            </tbody>

                        </table>

                    </div>

                </div>
            )}

            {/* ADD USER FORM */}

            {active === "addUser" && (

                <div className="dashboard-panel form-panel">

                    <h2>Add New User</h2>

                    <p className="muted">
                        Create a new account and assign a role.
                    </p>

                    <form onSubmit={addUser}>

                        <label>Full Name</label>

                        <input
                            className="form-input"
                            value={userForm.name}
                            onChange={(e) => setUserForm({
                                ...userForm,
                                name: e.target.value
                            })}
                            minLength={20}
                            maxLength={60}
                            placeholder="20-60 characters"
                            required
                        />

                        <label>Email Address</label>

                        <input
                            className="form-input"
                            type="email"
                            value={userForm.email}
                            onChange={(e) => setUserForm({
                                ...userForm,
                                email: e.target.value
                            })}
                            required
                        />

                        <label>Password</label>

                        <input
                            className="form-input"
                            type="password"
                            value={userForm.password}
                            onChange={(e) => setUserForm({
                                ...userForm,
                                password: e.target.value
                            })}
                            minLength={8}
                            maxLength={16}
                            pattern="(?=.*[A-Z])(?=.*[^a-zA-Z0-9\s]).{8,16}"
                            required
                        />

                        <small className="password-hint">
                            8-16 characters, uppercase letter
                            and special character required.
                        </small>

                        <label>Address</label>

                        <textarea
                            className="form-input"
                            value={userForm.address}
                            onChange={(e) => setUserForm({
                                ...userForm,
                                address: e.target.value
                            })}
                            maxLength={400}
                            rows={3}
                            required
                        />

                        <label>User Role</label>

                        <select
                            className="form-input"
                            value={userForm.role}
                            onChange={(e) => setUserForm({
                                ...userForm,
                                role: e.target.value
                            })}
                        >
                            <option value="user">Normal User</option>
                            <option value="admin">Administrator</option>
                            <option value="owner">Store Owner</option>
                        </select>

                        <button
                            className="primary-btn"
                            disabled={saving}
                        >
                            {saving ? "Creating..." : "Create User"}
                        </button>

                    </form>

                </div>
            )}

            {/* ADD STORE FORM */}

            {active === "addStore" && (

                <div className="dashboard-panel form-panel">

                    <h2>Add New Store</h2>

                    <p className="muted">
                        Register a store on the platform.
                    </p>

                    <form onSubmit={addStore}>

                        <label>Store Name</label>

                        <input
                            className="form-input"
                            value={storeForm.name}
                            onChange={(e) => setStoreForm({
                                ...storeForm,
                                name: e.target.value
                            })}
                            minLength={20}
                            maxLength={60}
                            required
                        />

                        <label>Store Email</label>

                        <input
                            className="form-input"
                            type="email"
                            value={storeForm.email}
                            onChange={(e) => setStoreForm({
                                ...storeForm,
                                email: e.target.value
                            })}
                            required
                        />

                        <label>Store Address</label>

                        <textarea
                            className="form-input"
                            value={storeForm.address}
                            onChange={(e) => setStoreForm({
                                ...storeForm,
                                address: e.target.value
                            })}
                            maxLength={400}
                            rows={3}
                            required
                        />

                        <label>Assign Store Owner</label>

                        <select
                            className="form-input"
                            value={storeForm.owner_id}
                            onChange={(e) => setStoreForm({
                                ...storeForm,
                                owner_id: e.target.value
                            })}
                        >

                            <option value="">
                                Select Store Owner (Optional)
                            </option>

                            {owners.map((owner) => (

                                <option
                                    key={owner.id}
                                    value={owner.id}
                                >
                                    {owner.name} - {owner.email}
                                </option>

                            ))}

                        </select>

                        {owners.length === 0 && (
                            <p className="muted">
                                Create a store owner account first
                                if you want to assign an owner.
                            </p>
                        )}

                        <button
                            className="primary-btn"
                            disabled={saving}
                        >
                            {saving ? "Creating..." : "Create Store"}
                        </button>

                    </form>

                </div>
            )}

            {/* CHANGE PASSWORD */}

            {active === "password" && <ChangePassword />}

            {/* USER DETAILS POPUP */}

            {selectedUser && (

                <div
                    className="modal-overlay"
                    onClick={() => setSelectedUser(null)}
                >

                    <div
                        className="details-modal"
                        onClick={(e) => e.stopPropagation()}
                        role="dialog"
                        aria-modal="true"
                        aria-label="User details"
                    >

                        <div className="panel-heading">

                            <h2>User Details</h2>

                            <button
                                className="view-btn"
                                onClick={() => setSelectedUser(null)}
                                aria-label="Close details"
                            >
                                <X />
                            </button>

                        </div>

                        <p><strong>Name:</strong> {selectedUser.name}</p>

                        <p><strong>Email:</strong> {selectedUser.email}</p>

                        <p><strong>Address:</strong> {selectedUser.address}</p>

                        <p><strong>Role:</strong> {selectedUser.role}</p>

                        {selectedUser.role === "owner" && (

                            <>

                                <h3>Owned Stores</h3>

                                {selectedUser.stores?.length > 0 ? (

                                    selectedUser.stores.map((store) => (

                                        <div
                                            className="owner-store-detail"
                                            key={store.id}
                                        >

                                            <strong>{store.name}</strong>

                                            <p>
                                                Rating: {
                                                    store.rating == null
                                                        ? "Not rated"
                                                        : store.rating
                                                }
                                            </p>

                                        </div>

                                    ))

                                ) : (

                                    <p>No stores assigned.</p>

                                )}

                            </>

                        )}

                    </div>

                </div>

            )}

        </DashboardLayout>
    );
}

export default AdminDashboard;