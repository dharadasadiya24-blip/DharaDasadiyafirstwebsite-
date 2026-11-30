// ===============================
// GREENCHARGE ADMIN LOGIN
// ===============================

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "admin123";

const $ = (id) => document.getElementById(id);


// ===============================
// ADMIN LOGIN
// ===============================

document.getElementById("adminLogin")
.addEventListener("submit", function(event) {

    event.preventDefault();

    const username = $("adminUser").value.trim();
    const password = $("adminPass").value;

    if (
        username === ADMIN_USERNAME &&
        password === ADMIN_PASSWORD
    ) {

        sessionStorage.setItem(
            "greenchargeAdmin",
            "yes"
        );

        $("loginError").textContent = "";

        showDashboard();

    } else {

        $("loginError").textContent =
            "Incorrect username or password!";

    }

});


// ===============================
// LOCAL STORAGE DATA
// ===============================

function readData(key) {

    try {

        return JSON.parse(
            localStorage.getItem(key) || "[]"
        );

    } catch(error) {

        return [];

    }

}


// ===============================
// SAFE HTML
// ===============================

function safe(value) {

    return String(value ?? "").replace(
        /[&<>"']/g,
        function(char) {

            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            }[char];

        }
    );

}


// ===============================
// SHOW ADMIN DASHBOARD
// ===============================

function showDashboard() {

    if (
        sessionStorage.getItem("greenchargeAdmin") !== "yes"
    ) {

        return;

    }

    $("loginPanel").classList.add("hidden");

    $("dashboardPanel").classList.remove("hidden");

    renderAdminDashboard();

}


// ===============================
// ADMIN DASHBOARD DATA
// ===============================

function renderAdminDashboard() {

    const bookings =
        readData("greenchargeBookings");

    const reviews =
        readData("greenchargeReviews");


    // DASHBOARD COUNTS

    $("aBookings").textContent =
        bookings.length;

    $("aStations").textContent =
        stations.length;

    $("aReviews").textContent =
        reviews.length;


    // ===============================
    // BOOKING TABLE
    // ===============================

    const bookingRows =
        $("bookingRows");

    bookingRows.innerHTML = bookings
        .slice()
        .reverse()
        .map(booking => `

            <tr>

                <td>
                    ${safe(booking.name)}
                </td>

                <td>
                    ${safe(booking.station)}
                </td>

                <td>
                    ${safe(
                        new Date(booking.date).toLocaleString()
                    )}
                </td>

                <td>
                    ₹${Number(booking.amount) || 0}
                </td>

                <td>
                    ${safe(booking.status)}
                </td>

            </tr>

        `).join("");


    if (bookings.length === 0) {

        bookingRows.innerHTML = `
            <tr>
                <td colspan="5">
                    No bookings available.
                </td>
            </tr>
        `;

    }


    // ===============================
    // STATION LIST
    // ===============================

    $("adminStations").innerHTML = stations.map(station => `

        <div>

            <b>
                ${safe(station.name)}
            </b>

            ${safe(station.area)}

            <br>

            Power: ${safe(station.power)}

            <br>

            Ports: ${station.ports}

            <br>

            Price: ₹${station.price}/kWh

        </div>

    `).join("");


    // ===============================
    // CUSTOMER REVIEWS
    // ===============================

    const reviewRows =
        $("reviewRows");

    reviewRows.innerHTML = reviews.map(review => `

        <tr>

            <td>
                ${safe(review.name)}
            </td>

            <td>
                ${"★".repeat(Number(review.rating) || 0)}
            </td>

            <td>
                ${safe(review.text)}
            </td>

            <td>

                <button
                    class="btn delete-review"
                    data-id="${review.id}">

                    Delete

                </button>

            </td>

        </tr>

    `).join("");


    if (reviews.length === 0) {

        reviewRows.innerHTML = `
            <tr>
                <td colspan="4">
                    No reviews available.
                </td>
            </tr>
        `;

    }


    // ===============================
    // DELETE REVIEW
    // ===============================

    document.querySelectorAll(".delete-review")
    .forEach(button => {

        button.addEventListener("click", function() {

            const reviewId = this.dataset.id;

            const confirmDelete =
                confirm("Are you sure you want to delete this review?");

            if (!confirmDelete) return;

            const updatedReviews =
                readData("greenchargeReviews")
                .filter(review =>
                    String(review.id) !== reviewId
                );

            localStorage.setItem(
                "greenchargeReviews",
                JSON.stringify(updatedReviews)
            );

            renderAdminDashboard();

        });

    });

}


// ===============================
// ADMIN LOGOUT
// ===============================

$("logoutBtn").addEventListener("click", function() {

    sessionStorage.removeItem("greenchargeAdmin");

    $("dashboardPanel").classList.add("hidden");

    $("loginPanel").classList.remove("hidden");

    $("adminPass").value = "";

});


// ===============================
// CHECK ADMIN SESSION
// ===============================

showDashboard();
