```javascript
// ===================================
// GREENCHARGE - MAIN JAVASCRIPT
// ===================================

// Charging Stations
const stations = [
    {
        id: 1,
        name: "GreenCharge Ahmedabad",
        city: "Ahmedabad",
        address: "SG Highway, Ahmedabad",
        charger: "Fast Charging",
        power: "60 kW",
        price: "₹18 / kWh",
        lat: 23.0395,
        lng: 72.5293
    },
    {
        id: 2,
        name: "GreenCharge Rajkot",
        city: "Rajkot",
        address: "Kalawad Road, Rajkot",
        charger: "Fast Charging",
        power: "50 kW",
        price: "₹17 / kWh",
        lat: 22.3039,
        lng: 70.8022
    },
    {
        id: 3,
        name: "GreenCharge Surat",
        city: "Surat",
        address: "Adajan, Surat",
        charger: "Fast Charging",
        power: "60 kW",
        price: "₹18 / kWh",
        lat: 21.1702,
        lng: 72.8311
    },
    {
        id: 4,
        name: "GreenCharge Vadodara",
        city: "Vadodara",
        address: "Alkapuri, Vadodara",
        charger: "Normal Charging",
        power: "30 kW",
        price: "₹16 / kWh",
        lat: 22.3072,
        lng: 73.1812
    },
    {
        id: 5,
        name: "GreenCharge Jamnagar",
        city: "Jamnagar",
        address: "Patel Colony, Jamnagar",
        charger: "Fast Charging",
        power: "50 kW",
        price: "₹17 / kWh",
        lat: 22.4707,
        lng: 70.0577
    },
    {
        id: 6,
        name: "GreenCharge Bhuj",
        city: "Bhuj",
        address: "Airport Road, Bhuj",
        charger: "Normal Charging",
        power: "30 kW",
        price: "₹16 / kWh",
        lat: 23.2419,
        lng: 69.6669
    },
    {
        id: 7,
        name: "GreenCharge Surendranagar",
        city: "Surendranagar",
        address: "Wadhwan Road, Surendranagar",
        charger: "Fast Charging",
        power: "50 kW",
        price: "₹17 / kWh",
        lat: 22.7271,
        lng: 71.6486
    },
    {
        id: 8,
        name: "GreenCharge Hyderabad",
        city: "Hyderabad",
        address: "Hitech City, Hyderabad",
        charger: "Fast Charging",
        power: "60 kW",
        price: "₹18 / kWh",
        lat: 17.4435,
        lng: 78.3772
    }
];

// Local Storage
function getData(key) {
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch (error) {
        return [];
    }
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

// ===================================
// DISPLAY STATIONS
// ===================================

function displayStations(list = stations) {
    const container = document.getElementById("stationList");

    if (!container) return;

    if (list.length === 0) {
        container.innerHTML = "<p>No stations found.</p>";
        return;
    }

    container.innerHTML = list.map(station => `
        <div class="station-card">
            <h3><i class="fas fa-charging-station"></i> ${station.name}</h3>
            <p><b>City:</b> ${station.city}</p>
            <p><b>Address:</b> ${station.address}</p>
            <p><b>Charger:</b> ${station.charger}</p>
            <p><b>Power:</b> ${station.power}</p>
            <p><b>Price:</b> ${station.price}</p>

            <button onclick="selectStation(${station.id})">
                Book This Station
            </button>

            <button onclick="showOnMap(${station.id})">
                View Map
            </button>
        </div>
    `).join("");

    updateDashboard();
}

// ===================================
// SEARCH STATIONS
// ===================================

function searchStations() {
    const search = document.getElementById("citySearch").value
        .trim()
        .toLowerCase();

    const filtered = stations.filter(station =>
        station.city.toLowerCase().includes(search) ||
        station.name.toLowerCase().includes(search) ||
        station.address.toLowerCase().includes(search)
    );

    displayStations(filtered);

    if (filtered.length > 0) {
        showOnMap(filtered[0].id);
    }
}

// ===================================
// MAP USING LEAFLET
// ===================================

let map;
let markers = {};

function initializeMap() {
    if (!document.getElementById("map") || typeof L === "undefined") {
        return;
    }

    map = L.map("map").setView([22.9734, 72.5714], 6);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors"
    }).addTo(map);

    stations.forEach(station => {
        const marker = L.marker([station.lat, station.lng]).addTo(map);

        marker.bindPopup(`
            <b>${station.name}</b><br>
            ${station.address}<br>
            ${station.charger}<br>
            ${station.price}
        `);

        markers[station.id] = marker;
    });
}

function showOnMap(id) {
    const station = stations.find(item => item.id === id);

    if (!station || !map) return;

    map.setView([station.lat, station.lng], 15);

    if (markers[id]) {
        markers[id].openPopup();
    }

    document.getElementById("map").scrollIntoView({
        behavior: "smooth"
    });
}

// ===================================
// LIVE USER LOCATION
// ===================================

function showMyLocation() {
    if (!navigator.geolocation) {
        alert("Your browser does not support location.");
        return;
    }

    navigator.geolocation.getCurrentPosition(
        position => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;

            if (!map) return;

            map.setView([lat, lng], 14);

            L.marker([lat, lng])
                .addTo(map)
                .bindPopup("Your Current Location")
                .openPopup();
        },
        () => alert("Unable to access your location. Please allow location permission.")
    );
}

// ===================================
// BOOKING STATION DROPDOWN
// ===================================

function loadBookingStations(city = "") {
    const select = document.getElementById("bookingStation");

    if (!select) return;

    const filtered = city
        ? stations.filter(s => s.city.toLowerCase() === city.toLowerCase())
        : stations;

    select.innerHTML = '<option value="">Select Station</option>';

    filtered.forEach(station => {
        const option = document.createElement("option");
        option.value = station.id;
        option.textContent = station.name;
        select.appendChild(option);
    });
}

function selectStation(id) {
    const station = stations.find(s => s.id === id);

    if (!station) return;

    document.getElementById("bookingCity").value = station.city;
    loadBookingStations(station.city);
    document.getElementById("bookingStation").value = station.id;

    document.getElementById("booking").scrollIntoView({
        behavior: "smooth"
    });
}

// ===================================
// BOOKING FORM
// ===================================

const bookingForm = document.getElementById("bookingForm");

if (bookingForm) {
    bookingForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const booking = {
            id: Date.now(),
            name: document.getElementById("customerName").value.trim(),
            phone: document.getElementById("customerPhone").value.trim(),
            city: document.getElementById("bookingCity").value,
            stationId: Number(document.getElementById("bookingStation").value),
            date: document.getElementById("bookingDate").value,
            time: document.getElementById("bookingTime").value,
            vehicle: document.getElementById("vehicleType").value,
            status: "Confirmed",
            createdAt: new Date().toISOString()
        };

        if (!/^[0-9]{10}$/.test(booking.phone)) {
            alert("Please enter a valid 10-digit mobile number.");
            return;
        }

        const allBookings = getData("greenchargeBookings");

        allBookings.push(booking);

        saveData("greenchargeBookings", allBookings);

        document.getElementById("bookingMessage").innerHTML =
            "✅ Booking submitted successfully! Booking ID: " + booking.id;

        bookingForm.reset();
        loadBookingStations();
        updateDashboard();
    });
}

// ===================================
// CUSTOMER REVIEWS
// ===================================

function displayReviews() {
    const container = document.getElementById("reviewList");

    if (!container) return;

    const reviews = getData("greenchargeReviews");

    if (reviews.length === 0) {
        container.innerHTML = "<p>No reviews yet. Be the first to review!</p>";
        return;
    }

    container.innerHTML = reviews.slice().reverse().map(review => `
        <div class="review-card">
            <h3>${escapeHTML(review.name)}</h3>
            <div class="rating">${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)}</div>
            <p>${escapeHTML(review.text)}</p>
            <small>${new Date(review.date).toLocaleDateString()}</small>
        </div>
    `).join("");
}

const reviewForm = document.getElementById("reviewForm");

if (reviewForm) {
    reviewForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const review = {
            id: Date.now(),
            name: document.getElementById("reviewName").value.trim(),
            rating: Number(document.getElementById("reviewRating").value),
            text: document.getElementById("reviewText").value.trim(),
            date: new Date().toISOString()
        };

        if (!review.name || !review.text ||
            review.rating < 1 || review.rating > 5) {
            alert("Please fill all review details.");
            return;
        }

        const reviews = getData("greenchargeReviews");

        reviews.push(review);

        saveData("greenchargeReviews", reviews);

        alert("Thank you! Your review has been submitted.");

        reviewForm.reset();
        displayReviews();
        updateDashboard();
    });
}

// ===================================
// HTML SECURITY
// ===================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// ===================================
// CUSTOMER LOGIN
// ===================================

function openLogin() {
    document.getElementById("loginModal").style.display = "flex";
}

function closeLogin() {
    document.getElementById("loginModal").style.display = "none";
}

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const name = document.getElementById("loginName").value.trim();
        const phone = document.getElementById("loginPhone").value.trim();

        if (!/^[0-9]{10}$/.test(phone)) {
            alert("Enter a valid 10-digit mobile number.");
            return;
        }

        localStorage
