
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

        // Convert comma-separated skills into arrays
        const teachSkills = currentUser.teachSkills
            .split(",")
            .map(skill => skill.trim())
            .filter(skill => skill !== "");

        const learnSkills = currentUser.learnSkills
            .split(",")
            .map(skill => skill.trim())
            .filter(skill => skill !== "");


        // Display skill counts
        document.getElementById("teachCount").textContent =
            teachSkills.length;

        document.getElementById("learnCount").textContent =
            learnSkills.length;


        // Display skill level
        document.getElementById("skillLevel").textContent =
            currentUser.skillLevel;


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

                // textContent prevents user input being treated as HTML
                skillTag.textContent = skill;

                container.appendChild(skillTag);

            });

        }

        displaySkills("teachSkillsList", teachSkills);

        displaySkills("learnSkillsList", learnSkills);

    }

}


// =====================================
// LOGOUT FUNCTIONALITY
// =====================================

const logoutBtn = document.getElementById("logoutBtn");

logoutBtn.addEventListener("click", function () {

    localStorage.removeItem("skillSwapLoggedInUser");

    window.location.href = "../Authentication/login.html";

});


// =====================================
// EXPLORE BUTTON
// =====================================

const exploreBtn = document.getElementById("exploreBtn");

exploreBtn.addEventListener("click", function () {

    alert("Explore Skills feature is coming next!");

});
