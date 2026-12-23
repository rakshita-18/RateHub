import { useState, useEffect } from "react";

import {
    Store,
    Star,
    MapPin,
    Search
} from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import ChangePassword from "./ChangePassword";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const menuItems = [
    {
        id: "stores",
        label: "Explore Stores",
        icon: Store
    }
];

function UserDashboard() {

    const { user } = useAuth();

    const [active, setActive] = useState("stores");

    const [stores, setStores] = useState([]);

    const [ratings, setRatings] = useState({});

    const [hoverRatings, setHoverRatings] = useState({});

    const [filters, setFilters] = useState({
        name: "",
        address: "",
        sortBy: "name",
        order: "asc"
    });

    const [loading, setLoading] = useState(false);

    const [saving, setSaving] = useState(null);

    const [message, setMessage] = useState("");

    const [error, setError] = useState("");

    // FETCH ALL STORES

    const fetchStores = async () => {

        const response = await api.get("/user/stores", {
            params: filters
        });

        setStores(response.data);

        return response.data;
    };

    // LOAD STORES

    useEffect(() => {

        if (active !== "stores") return;

        let cancelled = false;

        const loadStores = async () => {

            setLoading(true);
            setError("");

            try {

                const response = await api.get(
                    "/user/stores",
                    { params: filters }
                );

                if (!cancelled) {
                    setStores(response.data);
                }

            } catch (err) {

                if (!cancelled) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load stores."
                    );
                }

            } finally {

                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        const timer = setTimeout(loadStores, 300);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };

    }, [filters, active]);

    // HANDLE SEARCH AND SORTING

    const handleFilter = (e) => {

        setFilters((previous) => ({
            ...previous,
            [e.target.name]: e.target.value
        }));
    };

    // SELECT STAR RATING

    const selectRating = (storeId, rating) => {

        setRatings((previous) => ({
            ...previous,
            [storeId]: rating
        }));

        setMessage("");
        setError("");
    };

    // SUBMIT OR UPDATE RATING

    const submitRating = async (store) => {

        const rating = ratings[store.id];

        if (!rating || rating < 1 || rating > 5) {

            setError("Please select a rating from 1 to 5.");

            return;
        }

        setSaving(store.id);
        setError("");
        setMessage("");

        try {

            await api.put(
                `/user/stores/${store.id}/rating`,
                { rating }
            );

            setMessage(
                store.user_rating == null
                    ? "Rating submitted successfully!"
                    : "Rating updated successfully!"
            );

            setRatings((previous) => {

                const updated = { ...previous };

                delete updated[store.id];

                return updated;
            });

            await fetchStores();

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to submit or refresh rating."
            );

        } finally {
            setSaving(null);
        }
    };

    // CHANGE PAGE

    const changePage = (page) => {

        setActive(page);
        setMessage("");
        setError("");
    };

    return (

        <DashboardLayout
            items={menuItems}
            active={active}
            setActive={changePage}
            title="User Dashboard"
        >

            {active === "stores" && (

                <>

                    <div className="welcome-banner">

                        <h1>Welcome, {user.name}!</h1>

                        <p>
                            Explore stores and share your
                            experience by submitting ratings.
                        </p>

                    </div>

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

                    {/* SEARCH AND SORTING */}

                    <div className="dashboard-panel">

                        <h2>Explore Stores</h2>

                        <div className="store-filter-grid">

                            <div className="store-search">

                                <Search size={18} />

                                <input
                                    type="text"
                                    name="name"
                                    placeholder="Search store name"
                                    value={filters.name}
                                    onChange={handleFilter}
                                />

                            </div>

                            <div className="store-search">

                                <MapPin size={18} />

                                <input
                                    type="text"
                                    name="address"
                                    placeholder="Search address"
                                    value={filters.address}
                                    onChange={handleFilter}
                                />

                            </div>

                            <select
                                className="form-input"
                                name="sortBy"
                                value={filters.sortBy}
                                onChange={handleFilter}
                            >

                                <option value="name">
                                    Sort by Name
                                </option>

                                <option value="address">
                                    Sort by Address
                                </option>

                                <option value="rating">
                                    Sort by Overall Rating
                                </option>

                                <option value="user_rating">
                                    Sort by Your Rating
                                </option>

                            </select>

                            <select
                                className="form-input"
                                name="order"
                                value={filters.order}
                                onChange={handleFilter}
                            >

                                <option value="asc">
                                    Ascending
                                </option>

                                <option value="desc">
                                    Descending
                                </option>

                            </select>

                        </div>

                    </div>

                    <p className="store-count">

                        {loading
                            ? "Loading stores..."
                            : `${stores.length} stores found`}

                    </p>

                    {/* STORE CARDS */}

                    <div className="store-grid">

                        {stores.map((store) => {

                            const selectedRating =
                                ratings[store.id] ??
                                Number(store.user_rating || 0);

                            const displayRating =
                                hoverRatings[store.id] ||
                                selectedRating;

                            return (

                                <div
                                    className="store-card"
                                    key={store.id}
                                >

                                    <div className="store-card-top">

                                        <div className="store-icon">
                                            <Store size={30} />
                                        </div>

                                        <div className="overall-rating">

                                            <Star
                                                size={18}
                                                fill="#fbbf24"
                                                color="#d97706"
                                            />

                                            {store.overall_rating == null
                                                ? "Not rated"
                                                : Number(
                                                    store.overall_rating
                                                ).toFixed(2)}

                                        </div>

                                    </div>

                                    <h2>{store.name}</h2>

                                    <div className="store-address">

                                        <MapPin size={17} />

                                        <p>{store.address}</p>

                                    </div>

                                    <div className="store-divider" />

                                    <div className="rating-section">

                                        <p className="rating-label">
                                            Your Rating
                                        </p>

                                        <p className="previous-rating">

                                            {store.user_rating == null
                                                ? "You haven't rated this store yet."
                                                : `Previously submitted: ${store.user_rating}/5`}

                                        </p>

                                        <div
                                            className="star-buttons"
                                            onMouseLeave={() =>
                                                setHoverRatings(
                                                    (previous) => ({
                                                        ...previous,
                                                        [store.id]: 0
                                                    })
                                                )
                                            }
                                        >

                                            {[1, 2, 3, 4, 5].map(
                                                (star) => (

                                                    <button
                                                        key={star}
                                                        type="button"
                                                        className={
                                                            displayRating >= star
                                                                ? "star-btn selected"
                                                                : "star-btn"
                                                        }
                                                        aria-label={
                                                            `Rate ${star} out of 5`
                                                        }
                                                        aria-pressed={
                                                            selectedRating === star
                                                        }
                                                        disabled={saving === store.id}
                                                        onClick={() =>
                                                            selectRating(
                                                                store.id,
                                                                star
                                                            )
                                                        }
                                                        onMouseEnter={() =>
                                                            setHoverRatings(
                                                                (previous) => ({
                                                                    ...previous,
                                                                    [store.id]: star
                                                                })
                                                            )
                                                        }
                                                    >

                                                        <Star
                                                            size={30}
                                                            fill={
                                                                displayRating >= star
                                                                    ? "#fbbf24"
                                                                    : "none"
                                                            }
                                                        />

                                                    </button>

                                                )
                                            )}

                                        </div>

                                        <p className="selected-rating">

                                            {selectedRating > 0
                                                ? `${selectedRating} out of 5 stars`
                                                : "Select your rating"}

                                        </p>

                                        <button
                                            className="primary-btn"
                                            disabled={
                                                !ratings[store.id] ||
                                                saving !== null
                                            }
                                            onClick={() =>
                                                submitRating(store)
                                            }
                                        >

                                            {saving === store.id
                                                ? "Saving..."
                                                : store.user_rating == null
                                                    ? "Submit Rating"
                                                    : "Update Rating"}

                                        </button>

                                    </div>

                                </div>

                            );
                        })}

                    </div>

                    {!loading && stores.length === 0 && (

                        <div className="dashboard-panel no-stores">

                            <Store size={55} />

                            <h2>No Stores Found</h2>

                            <p>
                                Try changing your search filters
                                or check back later.
                            </p>

                        </div>

                    )}

                </>

            )}

            {active === "password" && <ChangePassword />}

        </DashboardLayout>

    );
}

export default UserDashboard;