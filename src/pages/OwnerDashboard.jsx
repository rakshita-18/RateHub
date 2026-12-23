import { useState, useEffect } from "react";

import {
    LayoutDashboard,
    Store,
    Star,
    Users,
    MapPin
} from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import ChangePassword from "./ChangePassword";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const menuItems = [
    {
        id: "dashboard",
        label: "Dashboard",
        icon: LayoutDashboard
    },
    {
        id: "ratings",
        label: "Customer Ratings",
        icon: Star
    }
];

function OwnerDashboard() {

    const { user } = useAuth();

    const [active, setActive] = useState("dashboard");

    const [stores, setStores] = useState([]);

    const [ratings, setRatings] = useState([]);

    const [search, setSearch] = useState("");

    const [sortBy, setSortBy] = useState("name");

    const [order, setOrder] = useState("asc");

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    // FETCH OWNER DASHBOARD DATA

    useEffect(() => {

        if (active === "password") return;

        let cancelled = false;

        const loadData = async () => {

            setLoading(true);
            setError("");

            try {

                if (active === "dashboard") {

                    const response = await api.get(
                        "/owner/dashboard"
                    );

                    if (!cancelled) {
                        setStores(response.data.stores || []);
                    }
                }

                if (active === "ratings") {

                    const response = await api.get(
                        "/owner/ratings",
                        {
                            params: {
                                sortBy,
                                order
                            }
                        }
                    );

                    if (!cancelled) {
                        setRatings(response.data);
                    }
                }

            } catch (err) {

                if (!cancelled) {

                    setError(
                        err.response?.data?.message ||
                        "Unable to load dashboard data."
                    );
                }

            } finally {

                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadData();

        return () => {
            cancelled = true;
        };

    }, [active, sortBy, order]);

    // CALCULATE TOTAL RATINGS

    const totalRatings = stores.reduce(
        (total, store) =>
            total + Number(store.totalRatings || 0),
        0
    );

    // CALCULATE OVERALL AVERAGE RATING

    const ratingSum = stores.reduce(
        (total, store) =>
            total +
            Number(store.averageRating || 0) *
            Number(store.totalRatings || 0),
        0
    );

    const averageRating = totalRatings > 0
        ? (ratingSum / totalRatings).toFixed(2)
        : "Not rated";

    // SORT CUSTOMER RATINGS

    const sortTable = (column) => {

        if (sortBy === column) {

            setOrder(
                order === "asc" ? "desc" : "asc"
            );

        } else {

            setSortBy(column);
            setOrder("asc");
        }
    };

    const sortIcon = (column) => {

        if (sortBy !== column) return " ↕";

        return order === "asc" ? " ↑" : " ↓";
    };

    // SEARCH CUSTOMER RATINGS

    const filteredRatings = ratings.filter((rating) => {

        const keyword = search.toLowerCase();

        return (
            (rating.userName || "")
                .toLowerCase()
                .includes(keyword) ||

            (rating.userEmail || "")
                .toLowerCase()
                .includes(keyword) ||

            (rating.storeName || "")
                .toLowerCase()
                .includes(keyword)
        );
    });

    // DASHBOARD STATISTICS

    const statCards = [
        {
            label: "My Stores",
            value: stores.length,
            icon: Store,
            color: "blue"
        },
        {
            label: "Total Ratings",
            value: totalRatings,
            icon: Users,
            color: "green"
        },
        {
            label: "Average Rating",
            value: averageRating,
            icon: Star,
            color: "gold"
        }
    ];

    return (

        <DashboardLayout
            items={menuItems}
            active={active}
            setActive={setActive}
            title="Store Owner Dashboard"
        >

            {active !== "password" && error && (

                <div className="error-message">
                    {error}
                </div>

            )}

            {active !== "password" && loading && (

                <p className="muted">
                    Loading data...
                </p>

            )}

            {/* DASHBOARD OVERVIEW */}

            {active === "dashboard" && (

                <>

                    <div className="welcome-banner">

                        <h1>Welcome, {user.name}!</h1>

                        <p>
                            Monitor your stores and
                            customer feedback.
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

                    {/* OWNED STORES */}

                    <div className="dashboard-panel">

                        <h2>My Stores</h2>

                        <div className="owner-store-grid">

                            {stores.map((store) => (

                                <div
                                    className="owner-store-card"
                                    key={store.id}
                                >

                                    <div className="store-icon">

                                        <Store size={30} />

                                    </div>

                                    <h3>{store.name}</h3>

                                    <p>{store.email}</p>

                                    <div className="store-address">

                                        <MapPin size={17} />

                                        <p>{store.address}</p>

                                    </div>

                                    <div className="store-divider" />

                                    <div className="owner-rating-info">

                                        <div>

                                            <p>Average Rating</p>

                                            <h2 className="rating-text">

                                                ★ {
                                                    store.averageRating == null
                                                        ? "Not rated"
                                                        : Number(
                                                            store.averageRating
                                                        ).toFixed(2)
                                                }

                                            </h2>

                                        </div>

                                        <div>

                                            <p>Total Ratings</p>

                                            <h2>
                                                {store.totalRatings}
                                            </h2>

                                        </div>

                                    </div>

                                </div>

                            ))}

                        </div>

                        {!loading && stores.length === 0 && (

                            <div className="no-stores">

                                <Store size={50} />

                                <h2>No Stores Assigned</h2>

                                <p>
                                    Contact the administrator
                                    to assign a store to your account.
                                </p>

                            </div>

                        )}

                    </div>

                    <button
                        className="primary-btn"
                        onClick={() => setActive("ratings")}
                    >

                        View Customer Ratings

                    </button>

                </>

            )}

            {/* CUSTOMER RATINGS TABLE */}

            {active === "ratings" && (

                <div className="dashboard-panel">

                    <h2>Customer Ratings</h2>

                    <p className="muted">
                        View feedback submitted by customers
                        for your stores.
                    </p>

                    <input
                        className="form-input"
                        type="text"
                        placeholder="Search customer or store..."
                        value={search}
                        onChange={(e) =>
                            setSearch(e.target.value)
                        }
                    />

                    <div className="table-wrapper">

                        <table className="data-table">

                            <thead>

                                <tr>

                                    <th onClick={() =>
                                        sortTable("name")
                                    }>
                                        Customer Name
                                        {sortIcon("name")}
                                    </th>

                                    <th onClick={() =>
                                        sortTable("email")
                                    }>
                                        Email
                                        {sortIcon("email")}
                                    </th>

                                    <th onClick={() =>
                                        sortTable("store")
                                    }>
                                        Store
                                        {sortIcon("store")}
                                    </th>

                                    <th onClick={() =>
                                        sortTable("rating")
                                    }>
                                        Rating
                                        {sortIcon("rating")}
                                    </th>

                                    <th onClick={() =>
                                        sortTable("date")
                                    }>
                                        Date
                                        {sortIcon("date")}
                                    </th>

                                </tr>

                            </thead>

                            <tbody>

                                {filteredRatings.map((rating) => (

                                    <tr key={rating.id}>

                                        <td>{rating.userName}</td>

                                        <td>{rating.userEmail}</td>

                                        <td>{rating.storeName}</td>

                                        <td>

                                            <div className="owner-stars">

                                                {[1, 2, 3, 4, 5].map(
                                                    (star) => (

                                                        <Star
                                                            key={star}
                                                            size={17}
                                                            color={
                                                                star <= rating.rating
                                                                    ? "#d97706"
                                                                    : "#cbd5e1"
                                                            }
                                                            fill={
                                                                star <= rating.rating
                                                                    ? "#fbbf24"
                                                                    : "none"
                                                            }
                                                        />

                                                    )
                                                )}

                                                <span>
                                                    {rating.rating}/5
                                                </span>

                                            </div>

                                        </td>

                                        <td>

                                            {rating.submittedAt
                                                ? new Date(
                                                    rating.submittedAt
                                                ).toLocaleDateString("en-IN")
                                                : "-"}

                                        </td>

                                    </tr>

                                ))}

                                {!loading &&
                                    filteredRatings.length === 0 && (

                                    <tr>

                                        <td
                                            colSpan={5}
                                            className="empty-state"
                                        >
                                            No customer ratings found.
                                        </td>

                                    </tr>

                                )}

                            </tbody>

                        </table>

                    </div>

                </div>

            )}

            {/* CHANGE PASSWORD */}

            {active === "password" && <ChangePassword />}

        </DashboardLayout>

    );
}

export default OwnerDashboard;