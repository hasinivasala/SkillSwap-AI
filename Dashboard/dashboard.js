
// =====================================
// SKILLSWAP AI - DASHBOARD
// =====================================

// Get logged-in user details
const loggedInUser = JSON.parse(
    localStorage.getItem("skillSwapLoggedInUser")
);

// Check login status
if (!loggedInUser) {
    window.location.href = "../Authentication/login.html";
} else {

    // Get all registered users
    const users = JSON.parse(
        localStorage.getItem("skillSwapUsers")
    ) || [];

    // Find complete user profile
    const currentUser = users.find(
        user => user.id === loggedInUser.id
    );

    if (!currentUser) {
        localStorage.removeItem("skillSwapLoggedInUser");
        window.location.href = "../Authentication/login.html";
    } else {

        // =====================================
        // DISPLAY USER INFORMATION
        // =====================================

        document.getElementById("headerUserName").textContent =
            currentUser.fullName;

        document.getElementById("welcomeName").textContent =
            currentUser.fullName;

        document.getElementById("userAvatar").textContent =
            currentUser.fullName.charAt(0).toUpperCase();


        // =====================================
        // DISPLAY SKILL INFORMATION
        // =====================================

        const teachSkills = (currentUser.teachSkills || "")
            .split(",")
            .map(skill => skill.trim())
            .filter(skill => skill !== "");

        const learnSkills = (currentUser.learnSkills || "")
            .split(",")
            .map(skill => skill.trim())
            .filter(skill => skill !== "");

        document.getElementById("teachCount").textContent =
            teachSkills.length;

        document.getElementById("learnCount").textContent =
            learnSkills.length;

        document.getElementById("skillLevel").textContent =
            currentUser.skillLevel || "-";


        // =====================================
        // DISPLAY SKILL TAGS
        // =====================================

        function displaySkills(containerId, skills) {

            const container = document.getElementById(containerId);

            container.innerHTML = "";

            if (skills.length === 0) {
                container.textContent = "No skills added yet.";
                return;
            }

            skills.forEach(function (skill) {

                const skillTag = document.createElement("span");

                skillTag.className = "skill-tag";
                skillTag.textContent = skill;

                container.appendChild(skillTag);

            });
        }

        displaySkills("teachSkillsList", teachSkills);
        displaySkills("learnSkillsList", learnSkills);


        // =====================================
        // NOTIFICATION FUNCTIONALITY
        // =====================================

        const notificationBtn =
            document.getElementById("notificationBtn");

        const notificationCount =
            document.getElementById("notificationCount");

        const notificationPanel =
            document.getElementById("notificationPanel");

        const notificationList =
            document.getElementById("notificationList");

        const markAllReadBtn =
            document.getElementById("markAllReadBtn");


        // Get saved notifications
        function getNotifications() {
            return JSON.parse(
                localStorage.getItem("skillSwapNotifications")
            ) || [];
        }


        // Save notifications
        function saveNotifications(notifications) {
            localStorage.setItem(
                "skillSwapNotifications",
                JSON.stringify(notifications)
            );
        }


        // Add notification without duplicates
        function addNotification(eventKey, message, requestId) {

            const notifications = getNotifications();

            const alreadyExists = notifications.some(notification =>
                notification.eventKey === eventKey
            );

            if (alreadyExists) return;

            notifications.push({
                id: Date.now() + Math.random(),
                eventKey: eventKey,
                userId: currentUser.id,
                requestId: requestId,
                message: message,
                read: false,
                createdAt: new Date().toISOString()
            });

            saveNotifications(notifications);
        }


        // Check connection activity
        function syncNotifications() {

            const connections = JSON.parse(
                localStorage.getItem("skillSwapConnections")
            ) || [];

            connections.forEach(request => {

                // Received connection request
                if (
                    String(request.toUserId) === String(currentUser.id) &&
                    request.status === "pending"
                ) {
                    addNotification(
                        `received_${request.id}_${currentUser.id}`,
                        `${request.fromName} sent you a connection request.`,
                        request.id
                    );
                }

                // Accepted or rejected sent request
                if (
                    String(request.fromUserId) === String(currentUser.id) &&
                    (
                        request.status === "accepted" ||
                        request.status === "rejected"
                    )
                ) {

                    const message = request.status === "accepted"
                        ? `${request.toName} accepted your connection request.`
                        : `${request.toName} declined your connection request.`;

                    addNotification(
                        `${request.status}_${request.id}_${currentUser.id}`,
                        message,
                        request.id
                    );
                }

            });

            displayNotifications();
        }


        // Display notifications
        function displayNotifications() {

            const notifications = getNotifications()
                .filter(notification =>
                    String(notification.userId) === String(currentUser.id)
                )
                .sort((a, b) =>
                    new Date(b.createdAt) - new Date(a.createdAt)
                );

            const unreadCount = notifications.filter(
                notification => !notification.read
            ).length;

            notificationCount.textContent =
                unreadCount > 9 ? "9+" : unreadCount;

            notificationCount.style.display =
                unreadCount > 0 ? "flex" : "none";

            if (notifications.length === 0) {
                notificationList.innerHTML =
                    "<p class='no-notifications'>No notifications yet.</p>";
                return;
            }

            notificationList.innerHTML = notifications.map(notification => {

                const safeMessage = document.createElement("span");
                safeMessage.textContent = notification.message;

                return `
                    <button class="notification-item"
                        data-notification-id="${notification.id}"
                        style="${notification.read ? "opacity:0.65;" : ""}">

                        <span class="notification-dot"
                            style="${notification.read ? "visibility:hidden;" : ""}">
                        </span>

                        <span class="notification-message">
                            ${safeMessage.innerHTML}
                        </span>

                    </button>
                `;

            }).join("");
        }


        // Open and close notification panel
        notificationBtn.addEventListener("click", function(event) {

            event.stopPropagation();

            syncNotifications();

            notificationPanel.hidden = !notificationPanel.hidden;
        });


        // Mark all notifications as read
        markAllReadBtn.addEventListener("click", function() {

            const notifications = getNotifications();

            notifications.forEach(notification => {
                if (String(notification.userId) === String(currentUser.id)) {
                    notification.read = true;
                }
            });

            saveNotifications(notifications);
            displayNotifications();
        });


        // Click individual notification
        notificationList.addEventListener("click", function(event) {

            const item = event.target.closest(".notification-item");

            if (!item) return;

            const notifications = getNotifications();

            const selectedNotification = notifications.find(notification =>
                String(notification.id) === item.dataset.notificationId &&
                String(notification.userId) === String(currentUser.id)
            );

            if (selectedNotification) {
                selectedNotification.read = true;
                saveNotifications(notifications);
            }

            window.location.href = "../My Connections/connections.html";
        });


        // Close panel when clicking outside
        document.addEventListener("click", function(event) {

            if (
                !notificationPanel.contains(event.target) &&
                !notificationBtn.contains(event.target)
            ) {
                notificationPanel.hidden = true;
            }
        });


        // Detect changes from another browser tab
        window.addEventListener("storage", function(event) {

            if (
                event.key === "skillSwapConnections" ||
                event.key === "skillSwapNotifications"
            ) {
                syncNotifications();
            }
        });


        // Initial notification check
        syncNotifications();

    }
}


// =====================================
// LOGOUT FUNCTIONALITY
// =====================================

const logoutBtn = document.getElementById("logoutBtn");

logoutBtn.addEventListener("click", function() {

    localStorage.removeItem("skillSwapLoggedInUser");

    window.location.href = "../Authentication/login.html";

});


// =====================================
// EXPLORE BUTTON
// =====================================

const exploreBtn = document.getElementById("exploreBtn");

exploreBtn.addEventListener("click", function() {

    window.location.href = "../Explore Skills/explore.html";

});
