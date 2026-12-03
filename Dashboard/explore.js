
const usersList = document.getElementById("usersList");
const skillSearch = document.getElementById("skillSearch");

function getUsers() {
    return JSON.parse(localStorage.getItem("skillSwapUsers")) || [];
}

function getRequests() {
    return JSON.parse(localStorage.getItem("skillSwapRequests")) || [];
}

function displayUsers(users) {
    usersList.innerHTML = "";

    const loggedInUser = JSON.parse(
        localStorage.getItem("skillSwapLoggedInUser")
    );

    const otherUsers = users.filter(user =>
        loggedInUser && user.id !== loggedInUser.id
    );

    if (otherUsers.length === 0) {
        usersList.innerHTML = "<p>No other skill partners registered yet.</p>";
        return;
    }

    otherUsers.forEach(user => {
        const card = document.createElement("div");
        card.className = "skill-card";

        const requests = getRequests();
        const alreadySent = requests.some(request =>
            request.from === loggedInUser.id &&
            request.to === user.id
        );

        card.innerHTML = `
            <h3>${user.fullName}</h3>
            <p><strong>Can Teach:</strong> ${user.teachSkills}</p>
            <p><strong>Wants to Learn:</strong> ${user.learnSkills}</p>
            <p><strong>Level:</strong> ${user.skillLevel}</p>
            <button class="explore-btn" ${alreadySent ? "disabled" : ""}
                data-user-id="${user.id}">
                ${alreadySent ? "Request Sent" : "Connect"}
            </button>
        `;

        usersList.appendChild(card);
    });

    document.querySelectorAll("[data-user-id]").forEach(button => {
        button.addEventListener("click", function () {
            const targetId = Number(this.dataset.userId);
            const currentUser = JSON.parse(
                localStorage.getItem("skillSwapLoggedInUser")
            );

            const requests = getRequests();

            const exists = requests.some(request =>
                request.from === currentUser.id &&
                request.to === targetId
            );

            if (exists) return;

            requests.push({
                id: Date.now(),
                from: currentUser.id,
                to: targetId,
                status: "Pending"
            });

            localStorage.setItem(
                "skillSwapRequests",
                JSON.stringify(requests)
            );

            this.textContent = "Request Sent";
            this.disabled = true;

            alert("Connection request sent successfully!");
        });
    });
}

skillSearch.addEventListener("input", function () {
    const value = this.value.toLowerCase();

    const filteredUsers = getUsers().filter(user =>
        (user.teachSkills || "").toLowerCase().includes(value)
    );

    displayUsers(filteredUsers);
});

displayUsers(getUsers());
