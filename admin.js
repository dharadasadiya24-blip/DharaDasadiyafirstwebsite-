/* =====================================
   GREENCHARGE ADMIN PANEL
===================================== */

const STORAGE_KEYS = {
    stations: "greencharge_stations",
    bookings: "greencharge_bookings",
    users: "greencharge_users",
    user: "greencharge_user",
    reviews: "greencharge_reviews"
};


/* =====================================
   LOCAL STORAGE FUNCTIONS
===================================== */

function getData(key) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : [];
    } catch (error) {
        console.error("Storage error:", error);
        return [];
    }
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function formatDate(value) {
    if (!value) return "-";

    const date = new Date(value);

    if (isNaN(date.getTime())) {
        return escapeHTML(value);
    }

    return date.toLocaleDateString("en-IN");
}

function formatAmount(value) {
    const amount = Number(value);

    return Number.isFinite(amount)
        ? "₹" + amount.toLocaleString("en-IN")
        : "-";
}


/* =====================================
   TOAST MESSAGE
===================================== */

function showAdminToast(message) {
    const toast = document.getElementById("adminToast");

    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(window.adminToastTimer);

    window.adminToastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}


/* =====================================
   GET DATA
===================================== */

function getStations() {
    return getData(STORAGE_KEYS.stations);
}

function getBookings() {
    return getData(STORAGE_KEYS.bookings);
}

function getUsers() {
    return getData(STORAGE_KEYS.users);
}

function getReviews() {
    return getData(STORAGE_KEYS.reviews);
}


/* =====================================
   DASHBOARD STATISTICS
===================================== */

function updateDashboard() {
    const stations = getStations();
    const bookings = getBookings();
    const users = getUsers();
    const reviews = getReviews();

    setText("totalStations", stations.length);
    setText("totalBookings", bookings.length);
    setText("totalUsers", users.length);
    setText("totalReviews", reviews.length);

    setText("reportStations", stations.length);
    setText("reportBookings", bookings.length);
    setText("reportUsers", users.length);
    setText("reportReviews", reviews.length);

    renderRecentBookings();
}

function setText(id, value) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }
}


/* =====================================
   MANAGE STATIONS
===================================== */

const stationForm = document.getElementById("stationForm");

if (stationForm) {
    stationForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const id = document.getElementById("stationId").value;

        const station = {
            id: id || "station_" + Date.now(),
            name: document.getElementById("stationName").value.trim(),
            location: document.getElementById("stationLocation").value.trim(),
            price: Number(document.getElementById("stationPrice").value),
            power: document.getElementById("stationPower").value.trim(),
            status: document.getElementById("stationStatus").value
        };

        if (
            !station.name ||
            !station.location ||
            !station.power ||
            !Number.isFinite(station.price) ||
            station.price <= 0
        ) {
            showAdminToast("Please enter valid station details.");
            return;
        }

        let stations = getStations();

        if (id) {
            stations = stations.map(item =>
                String(item.id) === String(id) ? station : item
            );

            showAdminToast("Station updated successfully!");
        } else {
            stations.push(station);

            showAdminToast("Station added successfully!");
        }

        saveData(STORAGE_KEYS.stations, stations);

        stationForm.reset();
        document.getElementById("stationId").value = "";

        document.getElementById("stationSubmitBtn").textContent = "+ Add Station";

        renderStations();
        updateDashboard();
    });
}


/* =====================================
   DISPLAY STATIONS
===================================== */

function renderStations() {
    const tbody = document.getElementById("stationsTable");

    if (!tbody) return;

    const stations = getStations();

    if (stations.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-message">
                    No stations available.
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = stations.map(station => {
        const status = station.status || "Available";
        const statusClass = getStatusClass(status);

        return `
            <tr>
                <td>${escapeHTML(station.name || station.stationName || "-")}</td>

                <td>${escapeHTML(station.location || "-")}</td>

                <td>${formatAmount(station.price)}</td>

                <td>${escapeHTML(station.power || station.chargingPower || "-")}</td>

                <td>
                    <span class="status-badge ${statusClass}">
                        ${escapeHTML(status)}
                    </span>
                </td>

                <td>
                    <button
                        class="action-btn edit-btn"
                        onclick="editStation('${escapeHTML(station.id)}')">
                        Edit
                    </button>

                    <button
                        class="action-btn delete-btn"
                        onclick="deleteStation('${escapeHTML(station.id)}')">
                        Delete
                    </button>
                </td>
            </tr>
        `;
    }).join("");
}


/* =====================================
   EDIT STATION
===================================== */

function editStation(id) {
    const stations = getStations();

    const station = stations.find(item =>
        String(item.id) === String(id)
    );

    if (!station) {
        showAdminToast("Station not found.");
        return;
    }

    document.getElementById("stationId").value = station.id;
    document.getElementById("stationName").value =
        station.name || station.stationName || "";

    document.getElementById("stationLocation").value =
        station.location || "";

    document.getElementById("stationPrice").value =
        station.price || "";

    document.getElementById("stationPower").value =
        station.power || station.chargingPower || "";

    document.getElementById("stationStatus").value =
        station.status || "Available";

    document.getElementById("stationSubmitBtn").textContent =
        "Update Station";

    document.getElementById("stationForm").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}


/* =====================================
   DELETE STATION
===================================== */

function deleteStation(id) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this station?"
    );

    if (!confirmDelete) return;

    const stations = getStations().filter(item =>
        String(item.id) !== String(id)
    );

    saveData(STORAGE_KEYS.stations, stations);

    renderStations();
    updateDashboard();

    showAdminToast("Station deleted successfully!");
}


/* =====================================
   CLEAR STATION FORM
===================================== */

const stationCancelBtn = document.getElementById("stationCancelBtn");

if (stationCancelBtn) {
    stationCancelBtn.addEventListener("click", function () {
        document.getElementById("stationId").value = "";

        document.getElementById("stationSubmitBtn").textContent =
            "+ Add Station";
    });
}


/* =====================================
   STATUS CLASS
===================================== */

function getStatusClass(status) {
    const value = String(status || "").toLowerCase();

    if (
        value.includes("available") ||
        value.includes("confirm") ||
        value.includes("complete") ||
        value.includes("success") ||
        value.includes("paid")
    ) {
        return "status-available";
    }

    if (
        value.includes("busy") ||
        value.includes("pending") ||
        value.includes("progress")
    ) {
        return "status-pending";
    }

    if (
        value.includes("maintenance") ||
        value.includes("cancel") ||
        value.includes("fail")
    ) {
        return "status-cancelled";
    }

    return "status-pending";
}


/* =====================================
   MANAGE BOOKINGS
===================================== */

function renderBookings() {
    const tbody = document.getElementById("bookingsTable");

    if (!tbody) return;

    const bookings = getBookings();

    if (bookings.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-message">
                    No bookings available.
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = bookings.map(booking => {
        const customer =
            booking.customerName ||
            booking.name ||
            booking.userName ||
            booking.email ||
            "Customer";

        const station =
            booking.stationName ||
            booking.station ||
            booking.nameOfStation ||
            "-";

        const date =
            booking.date ||
            booking.bookingDate ||
            booking.createdAt ||
            "";

        const time =
            booking.time ||
            booking.bookingTime ||
            "-";

        const amount =
            booking.amount ??
            booking.totalAmount ??
            booking.price;

        const status = booking.status || "Pending";

        return `
            <tr>
                <td>${escapeHTML(customer)}</td>
                <td>${escapeHTML(station)}</td>
                <td>${formatDate(date)}</td>
                <td>${escapeHTML(time)}</td>
                <td>${formatAmount(amount)}</td>
                <td>
                    <span class="status-badge ${getStatusClass(status)}">
                        ${escapeHTML(status)}
                    </span>
                </td>
            </tr>
        `;
    }).join("");
}


/* =====================================
   RECENT BOOKINGS
===================================== */

function renderRecentBookings() {
    const tbody = document.getElementById("recentBookings");

    if (!tbody) return;

    const bookings = getBookings().slice(-5).reverse();

    if (bookings.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-message">
                    No bookings available.
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = bookings.map(booking => {
        const customer =
            booking.customerName ||
            booking.name ||
            booking.userName ||
            booking.email ||
            "Customer";

        const station =
            booking.stationName ||
            booking.station ||
            "-";

        const date =
            booking.date ||
            booking.bookingDate ||
            booking.createdAt ||
            "";

        const amount =
            booking.amount ??
            booking.totalAmount ??
            booking.price;

        const status = booking.status || "Pending";

        return `
            <tr>
                <td>${escapeHTML(customer)}</td>
                <td>${escapeHTML(station)}</td>
                <td>${formatDate(date)}</td>
                <td>${formatAmount(amount)}</td>
                <td>
                    <span class="status-badge ${getStatusClass(status)}">
                        ${escapeHTML(status)}
                    </span>
                </td>
            </tr>
        `;
    }).join("");
}


/* =====================================
   MANAGE USERS
===================================== */

function renderUsers() {
    const tbody = document.getElementById("usersTable");

    if (!tbody) return;

    let users = getUsers();

    // Include the currently logged-in user if not already in the list.
    const currentUser = localStorage.getItem(STORAGE_KEYS.user);

    if (currentUser) {
        try {
            const parsedUser = JSON.parse(currentUser);

            if (parsedUser && typeof parsedUser === "object") {
                const alreadyExists = users.some(user =>
                    user.email &&
                    parsedUser.email &&
                    user.email.toLowerCase() === parsedUser.email.toLowerCase()
                );

                if (!alreadyExists) {
                    users = [...users, parsedUser];
                }
            }
        } catch (error) {
            // Ignore non-JSON current-user values.
        }
    }

    if (users.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="3" class="empty-message">
                    No users available.
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = users.map(user => {
        const name =
            user.name ||
            user.fullName ||
            user.username ||
            "User";

        const email = user.email || "-";

        return `
            <tr>
                <td>${escapeHTML(name)}</td>
                <td>${escapeHTML(email)}</td>
                <td>
                    <span class="status-badge status-available">
                        Registered
                    </span>
                </td>
            </tr>
        `;
    }).join("");
}


/* =====================================
   CUSTOMER REVIEWS
===================================== */

function renderReviews() {
    const container = document.getElementById("adminReviewsList");

    if (!container) return;

    const reviews = getReviews();

    if (reviews.length === 0) {
        container.innerHTML = `
            <p class="empty-message">
                No customer reviews available.
            </p>
        `;

        setText("adminAverageRating", "0.0 ⭐");
        setText("adminReviewCount", "0");

        return;
    }

    const totalRating = reviews.reduce((sum, review) => {
        return sum + Number(review.rating || 0);
    }, 0);

    const averageRating = totalRating / reviews.length;

    setText("adminAverageRating", averageRating.toFixed(1) + " ⭐");
    setText("adminReviewCount", reviews.length);

    container.innerHTML = reviews.slice().reverse().map(review => {
        const name =
            review.name ||
            review.customerName ||
            "Anonymous";

        const rating = Math.min(
            5,
            Math.max(0, Number(review.rating) || 0)
        );

        const message =
            review.message ||
            review.text ||
            review.review ||
            "";

        const date =
            review.date ||
            review.createdAt ||
            "";

        return `
            <div class="admin-review-card">

                <div class="admin-review-header">
                    <div>
                        <h4>${escapeHTML(name)}</h4>
                        <small>${formatDate(date)}</small>
                    </div>

                    <div class="admin-review-stars">
                        ${"★".repeat(rating)}${"☆".repeat(5 - rating)}
                    </div>
                </div>

                <p>${escapeHTML(message)}</p>

            </div>
        `;
    }).join("");
}


/* =====================================
   REFRESH REPORTS
===================================== */

const refreshReports = document.getElementById("refreshReports");

if (refreshReports) {
    refreshReports.addEventListener("click", function () {
        updateDashboard();
        renderStations();
        renderBookings();
        renderUsers();
        renderReviews();

        showAdminToast("Reports refreshed successfully!");
    });
}


/* =====================================
   SIDEBAR ACTIVE LINK
===================================== */

const navLinks = document.querySelectorAll(".nav-link");

navLinks.forEach(link => {
    link.addEventListener("click", function () {
        navLinks.forEach(item => item.classList.remove("active"));

        this.classList.add("active");
    });
});


/* =====================================
   UPDATE WHEN STORAGE CHANGES
===================================== */

window.addEventListener("storage", function (event) {
    if (
        Object.values(STORAGE_KEYS).includes(event.key) ||
        event.key === null
    ) {
        updateDashboard();
        renderStations();
        renderBookings();
        renderUsers();
        renderReviews();
    }
});


/* =====================================
   INITIALIZE ADMIN PANEL
===================================== */

function initializeAdminPanel() {
    updateDashboard();
    renderStations();
    renderBookings();
    renderUsers();
    renderReviews();
}

document.addEventListener("DOMContentLoaded", initializeAdminPanel);

// Also initialize if this script loads after DOMContentLoaded.
if (document.readyState !== "loading") {
    initializeAdminPanel();
}
