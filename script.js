```javascript
// ===================================
// VOLROT EV CHARGING WEBSITE
// ===================================

// 1. CHARGING STATION DATA

const stations = [
    {
        name: "Tata Power Charging Station",
        city: "Ahmedabad",
        area: "Ellisbridge",
        lat: 23.0225,
        lng: 72.5714,
        type: "DC",
        power: "60 kW"
    },
    {
        name: "EV Charging Station",
        city: "Ahmedabad",
        area: "Naroda",
        lat: 23.0700,
        lng: 72.6500,
        type: "AC",
        power: "22 kW"
    },
    {
        name: "ChargeZone Station",
        city: "Vadodara",
        area: "Akota",
        lat: 22.2940,
        lng: 73.1800,
        type: "DC",
        power: "60 kW"
    },
    {
        name: "EV Charging Station",
        city: "Vadodara",
        area: "Old Chhani Road",
        lat: 22.3400,
        lng: 73.1800,
        type: "AC",
        power: "22 kW"
    },
    {
        name: "EV Charging Station",
        city: "Surat",
        area: "Ring Road",
        lat: 21.1950,
        lng: 72.8300,
        type: "DC",
        power: "60 kW"
    },
    {
        name: "EV Charging Station",
        city: "Surat",
        area: "Dabholi",
        lat: 21.2300,
        lng: 72.8500,
        type: "AC",
        power: "22 kW"
    },
    {
        name: "EV Charging Station",
        city: "Rajkot",
        area: "Gondal Road",
        lat: 22.2800,
        lng: 70.8000,
        type: "DC",
        power: "60 kW"
    },
    {
        name: "EV Charging Station",
        city: "Rajkot",
        area: "150 Feet Ring Road",
        lat: 22.3000,
        lng: 70.7800,
        type: "AC",
        power: "22 kW"
    }
];


// 2. MAP INITIALIZATION

const map = L.map('map').setView(
    [23.0225, 72.5714], 11
);

L.tileLayer(
    'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    {
        attribution: '&copy; OpenStreetMap contributors'
    }
).addTo(map);


// 3. MAP MARKERS

let markers = [];

function showStations(city) {

    markers.forEach(marker => map.removeLayer(marker));

    markers = [];

    const filteredStations = stations.filter(
        station => station.city === city
    );

    filteredStations.forEach(station => {

        const marker = L.marker([
            station.lat,
            station.lng
        ]).addTo(map);

        marker.bindPopup(`
            <h3>${station.name}</h3>
            <p>${station.city}, ${station.area}</p>
            <p>Charger: ${station.type}</p>
            <p>Power: ${station.power}</p>
        `);

        markers.push(marker);

    });

    if (filteredStations.length > 0) {

        map.setView([
            filteredStations[0].lat,
            filteredStations[0].lng
        ], 12);

    }

    displayStations(city);

}


// 4. DISPLAY STATION CARDS

function displayStations(city) {

    const stationList = document.getElementById(
        "stationList"
    );

    const filteredStations = stations.filter(
        station => station.city === city
    );

    document.getElementById("stationCount").innerText =
        filteredStations.length;

    document.getElementById("selectedCity").innerText =
        "Charging stations in " + city;

    stationList.innerHTML = "";

    filteredStations.forEach((station, index) => {

        stationList.innerHTML += `

            <div class="station-card">

                <span class="badge">
                    ${station.type} Charging
                </span>

                <h3>${station.name}</h3>

                <p>📍 ${station.area}, ${station.city}</p>

                <p>⚡ Power: ${station.power}</p>

                <button onclick="openBooking(${stations.indexOf(station)})">
                    Book Now
                </button>

                <button
                    onclick="showDirections(${stations.indexOf(station)})"
                    style="margin-top:10px;background:#25372d;color:white">
                    Get Directions
                </button>

            </div>

        `;

    });

}


// 5. CITY SEARCH

document.getElementById("searchBtn").addEventListener(
    "click",
    function() {

        const city = document.getElementById(
            "citySelect"
        ).value;

        showStations(city);

    }
);


// 6. LIVE LOCATION

document.getElementById("locationBtn").addEventListener(
    "click",
    function() {

        if (!navigator.geolocation) {

            alert("Your browser does not support location.");

            return;

        }

        navigator.geolocation.getCurrentPosition(

            function(position) {

                const lat = position.coords.latitude;

                const lng = position.coords.longitude;

                map.setView([lat, lng], 15);

                L.marker([lat, lng])
                    .addTo(map)
                    .bindPopup("Your Current Location")
                    .openPopup();

            },

            function() {

                alert(
                    "Location permission denied. Please allow location access."
                );

            }

        );

    }
);


// 7. GOOGLE MAPS DIRECTIONS

function showDirections(index) {

    const station = stations[index];

    const url =
        `https://www.google.com/maps/dir/?api=1&destination=${station.lat},${station.lng}`;

    window.open(url, "_blank");

}


// 8. BOOKING SYSTEM

let selectedStation = null;

function openBooking(index) {

    selectedStation = stations[index];

    document.getElementById(
        "bookingStationName"
    ).innerText = selectedStation.name +
        " - " + selectedStation.area;

    const today = new Date();

    document.getElementById("bookingDate").min =
        today.toISOString().split("T")[0];

    document.getElementById("bookingModal").style.display =
        "flex";

}


document.getElementById("closeModal").addEventListener(
    "click",
    function() {

        document.getElementById(
            "bookingModal"
        ).style.display = "none";

    }
);


// CONFIRM BOOKING

document.getElementById("confirmBooking").addEventListener(
    "click",
    function() {

        if (!selectedStation) return;

        const date = document.getElementById(
            "bookingDate"
        ).value;

        const time = document.getElementById(
            "bookingTime"
        ).value;

        const charger = document.getElementById(
            "chargerType"
        ).value;

        if (!date || !time) {

            alert("Please select date and time.");

            return;

        }

        if (
            date < new Date().toISOString().split("T")[0]
        ) {

            alert("Please select a future date.");

            return;

        }

        const booking = {

            station: selectedStation.name,

            city: selectedStation.city,

            area: selectedStation.area,

            date: date,

            time: time,

            charger: charger

        };

        const bookings = JSON.parse(
            localStorage.getItem("volrotBookings") || "[]"
        );

        bookings.push(booking);

        localStorage.setItem(
            "volrotBookings",
            JSON.stringify(bookings)
        );

        alert("Booking saved successfully!");

        document.getElementById(
            "bookingModal"
        ).style.display = "none";

        showBookings();

    }

);


// 9. MY BOOKINGS

function showBookings() {

    const bookingList = document.getElementById(
        "bookingList"
    );

    const bookings = JSON.parse(
        localStorage.getItem("volrotBookings") || "[]"
    );

    if (bookings.length === 0) {

        bookingList.innerHTML = `
            <span>📅</span>
            <h3>No Bookings Yet</h3>
            <p>Your bookings will appear here.</p>
        `;

        return;

    }

    bookingList.innerHTML = bookings.map(
        (booking, index) => `

            <div class="station-card">

                <h3>${booking.station}</h3>

                <p>📍 ${booking.area}, ${booking.city}</p>

                <p>📅 ${booking.date}</p>

                <p>🕒 ${booking.time}</p>

                <p>⚡ ${booking.charger} Charging</p>

                <span class="badge">
                    Demo Booking
                </span>

                <button
                    onclick="cancelBooking(${index})"
                    style="margin-top:15px;background:#ff5757;color:white">
                    Cancel Booking
                </button>

            </div>

        `
    ).join("");

}


// CANCEL BOOKING

function cancelBooking(index) {

    if (!confirm("Cancel this booking?")) return;

    const bookings = JSON.parse(
        localStorage.getItem("volrotBookings") || "[]"
    );

    bookings.splice(index, 1);

    localStorage.setItem(
        "volrotBookings",
        JSON.stringify(bookings)
    );

    showBookings();

}


// 10. CUSTOMER REVIEWS

function showReviews() {

    const reviews = JSON.parse(
        localStorage.getItem("volrotReviews") || "[]"
    );

    const reviewList = document.getElementById(
        "reviewList"
    );

    reviewList.innerHTML = reviews.map(
        review => `

            <div class="review-card">

                <h3>${escapeHTML(review.name)}</h3>

                <div>${"⭐".repeat(review.rating)}</div>

                <p>${escapeHTML(review.message)}</p>

                <small>${review.date}</small>

            </div>

        `
    ).join("");

}


// SUBMIT REVIEW

document.getElementById("submitReview").addEventListener(
    "click",
    function() {

        const name = document.getElementById(
            "reviewName"
        ).value.trim();

        const rating = Number(
            document.getElementById("reviewRating").value
        );

        const message = document.getElementById(
            "reviewText"
        ).value.trim();

        if (!name || !message) {

            alert("Please enter your name and review.");

            return;

        }

        const reviews = JSON.parse(
            localStorage.getItem("volrotReviews") || "[]"
        );

        reviews.unshift({

            name: name,

            rating: rating,

            message: message,

            date: new Date().toLocaleDateString()

        });

        localStorage.setItem(
            "volrotReviews",
            JSON.stringify(reviews)
        );

        document.getElementById("reviewName").value = "";

        document.getElementById("reviewText").value = "";

        showReviews();

        alert("Thank you for your review!");

    }

);


// 11. SAFE REVIEW TEXT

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


// 12. INITIALIZE WEBSITE

showStations("Ahmedabad");

showBookings();

showReviews();
```
