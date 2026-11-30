// ===============================
// GREENCHARGE STATION DATA
// ===============================

const stations = [
    {
        id: 1,
        name: "GreenCharge - SG Highway",
        area: "SG Highway, Ahmedabad",
        lat: 23.0396,
        lng: 72.5102,
        ports: 4,
        power: "60 kW",
        price: 18,
        status: "Available"
    },
    {
        id: 2,
        name: "GreenCharge - Navrangpura",
        area: "Navrangpura, Ahmedabad",
        lat: 23.0395,
        lng: 72.5600,
        ports: 3,
        power: "30 kW",
        price: 16,
        status: "Available"
    },
    {
        id: 3,
        name: "GreenCharge - Maninagar",
        area: "Maninagar, Ahmedabad",
        lat: 22.9975,
        lng: 72.6020,
        ports: 2,
        power: "30 kW",
        price: 15,
        status: "Available"
    },
    {
        id: 4,
        name: "GreenCharge - Satellite",
        area: "Satellite, Ahmedabad",
        lat: 23.0258,
        lng: 72.5101,
        ports: 4,
        power: "60 kW",
        price: 18,
        status: "Available"
    },
    {
        id: 5,
        name: "GreenCharge - Gandhinagar",
        area: "Sector 21, Gandhinagar",
        lat: 23.2167,
        lng: 72.6369,
        ports: 3,
        power: "50 kW",
        price: 17,
        status: "Available"
    },
    {
        id: 6,
        name: "GreenCharge - Bopal",
        area: "Bopal, Ahmedabad",
        lat: 23.0390,
        lng: 72.4650,
        ports: 2,
        power: "30 kW",
        price: 15,
        status: "Available"
    }
];


// ===============================
// LOCAL STORAGE
// ===============================

function getData(key) {
    try {
        return JSON.parse(localStorage.getItem(key) || "[]");
    } catch (error) {
        return [];
    }
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}


// ===============================
// STATION LIST
// ===============================

function renderStations(filter = "") {

    const list = document.getElementById("stationList");
    const select = document.getElementById("bookStation");

    if (!list || !select) return;

    const filteredStations = stations.filter(station => {

        return (
            station.name + " " + station.area
        ).toLowerCase().includes(filter.toLowerCase());

    });

    list.innerHTML = filteredStations.map(station => `

        <div class="station-card">

            <span class="tag">${station.status}</span>

            <h3>${station.name}</h3>

            <p>📍 ${station.area}</p>

            <p>⚡ Power: ${station.power}</p>

            <p>🔌 Ports: ${station.ports}</p>

            <p>💰 ₹${station.price} / kWh</p>

            <button
                class="btn"
                onclick="chooseStation(${station.id})">

                Book This Station

            </button>

        </div>

    `).join("");

    if (filteredStations.length === 0) {
        list.innerHTML = "<p>No stations found.</p>";
    }

    select.innerHTML = stations.map(station => `

        <option value="${station.id}">
            ${station.name}
        </option>

    `).join("");

    document.getElementById("stationCount").textContent =
        stations.length;
}


// ===============================
// SELECT STATION
// ===============================

function chooseStation(id) {

    document.getElementById("bookStation").value = id;

    document.getElementById("booking").scrollIntoView({
        behavior: "smooth"
    });

}


// ===============================
// SEARCH STATIONS
// ===============================

document.getElementById("stationSearch")
.addEventListener("input", function () {

    renderStations(this.value);

});


// ===============================
// MAP
// ===============================

let map;

function initMap() {

    const mapElement = document.getElementById("map");

    if (!mapElement) return;

    if (typeof L === "undefined") {

        mapElement.innerHTML =
            "Map load nahi hua. Internet connection check karein.";

        return;
    }

    map = L.map("map").setView(
        [23.05, 72.56],
        11
    );

    L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            maxZoom: 19,

            attribution:
            '&copy; OpenStreetMap contributors'

        }
    ).addTo(map);

    stations.forEach(station => {

        L.marker([
            station.lat,
            station.lng
        ])

        .addTo(map)

        .bindPopup(`

            <h3>${station.name}</h3>

            <p>${station.area}</p>

            <p>${station.power}</p>

            <p>₹${station.price}/kWh</p>

        `);

    });

    setTimeout(() => {
        map.invalidateSize();
    }, 300);

}


// ===============================
// BOOKING
// ===============================

let pendingBooking = null;

document.getElementById("bookingForm")
.addEventListener("submit", function (event) {

    event.preventDefault();

    const name =
        document.getElementById("bookName").value;

    const email =
        document.getElementById("bookEmail").value;

    const stationId =
        Number(document.getElementById("bookStation").value);

    const date =
        document.getElementById("bookDate").value;

    const duration =
        Number(document.getElementById("bookDuration").value);

    const station =
        stations.find(s => s.id === stationId);

    if (!station) {
        alert("Please select a station.");
        return;
    }

    if (new Date(date) <= new Date()) {
        document.getElementById("bookingMessage").textContent =
            "Please select a future date and time.";

        return;
    }

    const amount =
        station.price * 25 * duration;

    pendingBooking = {

        id: Date.now(),

        name: name,

        email: email,

        station: station.name,

        stationId: station.id,

        date: date,

        duration: duration,

        amount: amount,

        status: "Payment Pending",

        createdAt: new Date().toISOString()

    };

    document.getElementById("paymentSummary").textContent =

        station.name +
        " | " +
        duration +
        " Hour(s) | Total ₹" +
        amount;

    document.getElementById("paymentModal")
    .classList.remove("hidden");

});


// ===============================
// PAYMENT
// ===============================

document.getElementById("paymentForm")
.addEventListener("submit", function (event) {

    event.preventDefault();

    if (!pendingBooking) return;

    const method =
        document.getElementById("paymentMethod").value;

    const reference =
        document.getElementById("paymentReference").value;

    if (!reference.trim()) {

        alert("Please enter payment reference.");

        return;
    }

    pendingBooking.status = "Paid (Demo)";

    pendingBooking.paymentMethod = method;

    pendingBooking.paymentReference = reference;

    const bookings =
        getData("greenchargeBookings");

    bookings.push(pendingBooking);

    saveData("greenchargeBookings", bookings);

    document.getElementById("paymentMessage").textContent =
        "Payment successful! Booking confirmed.";

    document.getElementById("bookingMessage").textContent =
        "Your booking has been confirmed!";

    pendingBooking = null;

    updateStats();

    setTimeout(() => {

        document.getElementById("paymentModal")
        .classList.add("hidden");

    }, 1500);

});


// CLOSE PAYMENT

document.getElementById("closePayment")
.onclick = function () {

    document.getElementById("paymentModal")
    .classList.add("hidden");

};


// ===============================
// CUSTOMER LOGIN
// ===============================

document.getElementById("customerLoginBtn")
.onclick = function () {

    document.getElementById("loginModal")
    .classList.remove("hidden");

};

document.getElementById("closeLogin")
.onclick = function () {

    document.getElementById("loginModal")
    .classList.add("hidden");

};

document.getElementById("loginForm")
.addEventListener("submit", function (event) {

    event.preventDefault();

    const email =
        document.getElementById("loginEmail").value.trim();

    const password =
        document.getElementById("loginPassword").value;

    if (!email || password.length < 4) {

        document.getElementById("loginMessage").textContent =
            "Please enter valid login details.";

        return;
    }

    sessionStorage.setItem(
        "greenchargeCustomer",
        email
    );

    document.getElementById("loginMessage").textContent =
        "Login successful! Welcome " + email;

    setTimeout(() => {

        document.getElementById("loginModal")
        .classList.add("hidden");

    }, 1000);

});


// ===============================
// CUSTOMER REVIEWS
// ===============================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function (char) {

        return {

            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"

        }[char];

    });

}

function renderReviews() {

    const reviews =
        getData("greenchargeReviews");

    const box =
        document.getElementById("reviewList");

    box.innerHTML = reviews.map(review => `

        <div class="review-card">

            <h3>${escapeHTML(review.name)}</h3>

            <div class="stars">

                ${"★".repeat(review.rating)}

                ${"☆".repeat(5 - review.rating)}

            </div>

            <p>${escapeHTML(review.text)}</p>

        </div>

    `).join("");

    if (reviews.length === 0) {

        box.innerHTML =
            "<p>No reviews yet. Be the first to review!</p>";

    }

    document.getElementById("reviewCount").textContent =
        reviews.length;

}


document.getElementById("reviewForm")
.addEventListener("submit", function (event) {

    event.preventDefault();

    const reviews =
        getData("greenchargeReviews");

    reviews.unshift({

        id: Date.now(),

        name:
        document.getElementById("reviewName").value,

        rating:
        Number(document.getElementById("reviewRating").value),

        text:
        document.getElementById("reviewText").value,

        date:
        new Date().toISOString()

    });

    saveData("greenchargeReviews", reviews);

    this.reset();

    renderReviews();

});


// ===============================
// DASHBOARD COUNTS
// ===============================

function updateStats() {

    const bookings =
        getData("greenchargeBookings");

    const reviews =
        getData("greenchargeReviews");

    document.getElementById("bookingCount").textContent =
        bookings.length;

    document.getElementById("reviewCount").textContent =
        reviews.length;

    document.getElementById("stationCount").textContent =
        stations.length;

}


// ===============================
// START WEBSITE
// ===============================

renderStations();

initMap();

renderReviews();

updateStats();
