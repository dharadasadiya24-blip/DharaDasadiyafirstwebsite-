/* =========================================
   GREENCHARGE - MAIN JAVASCRIPT
========================================= */

const STORAGE = {
    bookings: "greencharge_bookings",
    user: "greencharge_user",
    users: "greencharge_users",
    reviews: "greencharge_reviews"
};

let stations = [
    {
        id: 1,
        name: "GreenCharge SG Highway",
        address: "SG Highway, Ahmedabad",
        lat: 23.0395,
        lng: 72.5060,
        status: "Available",
        chargers: 8,
        power: "60 kW",
        price: 12,
        fast: true
    },
    {
        id: 2,
        name: "GreenCharge Satellite",
        address: "Satellite, Ahmedabad",
        lat: 23.0258,
        lng: 72.5090,
        status: "Available",
        chargers: 6,
        power: "30 kW",
        price: 10,
        fast: true
    },
    {
        id: 3,
        name: "GreenCharge Vastrapur",
        address: "Vastrapur, Ahmedabad",
        lat: 23.0350,
        lng: 72.5290,
        status: "Busy",
        chargers: 4,
        power: "22 kW",
        price: 8,
        fast: false
    },
    {
        id: 4,
        name: "GreenCharge Maninagar",
        address: "Maninagar, Ahmedabad",
        lat: 22.9970,
        lng: 72.6040,
        status: "Available",
        chargers: 5,
        power: "50 kW",
        price: 11,
        fast: true
    },
    {
        id: 5,
        name: "GreenCharge Navrangpura",
        address: "Navrangpura, Ahmedabad",
        lat: 23.0350,
        lng: 72.5610,
        status: "Busy",
        chargers: 3,
        power: "22 kW",
        price: 7,
        fast: false
    },
    {
        id: 6,
        name: "GreenCharge Bopal",
        address: "Bopal, Ahmedabad",
        lat: 23.0320,
        lng: 72.4650,
        status: "Available",
        chargers: 7,
        power: "60 kW",
        price: 12,
        fast: true
    }
];

let map = null;
let markers = [];
let currentFilter = "all";
let selectedRating = 0;
let paymentMethod = "upi";
let currentAmount = 500;
let userLocationMarker = null;

/* =========================================
   STORAGE HELPERS
========================================= */

function getBookings() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE.bookings)) || [];
    } catch {
        return [];
    }
}

function saveBookings(bookings) {
    localStorage.setItem(STORAGE.bookings, JSON.stringify(bookings));
}

function getReviews() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE.reviews)) || [];
    } catch {
        return [];
    }
}

function saveReviews(reviews) {
    localStorage.setItem(STORAGE.reviews, JSON.stringify(reviews));
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[char];
    });
}

/* =========================================
   TOAST
========================================= */

let toastTimer;

function showToast(message) {
    const toast = document.getElementById("toast");
    const toastMessage = document.getElementById("toastMessage");

    if (!toast || !toastMessage) {
        alert(message);
        return;
    }

    toastMessage.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

/* =========================================
   NAVIGATION
========================================= */

function toggleMenu() {
    document.getElementById("navLinks")?.classList.toggle("show");
}

function scrollToSection(id) {
    document.getElementById(id)?.scrollIntoView({
        behavior: "smooth"
    });

    document.getElementById("navLinks")?.classList.remove("show");
}

document.querySelectorAll(".nav-links a").forEach(link => {
    link.addEventListener("click", () => {
        document.getElementById("navLinks")?.classList.remove("show");
    });
});

/* =========================================
   STATIONS
========================================= */

function renderStations(filter = currentFilter) {
    const list = document.getElementById("stationList");
    if (!list) return;

    currentFilter = filter;

    let filtered = stations.filter(station => {
        if (filter === "available") {
            return station.status === "Available";
        }

        if (filter === "fast") {
            return station.fast;
        }

        if (filter === "free") {
            return station.price <= 10;
        }

        return true;
    });

    list.innerHTML = "";

    if (!filtered.length) {
        list.innerHTML = "<p>No stations found.</p>";
        return;
    }

    filtered.forEach(station => {
        const card = document.createElement("div");
        card.className = "station-card";

        card.innerHTML = `
            <h3>${escapeHTML(station.name)}</h3>
            <p><i class="fa-solid fa-location-dot"></i> ${escapeHTML(station.address)}</p>
            <p><i class="fa-solid fa-bolt"></i> ${escapeHTML(station.power)} · ${station.chargers} Chargers</p>
            <p>₹${station.price} / kWh</p>
            <p>
                <strong style="color:${station.status === "Available" ? "#258542" : "#d94a35"}">
                    ${escapeHTML(station.status)}
                </strong>
            </p>
            <button type="button" onclick="focusStation(${station.id})">View Station</button>
        `;

        list.appendChild(card);
    });
}

function filterStations(filter, button) {
    document.querySelectorAll(".filter").forEach(btn => {
        btn.classList.remove("active");
    });

    if (button) button.classList.add("active");

    renderStations(filter);
}

/* =========================================
   MAP
========================================= */

function initializeMap() {
    const mapElement = document.getElementById("map");

    if (!mapElement || typeof L === "undefined") return;

    map = L.map("map").setView([23.0225, 72.5714], 12);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    renderMapMarkers();
}

function renderMapMarkers() {
    if (!map) return;

    markers.forEach(marker => map.removeLayer(marker));
    markers = [];

    stations.forEach(station => {
        const marker = L.marker([station.lat, station.lng]).addTo(map);

        marker.bindPopup(`
            <strong>${escapeHTML(station.name)}</strong><br>
            ${escapeHTML(station.address)}<br>
            Status: ${escapeHTML(station.status)}<br>
            Price: ₹${station.price}/kWh
        `);

        markers.push(marker);
    });
}

function focusStation(id) {
    const station = stations.find(item => item.id === id);
    if (!station) return;

    if (map) {
        map.setView([station.lat, station.lng], 16);

        const marker = markers[stations.indexOf(station)];

        if (marker) marker.openPopup();
    }

    const select = document.getElementById("bookingStation");

    if (select) {
        select.value = String(station.id);
        calculatePrice();
    }

    showToast(station.name);
}

function zoomMap(direction) {
    if (!map) return;

    if (direction > 0) {
        map.zoomIn();
    } else {
        map.zoomOut();
    }
}

function locateOnMap() {
    if (!map) return;
    getLiveLocation();
}

/* =========================================
   LIVE LOCATION
========================================= */

function getLiveLocation() {
    if (!navigator.geolocation) {
        showToast("Geolocation is not supported.");
        return;
    }

    showToast("Detecting your location...");

    navigator.geolocation.getCurrentPosition(
        position => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;

            const locationText = document.getElementById("locationText");

            if (locationText) {
                locationText.textContent =
                    `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
            }

            if (map) {
                map.setView([lat, lng], 14);

                if (userLocationMarker) {
                    map.removeLayer(userLocationMarker);
                }

                userLocationMarker = L.marker([lat, lng])
                    .addTo(map)
                    .bindPopup("Your Location")
                    .openPopup();
            }

            showToast("Location detected successfully!");
        },
        error => {
            let message = "Unable to detect location.";

            if (error.code === 1) {
                message = "Please allow location permission.";
            }

            showToast(message);
        },
        {
            enableHighAccuracy: true,
            timeout: 10000
        }
    );
}

function findNearbyStations() {
    getLiveLocation();
}

/* =========================================
   BOOKING FORM
========================================= */

function fillStationOptions() {
    const select = document.getElementById("bookingStation");
    if (!select) return;

    select.innerHTML = '<option value="">Select Station</option>';

    stations.forEach(station => {
        const option = document.createElement("option");
        option.value = station.id;
        option.textContent = station.name;
        select.appendChild(option);
    });
}

function calculatePrice() {
    const stationId = Number(
        document.getElementById("bookingStation")?.value
    );

    const duration = Number(
        document.getElementById("duration")?.value || 30
    );

    const station = stations.find(item => item.id === stationId);

    const price = station
        ? Math.round(station.price * (duration / 60) * 5)
        : 0;

    const estimated = document.getElementById("estimatedPrice");

    if (estimated) {
        estimated.textContent = `₹${price}`;
    }

    currentAmount = price || 500;

    const paymentAmount = document.getElementById("paymentAmount");

    if (paymentAmount) {
        paymentAmount.textContent = `₹${currentAmount}`;
    }

    generatePaymentQR();
}

function submitBooking(event) {
    event.preventDefault();

    const stationId = Number(
        document.getElementById("bookingStation").value
    );

    const station = stations.find(item => item.id === stationId);

    if (!station) {
        showToast("Please select a station.");
        return;
    }

    if (station.status !== "Available") {
        showToast("This station is currently busy.");
        return;
    }

    const date = document.getElementById("bookingDate").value;
    const time = document.getElementById("bookingTime").value;

    if (!date || !time) {
        showToast("Please select date and time.");
        return;
    }

    const selectedDate = new Date(`${date}T${time}`);

    if (Number.isNaN(selectedDate.getTime()) || selectedDate < new Date()) {
        showToast("Please select a future date and time.");
        return;
    }

    calculatePrice();

    const booking = {
        id: Date.now(),
        stationId: station.id,
        station: station.name,
        date,
        time,
        duration: document.getElementById("duration").value,
        chargerType: document.getElementById("chargerType").value,
        price: currentAmount,
        status: "Confirmed",
        createdAt: new Date().toISOString()
    };

    const bookings = getBookings();
    bookings.push(booking);
    saveBookings(bookings);

    showToast("Booking confirmed successfully!");

    document.getElementById("paymentAmount").textContent =
        `₹${booking.price}`;

    document.getElementById("payment").scrollIntoView({
        behavior: "smooth"
    });

    renderBookingHistory();
    refreshDashboard();
}

/* =========================================
   BOOKING HISTORY
========================================= */

function renderBookingHistory() {
    const container = document.getElementById("bookingHistory");
    if (!container) return;

    const bookings = getBookings().slice().reverse();

    if (!bookings.length) {
        container.innerHTML = "<p>No bookings yet.</p>";
        return;
    }

    container.innerHTML = bookings.slice(0, 5).map(booking => `
        <div class="station-card">
            <h3>${escapeHTML(booking.station)}</h3>
            <p>Date: ${escapeHTML(booking.date)} | Time: ${escapeHTML(booking.time)}</p>
            <p>Duration: ${escapeHTML(booking.duration)} minutes</p>
            <p>Amount: ₹${Number(booking.price) || 0}</p>
            <p>Status: ${escapeHTML(booking.status)}</p>
        </div>
    `).join("");
}

function showAllBookings() {
    const bookings = getBookings();

    if (!bookings.length) {
        showToast("No bookings found.");
        return;
    }

    const message = bookings.map(booking =>
        `${booking.station} - ${booking.date} - ₹${booking.price} - ${booking.status}`
    ).join("\n");

    alert(message);
}

/* =========================================
   DASHBOARD
========================================= */

function refreshDashboard() {
    const bookings = getBookings();

    const total = bookings.reduce((sum, booking) => {
        return sum + (Number(booking.price) || 0);
    }, 0);

    const count = bookings.length;

    const energy = bookings.reduce((sum, booking) => {
        return sum + (Number(booking.duration) || 0) / 60 * 5;
    }, 0);

    const totalEnergy = document.getElementById("totalEnergy");
    const totalSpent = document.getElementById("totalSpent");
    const bookingCount = document.getElementById("bookingCount");
    const co2Saved = document.getElementById("co2Saved");

    if (totalEnergy) totalEnergy.textContent = `${energy.toFixed(1)} kWh`;
    if (totalSpent) totalSpent.textContent = `₹${total}`;
    if (bookingCount) bookingCount.textContent = count;
    if (co2Saved) co2Saved.textContent = `${(energy * 0.336).toFixed(1)} kg`;

    renderBookingHistory();
}

/* =========================================
   PAYMENT
========================================= */

function selectPayment(method, button) {
    paymentMethod = method;

    document.querySelectorAll(".payment-tab").forEach(tab => {
        tab.classList.remove("active");
    });

    if (button) button.classList.add("active");

    const upi = document.getElementById("upiPayment");
    const card = document.getElementById("cardPayment");
    const actionText = document.getElementById("paymentActionText");

    if (upi) upi.classList.toggle("hidden", method !== "upi");
    if (card) card.classList.toggle("hidden", method !== "card");

    if (actionText) {
        actionText.textContent =
            method === "upi" ? "Open UPI App" : "Pay by Card";
    }
}

function generatePaymentQR() {
    const qr = document.getElementById("paymentQr");
    const upiInput = document.getElementById("merchantUpiId");

    if (!qr || typeof QRCode === "undefined") return;

    const upiId = upiInput?.value.trim() || "greencharge@upi";

    qr.innerHTML = "";

    const upiLink =
        `upi://pay?pa=${encodeURIComponent(upiId)}` +
        `&pn=${encodeURIComponent("GreenCharge")}` +
        `&am=${currentAmount}` +
        `&cu=INR`;

    new QRCode(qr, {
        text: upiLink,
        width: 170,
        height: 170
    });
}

function copyUPI() {
    const upi = document.getElementById("merchantUpiId")?.value;

    if (!upi) return;

    navigator.clipboard.writeText(upi)
        .then(() => showToast("UPI ID copied!"))
        .catch(() => showToast("Unable to copy UPI ID."));
}

function makePayment() {
    if (paymentMethod === "upi") {
        const upiId = document.getElementById("merchantUpiId")?.value.trim();

        if (!upiId || !upiId.includes("@")) {
            showToast("Please enter a valid UPI ID.");
            return;
        }

        const upiLink =
            `upi://pay?pa=${encodeURIComponent(upiId)}` +
            `&pn=${encodeURIComponent("GreenCharge")}` +
            `&am=${currentAmount}&cu=INR`;

        window.location.href = upiLink;

        showToast("Verify payment in your UPI app.");
        return;
    }

    const cardNumber = document.getElementById("cardNumber")?.value.replace(/\s/g, "");
    const expiry = document.getElementById("cardExpiry")?.value.trim();
    const cvv = document.getElementById("cardCVV")?.value.trim();

    if (!cardNumber || !/^\d{16}$/.test(cardNumber)) {
        showToast("Enter a valid 16-digit card number.");
        return;
    }

    if (!expiry || !/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
        showToast("Enter expiry as MM/YY.");
        return;
    }

    if (!cvv || !/^\d{3}$/.test(cvv)) {
        showToast("Enter a valid 3-digit CVV.");
        return;
    }

    showToast("Demo payment successful!");

    // Demo only: no real card payment is processed.
}

/* =========================================
   LOGIN / SIGNUP
========================================= */

function openLogin() {
    document.getElementById("loginModal")?.classList.add("show");
}

function closeModal(id) {
    document.getElementById(id)?.classList.remove("show");
}

function switchToSignup() {
    closeModal("loginModal");
    document.getElementById("signupModal")?.classList.add("show");
}

function switchToLogin() {
    closeModal("signupModal");
    openLogin();
}

function getUsers() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE.users)) || [];
    } catch {
        return [];
    }
}

function signupUser(event) {
    event.preventDefault();

    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim().toLowerCase();
    const password = document.getElementById("signupPassword").value;

    if (!name || !email || password.length < 6) {
        showToast("Please enter valid account details.");
        return;
    }

    const users = getUsers();

    if (users.some(user => user.email === email)) {
        showToast("This email is already registered.");
        return;
    }

    users.push({ name, email, password });

    localStorage.setItem(STORAGE.users, JSON.stringify(users));

    localStorage.setItem(STORAGE.user, JSON.stringify({
        name,
        email
    }));

    updateLoginButton();

    closeModal("signupModal");
    event.target.reset();

    showToast("Account created successfully!");
}

function loginUser(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    const users = getUsers();

    const user = users.find(item =>
        item.email === email && item.password === password
    );

    if (!user) {
        showToast("Incorrect email or password.");
        return;
    }

    localStorage.setItem(STORAGE.user, JSON.stringify({
        name: user.name,
        email: user.email
    }));

    updateLoginButton();

    closeModal("loginModal");
    event.target.reset();

    showToast(`Welcome ${user.name}!`);
}

function updateLoginButton() {
    const button = document.getElementById("loginNavBtn");
    if (!button) return;

    let user = null;

    try {
        user = JSON.parse(localStorage.getItem(STORAGE.user));
    } catch {
        user = null;
    }

    if (user) {
        button.textContent = "Logout";
        button.onclick = logoutUser;
    } else {
        button.textContent = "Login";
        button.onclick = openLogin;
    }
}

function logoutUser() {
    localStorage.removeItem(STORAGE.user);
    updateLoginButton();
    showToast("Logged out successfully.");
}

/* =========================================
   CUSTOMER REVIEWS - NEW FEATURE
========================================= */

function setupReviewStars() {
    const stars = document.querySelectorAll("#reviewStars button");
    const ratingInput = document.getElementById("reviewRating");

    stars.forEach(star => {
        star.addEventListener("click", () => {
            selectedRating = Number(star.dataset.rating);

            if (ratingInput) {
                ratingInput.value = selectedRating;
            }

            stars.forEach(item => {
                item.classList.toggle(
                    "active",
                    Number(item.dataset.rating) <= selectedRating
                );
            });
        });
    });
}

function submitReview(event) {
    event.preventDefault();

    const nameInput = document.getElementById("reviewName");
    const messageInput = document.getElementById("reviewMessage");

    const name = nameInput?.value.trim();
    const message = messageInput?.value.trim();

    if (!name || name.length > 50) {
        showToast("Please enter a valid name.");
        return;
    }

    if (!selectedRating || selectedRating < 1 || selectedRating > 5) {
        showToast("Please select a star rating.");
        return;
    }

    if (!message || message.length > 500) {
        showToast("Please write a review (maximum 500 characters).");
        return;
    }

    const reviews = getReviews();

    reviews.unshift({
        id: Date.now(),
        name,
        rating: selectedRating,
        message,
        date: new Date().toLocaleDateString("en-IN")
    });

    saveReviews(reviews);

    event.target.reset();

    selectedRating = 0;

    document.querySelectorAll("#reviewStars button").forEach(star => {
        star.classList.remove("active");
    });

    const ratingInput = document.getElementById("reviewRating");
    if (ratingInput) ratingInput.value = "0";

    renderReviews();

    showToast("Thank you for your review!");
}

function renderReviews() {
    const list = document.getElementById("reviewsList");
    const average = document.getElementById("averageRating");
    const count = document.getElementById("reviewCount");

    if (!list) return;

    const reviews = getReviews();

    if (!reviews.length) {
        list.innerHTML = "<p>No reviews yet. Be the first to review GreenCharge!</p>";

        if (average) average.textContent = "0.0 / 5";
        if (count) count.textContent = "0 Reviews";

        return;
    }

    const totalRating = reviews.reduce((sum, review) => {
        return sum + Number(review.rating);
    }, 0);

    const avg = totalRating / reviews.length;

    if (average) average.textContent = `${avg.toFixed(1)} / 5`;
    if (count) count.textContent =
        `${reviews.length} ${reviews.length === 1 ? "Review" : "Reviews"}`;

    list.innerHTML = reviews.map(review => {
        const rating = Math.min(5, Math.max(0, Number(review.rating) || 0));

        return `
            <div class="review-card">
                <h4>${escapeHTML(review.name)}</h4>
                <div class="review-rating">${"★".repeat(rating)}${"☆".repeat(5 - rating)}</div>
                <p>${escapeHTML(review.message)}</p>
                <span class="review-date">${escapeHTML(review.date || "")}</span>
            </div>
        `;
    }).join("");
}

/* =========================================
   EMERGENCY
========================================= */

function callEmergency() {
    window.location.href = "tel:112";
}

function sendEmergencyLocation() {
    if (!navigator.geolocation) {
        showToast("Location is not supported.");
        return;
    }

    navigator.geolocation.getCurrentPosition(
        position => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;

            const link = `https://www.google.com/maps?q=${lat},${lng}`;

            window.open(link, "_blank");
            showToast("Your location opened in Maps.");
        },
        () => showToast("Please allow location permission.")
    );
}

/* =========================================
   INITIALIZATION
========================================= */

document.addEventListener("DOMContentLoaded", () => {
    renderStations();
    fillStationOptions();
    initializeMap();

    refreshDashboard();
    renderReviews();

    setupReviewStars();

    const reviewForm = document.getElementById("reviewForm");

    if (reviewForm) {
        reviewForm.addEventListener("submit", submitReview);
    }

    const stationSelect = document.getElementById("bookingStation");
    const durationSelect = document.getElementById("duration");

    stationSelect?.addEventListener("change", calculatePrice);
    durationSelect?.addEventListener("change", calculatePrice);

    const upiInput = document.getElementById("merchantUpiId");

    upiInput?.addEventListener("input", generatePaymentQR);

    const today = new Date().toISOString().split("T")[0];
    const dateInput = document.getElementById("bookingDate");

    if (dateInput) {
        dateInput.min = today;
    }

    updateLoginButton();

    calculatePrice();
});
