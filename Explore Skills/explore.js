
// =====================================
// SKILLSWAP AI - EXPLORE SKILLS
// =====================================

// Get logged-in user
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

    // Find current user's complete profile
    const currentUser = users.find(
        user => user.id === loggedInUser.id
    );

    if (!currentUser) {

        localStorage.removeItem("skillSwapLoggedInUser");
        window.location.href = "../Authentication/login.html";

    } else {

        // =====================================
        // DISPLAY CURRENT USER INFORMATION
        // =====================================

        document.getElementById("headerUserName").textContent =
            currentUser.fullName;

        document.getElementById("userAvatar").textContent =
            currentUser.fullName.charAt(0).toUpperCase();


        // =====================================
        // CONVERT SKILLS INTO ARRAYS
        // =====================================

        function convertSkills(skills) {
            return (skills || "")
                .split(",")
                .map(skill => skill.trim())
                .filter(skill => skill !== "");
        }

        function normalizeSkill(skill) {
            return skill.trim().toLowerCase();
        }

        const myTeachSkills = convertSkills(currentUser.teachSkills);
        const myLearnSkills = convertSkills(currentUser.learnSkills);


        // =====================================
        // GET OTHER MEMBERS
        // =====================================

        const otherMembers = users.filter(
            user => user.id !== currentUser.id
        );


        // =====================================
        // CALCULATE COMPATIBILITY SCORE
        // =====================================

        function calculateMatch(member) {

            const memberTeachSkills = convertSkills(member.teachSkills);
            const memberLearnSkills = convertSkills(member.learnSkills);

            const myLearningMatches = myLearnSkills.filter(skill =>
                memberTeachSkills.some(
                    taughtSkill =>
                        normalizeSkill(taughtSkill) === normalizeSkill(skill)
                )
            );

            const memberLearningMatches = memberLearnSkills.filter(skill =>
                myTeachSkills.some(
                    taughtSkill =>
                        normalizeSkill(taughtSkill) === normalizeSkill(skill)
                )
            );

            const firstScore = myLearnSkills.length > 0
                ? myLearningMatches.length / myLearnSkills.length
                : 0;

            const secondScore = memberLearnSkills.length > 0
                ? memberLearningMatches.length / memberLearnSkills.length
                : 0;

            const score = Math.round(
                ((firstScore + secondScore) / 2) * 100
            );

            return score;
        }


        // =====================================
        // CONNECTION REQUESTS
        // =====================================

        function getConnectionRequests() {
            return JSON.parse(
                localStorage.getItem("skillSwapConnections")
            ) || [];
        }

        function sendConnectionRequest(member) {

            const requests = getConnectionRequests();

            const alreadySent = requests.some(request =>
                request.fromUserId === currentUser.id &&
                request.toUserId === member.id
            );

            if (alreadySent) {
                alert("You have already sent a request to this member.");
                return;
            }

            const newRequest = {
                id: Date.now(),
                fromUserId: currentUser.id,
                toUserId: member.id,
                fromName: currentUser.fullName,
                toName: member.fullName,
                status: "pending",
                createdAt: new Date().toISOString()
            };

            requests.push(newRequest);

            localStorage.setItem(
                "skillSwapConnections",
                JSON.stringify(requests)
            );

            alert("Connection request sent to " + member.fullName + "!");
            displayMembers();
        }


        // =====================================
        // DISPLAY MEMBER CARDS
        // =====================================

        const membersContainer = document.getElementById("membersContainer");

        function displayMembers() {

            membersContainer.innerHTML = "";

            const searchText = document.getElementById("skillSearch")
                .value.trim().toLowerCase();

            const filterValue = document.getElementById("skillFilter").value;

            const filteredMembers = otherMembers.filter(member => {

                const teachSkills = convertSkills(member.teachSkills);
                const learnSkills = convertSkills(member.learnSkills);

                const searchableText = [
                    member.fullName,
                    ...teachSkills,
                    ...learnSkills
                ].join(" ").toLowerCase();

                const matchesSearch = searchableText.includes(searchText);

                let matchesFilter = true;

                if (filterValue === "teach") {
                    matchesFilter = teachSkills.length > 0;
                } else if (filterValue === "learn") {
                    matchesFilter = learnSkills.length > 0;
                }

                return matchesSearch && matchesFilter;
            });

            if (filteredMembers.length === 0) {

                const noMembers = document.createElement("p");
                noMembers.className = "no-members";
                noMembers.textContent =
                    "No members found. Try searching for another skill.";

                membersContainer.appendChild(noMembers);
                return;
            }

            // Sort members by compatibility score
            filteredMembers.sort(
                (a, b) => calculateMatch(b) - calculateMatch(a)
            );

            filteredMembers.forEach(member => {

                const teachSkills = convertSkills(member.teachSkills);
                const learnSkills = convertSkills(member.learnSkills);
                const matchScore = calculateMatch(member);

                const card = document.createElement("div");
                card.className = "member-card";

                // Member name
                const name = document.createElement("h3");
                name.textContent = member.fullName;
                card.appendChild(name);

                // Skill level
                const level = document.createElement("p");
                level.className = "member-detail";
                level.textContent =
                    "Skill Level: " + (member.skillLevel || "Not specified");
                card.appendChild(level);

                // Skills they teach
                const teachHeading = document.createElement("p");
                teachHeading.className = "member-detail";
                teachHeading.textContent = "Skills They Can Teach";
                card.appendChild(teachHeading);

                const teachContainer = document.createElement("div");
                teachContainer.className = "member-skills";

                if (teachSkills.length === 0) {
                    teachContainer.textContent = "Not specified";
                } else {
                    teachSkills.forEach(skill => {
                        const tag = document.createElement("span");
                        tag.className = "skill-tag";
                        tag.textContent = skill;
                        teachContainer.appendChild(tag);
                    });
                }

                card.appendChild(teachContainer);

                // Skills they want to learn
                const learnHeading = document.createElement("p");
                learnHeading.className = "member-detail";
                learnHeading.textContent = "Skills They Want to Learn";
                card.appendChild(learnHeading);

                const learnContainer = document.createElement("div");
                learnContainer.className = "member-skills";

                if (learnSkills.length === 0) {
                    learnContainer.textContent = "Not specified";
                } else {
                    learnSkills.forEach(skill => {
                        const tag = document.createElement("span");
                        tag.className = "skill-tag";
                        tag.textContent = skill;
                        learnContainer.appendChild(tag);
                    });
                }

                card.appendChild(learnContainer);

                // Compatibility score
                const score = document.createElement("p");
                score.className = "match-score";
                score.textContent =
                    "Skill Exchange Compatibility: " + matchScore + "%";
                card.appendChild(score);

                // Connection button
                const connectButton = document.createElement("button");
                connectButton.className = "connect-btn";

                const requests = getConnectionRequests();

                const alreadySent = requests.some(request =>
                    request.fromUserId === currentUser.id &&
                    request.toUserId === member.id
                );

                connectButton.textContent = alreadySent
                    ? "Request Sent"
                    : "Connect";

                connectButton.disabled = alreadySent;

                if (alreadySent) {
                    connectButton.style.opacity = "0.6";
                    connectButton.style.cursor = "not-allowed";
                }

                connectButton.addEventListener("click", function () {
                    sendConnectionRequest(member);
                });

                card.appendChild(connectButton);

                membersContainer.appendChild(card);

            });

        }


        // =====================================
        // SEARCH AND FILTER EVENTS
        // =====================================

        document.getElementById("skillSearch")
            .addEventListener("input", displayMembers);

        document.getElementById("skillFilter")
            .addEventListener("change", displayMembers);


        // Display members when page loads
        displayMembers();

    }

}


// =====================================
// LOGOUT FUNCTIONALITY
// =====================================

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {

    logoutBtn.addEventListener("click", function () {

        localStorage.removeItem("skillSwapLoggedInUser");

        window.location.href = "../Authentication/login.html";

    });

}
