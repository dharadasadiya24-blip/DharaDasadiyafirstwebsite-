```javascript
// =====================================
// VOLROT ADMIN PANEL
// =====================================


// 1. GET DATA FROM LOCAL STORAGE

function getData(key) {
    return JSON.parse(localStorage.getItem(key) || "[]");
}


// 2. SAVE DATA

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}


// 3. GET STATIONS

function getStations() {

    const customStations = getData("volrotCustomStations");

    return customStations;

}


// 4. UPDATE DASHBOARD STATISTICS

function updateStats() {

    const stations = getStations();

    const bookings = getData("volrotBookings");

    const reviews = getData("volrotReviews");

    document.getElementById("totalStations").innerText =
        stations.length;

    document.getElementById("totalBookings").innerText =
        bookings.length;

    document.getElementById("totalReviews").innerText =
        reviews.length;

}


// 5. ADD NEW STATION

document.getElementById("stationForm").addEventListener(
    "submit",
    function(event) {

        event.preventDefault();

        const name = document.getElementById(
            "stationName"
        ).value.trim();

        const city = document.getElementById(
            "stationCity"
        ).value;

        const area = document.getElementById(
            "stationArea"
        ).value.trim();

        const lat = Number(
            document.getElementById("stationLat").value
        );

        const lng = Number(
            document.getElementById("stationLng").value
        );

        const type = document.getElementById(
            "stationType"
        ).value;

        const power = document.getElementById(
            "stationPower"
        ).value.trim();


        if (
            !name ||
            !city ||
            !area ||
            !power ||
            !Number.isFinite(lat) ||
            !Number.isFinite(lng) ||
            lat < -90 ||
            lat > 90 ||
            lng < -180 ||
            lng > 180
        ) {

            alert("Please enter valid station details.");

            return;

        }


        const stations = getStations();

        const newStation = {

            id: Date.now(),

            name: name,

            city: city,

            area: area,

            lat: lat,

            lng: lng,

            type: type,

            power: power

        };


        stations.push(newStation);

        saveData("volrotCustomStations", stations);


        alert("New charging station added successfully!");

        document.getElementById("stationForm").reset();

        displayAdminStations();

        updateStats();

    }
);


// 6. DISPLAY STATIONS

function displayAdminStations() {

    const container = document.getElementById(
        "adminStationList"
    );

    const stations = getStations();

    if (stations.length === 0) {

        container.innerHTML = `
            <p class="empty-message">
                No custom stations added yet.
            </p>
        `;

        return;

    }


    container.innerHTML = stations.map(
        (station, index) => `

            <div class="admin-item">

                <div>

                    <h3>${escapeHTML(station.name)}</h3>

                    <p>📍 ${escapeHTML(station.area)},
                    ${escapeHTML(station.city)}</p>

                    <p>⚡ ${escapeHTML(station.type)} -
                    ${escapeHTML(station.power)}</p>

                    <p>Coordinates:
                    ${station.lat}, ${station.lng}</p>

                </div>

                <button
                    class="delete-btn"
                    onclick="deleteStation(${index})">

                    Delete

                </button>

            </div>

        `
    ).join("");

}


// 7. DELETE STATION

function deleteStation(index) {

    if (!confirm("Are you sure you want to delete this station?")) {

        return;

    }

    const stations = getStations();

    stations.splice(index, 1);

    saveData("volrotCustomStations", stations);

    displayAdminStations();

    updateStats();

    alert("Station deleted successfully!");

}


// 8. DISPLAY BOOKINGS

function displayAdminBookings() {

    const container = document.getElementById(
        "adminBookingList"
    );

    const bookings = getData("volrotBookings");

    if (bookings.length === 0) {

        container.innerHTML = `
            <p class="empty-message">
                No customer bookings available.
            </p>
        `;

        return;

    }


    container.innerHTML = bookings.map(
        booking => `

            <div class="admin-item">

                <div>

                    <h3>${escapeHTML(booking.station)}</h3>

                    <p>📍 ${escapeHTML(booking.city)}</p>

                    <p>📅 ${escapeHTML(booking.date)}</p>

                    <p>🕒 ${escapeHTML(booking.time)}</p>

                    <p>⚡ ${escapeHTML(booking.charger)}</p>

                    <span class="badge">
                        Demo Booking
                    </span>

                </div>

            </div>

        `
    ).join("");

}


// 9. DISPLAY CUSTOMER REVIEWS

function displayAdminReviews() {

    const container = document.getElementById(
        "adminReviewList"
    );

    const reviews = getData("volrotReviews");

    if (reviews.length === 0) {

        container.innerHTML = `
            <p class="empty-message">
                No customer reviews available.
            </p>
        `;

        return;

    }


    container.innerHTML = reviews.map(
        review => `

            <div class="review-admin">

                <h3>${escapeHTML(review.name)}</h3>

                <p>${"⭐".repeat(review.rating)}</p>

                <p>${escapeHTML(review.message)}</p>

                <small>${escapeHTML(review.date)}</small>

            </div>

        `
    ).join("");

}


// 10. SAFE HTML TEXT

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function(char) {

        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char];

    });

}


// 11. INITIALIZE ADMIN PANEL

function initializeAdmin() {

    updateStats();

    displayAdminStations();

    displayAdminBookings();

    displayAdminReviews();

}

initializeAdmin();
```
