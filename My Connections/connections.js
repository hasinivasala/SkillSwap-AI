
// Check logged-in user
const loggedInUser = JSON.parse(
    localStorage.getItem("skillSwapLoggedInUser")
);

if (!loggedInUser) {
    window.location.href = "../Authentication/login.html";
}

// Get registered users
const users = JSON.parse(
    localStorage.getItem("skillSwapUsers")
) || [];

const currentUser = users.find(
    user => String(user.id) === String(loggedInUser?.id)
);

if (!currentUser) {
    localStorage.removeItem("skillSwapLoggedInUser");
    window.location.href = "../Authentication/login.html";
}

// Get connection requests
function getConnections() {
    return JSON.parse(
        localStorage.getItem("skillSwapConnections")
    ) || [];
}

// Save connection requests
function saveConnections(connections) {
    localStorage.setItem(
        "skillSwapConnections",
        JSON.stringify(connections)
    );
}

// Display user details
document.getElementById("headerUserName").textContent =
    currentUser.fullName;

document.getElementById("userAvatar").textContent =
    currentUser.fullName.charAt(0).toUpperCase();

// Convert skills into an array
function getSkills(skills) {
    if (!skills) return [];

    return skills.split(",")
        .map(skill => skill.trim())
        .filter(skill => skill.length > 0);
}

// Prevent HTML injection
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Create skill tags
function createSkillTags(skills) {
    const skillList = getSkills(skills);

    if (skillList.length === 0) {
        return "<span class='skill-tag'>Not specified</span>";
    }

    return skillList.map(skill =>
        `<span class="skill-tag">${escapeHTML(skill)}</span>`
    ).join("");
}

// Create connection card
function createCard(name, teachSkills, learnSkills, status, actions = "") {
    return `
        <div class="connection-card">
            <div class="card-header">
                <div class="card-avatar">
                    ${escapeHTML(name.charAt(0).toUpperCase())}
                </div>
                <div>
                    <h3>${escapeHTML(name)}</h3>
                    <span class="status-badge ${status.toLowerCase()}">
                        ${escapeHTML(status)}
                    </span>
                </div>
            </div>

            <div class="card-skills">
                <p>Can Teach</p>
                <div class="skill-tags">
                    ${createSkillTags(teachSkills)}
                </div>
            </div>

            <div class="card-skills">
                <p>Wants to Learn</p>
                <div class="skill-tags">
                    ${createSkillTags(learnSkills)}
                </div>
            </div>

            ${actions}
        </div>
    `;
}

// Show empty messages
function showEmptyMessage(container, message) {
    container.innerHTML = `
        <div class="empty-state">
            <p>${escapeHTML(message)}</p>
        </div>
    `;
}

// Display all connection sections
function displayConnections() {
    const receivedContainer =
        document.getElementById("receivedRequests");

    const sentContainer =
        document.getElementById("sentRequests");

    const acceptedContainer =
        document.getElementById("acceptedConnections");

    const connections = getConnections();

    // Received pending requests
    const received = connections.filter(request =>
        String(request.toUserId) === String(currentUser.id) &&
        request.status === "pending"
    );

    // Sent requests
    const sent = connections.filter(request =>
        String(request.fromUserId) === String(currentUser.id)
    );

    // Accepted connections
    const accepted = connections.filter(request =>
        request.status === "accepted" &&
        (
            String(request.fromUserId) === String(currentUser.id) ||
            String(request.toUserId) === String(currentUser.id)
        )
    );

    // Display received requests
    if (received.length === 0) {
        showEmptyMessage(
            receivedContainer,
            "No new connection requests yet."
        );
    } else {
        receivedContainer.innerHTML = received.map(request => {
            const sender = users.find(
                user => String(user.id) === String(request.fromUserId)
            );

            if (!sender) return "";

            return createCard(
                sender.fullName,
                sender.teachSkills,
                sender.learnSkills,
                "Pending",
                `
                <div class="action-buttons">
                    <button class="accept-btn"
                        data-action="accept"
                        data-id="${escapeHTML(request.id)}">
                        Accept
                    </button>

                    <button class="reject-btn"
                        data-action="reject"
                        data-id="${escapeHTML(request.id)}">
                        Reject
                    </button>
                </div>
                `
            );
        }).join("");
    }

    // Display sent requests
    if (sent.length === 0) {
        showEmptyMessage(
            sentContainer,
            "You haven't sent any connection requests."
        );
    } else {
        sentContainer.innerHTML = sent.map(request => {
            const receiver = users.find(
                user => String(user.id) === String(request.toUserId)
            );

            if (!receiver) return "";

            return createCard(
                receiver.fullName,
                receiver.teachSkills,
                receiver.learnSkills,
                request.status
            );
        }).join("");
    }

    // Display accepted connections
    if (accepted.length === 0) {
        showEmptyMessage(
            acceptedContainer,
            "Your accepted connections will appear here."
        );
    } else {
        acceptedContainer.innerHTML = accepted.map(request => {
            const otherUserId =
                String(request.fromUserId) === String(currentUser.id)
                    ? request.toUserId
                    : request.fromUserId;

            const partner = users.find(
                user => String(user.id) === String(otherUserId)
            );

            if (!partner) return "";

            return createCard(
                partner.fullName,
                partner.teachSkills,
                partner.learnSkills,
                "Accepted",
                `
                <div class="action-buttons">
                    <button class="chat-btn"
                        data-action="chat"
                        data-user-id="${escapeHTML(partner.id)}">
                        Chat
                    </button>
                </div>
                `
            );
        }).join("");
    }
}

// Handle Accept, Reject and Chat buttons
document.addEventListener("click", function(event) {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const action = button.dataset.action;

    // Open selected partner's chat
    if (action === "chat") {
        const partnerId = button.dataset.userId;

        const acceptedConnection = getConnections().some(request => {
            const isAccepted = request.status === "accepted";

            const isThisPair =
                (
                    String(request.fromUserId) === String(currentUser.id) &&
                    String(request.toUserId) === String(partnerId)
                ) ||
                (
                    String(request.toUserId) === String(currentUser.id) &&
                    String(request.fromUserId) === String(partnerId)
                );

            return isAccepted && isThisPair;
        });

        if (!acceptedConnection) {
            alert("You can chat only with accepted connections.");
            return;
        }

        window.location.href =
            `../Chat/chat.html?userId=${encodeURIComponent(partnerId)}`;

        return;
    }

    // Accept or Reject
    const requestId = button.dataset.id;
    const connections = getConnections();

    const request = connections.find(item =>
        String(item.id) === String(requestId)
    );

    if (!request) return;

    // Only receiver can accept or reject
    if (String(request.toUserId) !== String(currentUser.id)) {
        return;
    }

    if (request.status !== "pending") return;

    if (action === "accept") {
        request.status = "accepted";
    } else if (action === "reject") {
        request.status = "rejected";
    }

    saveConnections(connections);
    displayConnections();
});

// Logout
document.getElementById("logoutBtn").addEventListener("click", function() {
    localStorage.removeItem("skillSwapLoggedInUser");
    window.location.href = "../Authentication/login.html";
});

// Load connections
displayConnections();
