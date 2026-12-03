
document.addEventListener("DOMContentLoaded", () => {
    const currentUser = JSON.parse(
        localStorage.getItem("skillSwapLoggedInUser")
    );

    const connectionsList = document.getElementById("connectionsList");
    const emptyChatState = document.getElementById("emptyChatState");
    const activeChat = document.getElementById("activeChat");
    const chatContactAvatar = document.getElementById("chatContactAvatar");
    const chatHeaderName = document.getElementById("chatHeaderName");
    const chatHeaderStatus = document.getElementById("chatHeaderStatus");
    const messagesContainer = document.getElementById("messagesContainer");
    const chatForm = document.getElementById("chatForm");
    const messageInput = document.getElementById("messageInput");

    if (!currentUser) {
        window.location.href = "../Authentication/login.html";
        return;
    }

    // Display logged-in user
    const userName = document.getElementById("headerUserName");
    const userAvatar = document.getElementById("userAvatar");

    if (userName) userName.textContent = currentUser.fullName;
    if (userAvatar) {
        userAvatar.textContent = currentUser.fullName.charAt(0).toUpperCase();
    }

    let selectedUser = null;

    function getUsers() {
        return JSON.parse(localStorage.getItem("skillSwapUsers")) || [];
    }

    function getConnections() {
        return JSON.parse(localStorage.getItem("skillSwapConnections")) || [];
    }

    function getMessages() {
        return JSON.parse(localStorage.getItem("skillSwapMessages")) || [];
    }

    function saveMessages(messages) {
        localStorage.setItem("skillSwapMessages", JSON.stringify(messages));
    }

    // Get accepted connections only
    function getAcceptedUsers() {
        const users = getUsers();
        const connections = getConnections();
        const acceptedUsers = [];

        connections.forEach(connection => {
            if (connection.status !== "accepted") return;

            let partnerId = null;

            if (String(connection.fromUserId) === String(currentUser.id)) {
                partnerId = connection.toUserId;
            } else if (String(connection.toUserId) === String(currentUser.id)) {
                partnerId = connection.fromUserId;
            }

            if (partnerId !== null && partnerId !== undefined) {
                const partner = users.find(
                    user => String(user.id) === String(partnerId)
                );

                if (
                    partner &&
                    !acceptedUsers.some(
                        user => String(user.id) === String(partner.id)
                    )
                ) {
                    acceptedUsers.push(partner);
                }
            }
        });

        return acceptedUsers;
    }

    // Create a unique conversation key
    function getConversationKey(user1, user2) {
        return [String(user1), String(user2)].sort().join("_");
    }

    // Display accepted connections
    function loadConversations() {
        const acceptedUsers = getAcceptedUsers();

        connectionsList.innerHTML = "";

        if (acceptedUsers.length === 0) {
            connectionsList.innerHTML = `
                <p class="empty-contacts">
                    No accepted connections yet.
                    Accept a connection request to start chatting.
                </p>
            `;
            return;
        }

        acceptedUsers.forEach(user => {
            const contact = document.createElement("button");
            contact.type = "button";
            contact.className = "contact-item";

            const avatar = document.createElement("span");
            avatar.className = "contact-avatar";
            avatar.textContent = user.fullName.charAt(0).toUpperCase();

            const details = document.createElement("span");
            details.className = "contact-details";

            const name = document.createElement("strong");
            name.textContent = user.fullName;

            const status = document.createElement("small");
            status.textContent = "Accepted connection";

            details.append(name, status);
            contact.append(avatar, details);

            contact.addEventListener("click", () => {
                openChat(user);
            });

            connectionsList.appendChild(contact);
        });
    }

    // Open selected conversation
    function openChat(user) {
        selectedUser = user;

        emptyChatState.hidden = true;
        activeChat.hidden = false;

        chatContactAvatar.textContent =
            user.fullName.charAt(0).toUpperCase();

        chatHeaderName.textContent = user.fullName;
        chatHeaderStatus.textContent = "Accepted connection";

        document.querySelectorAll(".contact-item").forEach(item => {
            item.classList.remove("active");
        });

        const contactButtons =
            connectionsList.querySelectorAll(".contact-item");

        contactButtons.forEach(button => {
            if (
                button.textContent.includes(user.fullName)
            ) {
                button.classList.add("active");
            }
        });

        loadMessages();

        if (messageInput) messageInput.focus();
    }

    // Load conversation messages
    function loadMessages() {
        if (!selectedUser) return;

        const messages = getMessages();

        const conversationKey = getConversationKey(
            currentUser.id,
            selectedUser.id
        );

        const conversationMessages = messages.filter(message => {
            return message.conversationKey === conversationKey;
        });

        messagesContainer.innerHTML = "";

        if (conversationMessages.length === 0) {
            messagesContainer.innerHTML = `
                <p class="no-messages">
                    No messages yet. Start your conversation!
                </p>
            `;
            return;
        }

        conversationMessages.forEach(message => {
            const messageElement = document.createElement("div");

            messageElement.className =
                String(message.fromUserId) === String(currentUser.id)
                    ? "message sent"
                    : "message received";

            const messageText = document.createElement("p");
            messageText.textContent = message.text;

            const messageTime = document.createElement("small");
            messageTime.textContent = new Date(
                message.createdAt
            ).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit"
            });

            messageElement.append(messageText, messageTime);
            messagesContainer.appendChild(messageElement);
        });

        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    // Send a message
    chatForm.addEventListener("submit", event => {
        event.preventDefault();

        if (!selectedUser) return;

        const text = messageInput.value.trim();

        if (!text) return;

        // Confirm the connection is still accepted
        const stillConnected = getConnections().some(connection => {
            const isAccepted = connection.status === "accepted";

            const isThisPair =
                (
                    String(connection.fromUserId) === String(currentUser.id) &&
                    String(connection.toUserId) === String(selectedUser.id)
                ) ||
                (
                    String(connection.toUserId) === String(currentUser.id) &&
                    String(connection.fromUserId) === String(selectedUser.id)
                );

            return isAccepted && isThisPair;
        });

        if (!stillConnected) {
            alert("You can only message accepted connections.");
            return;
        }

        const messages = getMessages();

        messages.push({
            id: Date.now(),
            conversationKey: getConversationKey(
                currentUser.id,
                selectedUser.id
            ),
            fromUserId: currentUser.id,
            toUserId: selectedUser.id,
            text: text,
            createdAt: new Date().toISOString()
        });

        saveMessages(messages);

        messageInput.value = "";
        loadMessages();
    });

    // Refresh conversations when LocalStorage changes
    window.addEventListener("storage", event => {
        if (
            event.key === "skillSwapConnections" ||
            event.key === "skillSwapMessages"
        ) {
            loadConversations();
            if (selectedUser) loadMessages();
        }
    });

    loadConversations();

    // Open a connection directly when a user ID is supplied in the URL
    const params = new URLSearchParams(window.location.search);
    const partnerId = params.get("userId") || params.get("partnerId");

    if (partnerId) {
        const partner = getAcceptedUsers().find(
            user => String(user.id) === String(partnerId)
        );

        if (partner) openChat(partner);
    }
});
