document.addEventListener("DOMContentLoaded", () => {
    // Runs the JavaScript after the HTML has loaded, so the elements can be found.
    setupDropdownLinks(); // opens matching dropdowns when a card link is clicked
    setupChatNotice(); // controls the AI chat warning message
    setupCalculatorNotice(); // controls the calculator warning message
    setupChat(); // starts the chatbot prototype if the chat page is open
    setupCalculator(); // starts the stress calculator if the calculator page is open
    setupContactNotice(); // controls the contact page note
    setupContactForm(); // controls the contact form prototype
    setupLoginNotice(); // controls the login page note
    setupLoginForm(); // controls the login form prototype
});

// Opens an about-page dropdown when a card links to it.
function setupDropdownLinks() {
    document.querySelectorAll('a[href^="#"]').forEach((link) => { // finds links that point to an ID on the same page
        link.addEventListener("click", () => { // runs when the user clicks one of those links
            const id = link.getAttribute("href").slice(1); // removes the # so only the ID name is left
            const target = document.getElementById(id); // finds the matching element on the page
            if (target && target.tagName.toLowerCase() === "details") target.open = true; // opens the dropdown if it exists
        });
    });
}

// Lets users close the small AI chat warning message.
function setupChatNotice() {
    hideWhenClicked("[data-chat-disclaimer]", "[data-dismiss-chat-disclaimer]");
}

// Lets users close the stress calculator warning message.
function setupCalculatorNotice() {
    hideWhenClicked("[data-calculator-disclaimer]", "[data-dismiss-calculator-disclaimer]");
}

// Reusable function for closing prototype notice boxes.
function hideWhenClicked(boxSelector, buttonSelector) {
    const box = document.querySelector(boxSelector); // finds the notice box using its data attribute
    const button = document.querySelector(buttonSelector); // finds the OK button for that notice
    if (box && button) button.addEventListener("click", () => box.hidden = true); // hides the box when OK is clicked
}

function setupChat() {
    // This code controls the simple chatbot prototype.
    const form = document.querySelector("[data-chat-form]"); // finds the chat form
    const input = document.querySelector("[data-chat-input]"); // finds the message input box
    const thread = document.querySelector("[data-chat-thread]"); // finds the area where messages appear
    if (!form || !input || !thread) return; // stops the function on pages that do not have the chat

    const replies = [ // stores simple keyword replies for the prototype chatbot
        { words: ["exam", "deadline", "stress", "overwhelmed"], text: "Try one slow breathing exercise first, then choose one small task to start." },
        { words: ["sleep", "tired", "awake"], text: "Sleep affects stress a lot. Try reducing screen time and writing tomorrow's top three tasks before bed." },
        { words: ["anxious", "panic", "anxiety"], text: "Try grounding yourself: name five things you can see, four you can touch, and three you can hear." }
    ];

    // Quick reply buttons put a ready-made message into the input box.
    document.querySelectorAll("[data-quick-reply]").forEach((button) => {
        button.addEventListener("click", () => { // runs when a quick reply button is clicked
            input.value = button.getAttribute("data-quick-reply") || ""; // copies the button message into the input
            form.requestSubmit(); // submits the form so the normal chat code can run
        });
    });

    form.addEventListener("submit", (event) => { // runs when the user sends a chat message
        event.preventDefault(); // stops the page from refreshing
        const message = input.value.trim(); // removes extra spaces from the typed message
        if (!message) return; // ignores empty messages

        addMessage(thread, message, "user"); // adds the user's message to the chat
        input.value = ""; // clears the input box after sending

        const lower = message.toLowerCase(); // makes matching easier because capital letters will not matter
        const match = replies.find((reply) => reply.words.some((word) => lower.includes(word))); // checks if the message contains a known keyword
        const answer = match ? match.text : "Thank you for sharing. Take a slow breath and choose one supportive action for today."; // uses a default answer if no keyword matches
        addMessage(thread, answer, "assistant"); // adds the chatbot reply to the chat
    });
}

// Adds a new message bubble to the chat area.
function addMessage(thread, text, role) {
    const message = document.createElement("div"); // creates the outer message container
    message.className = `chat-message ${role}`; // adds user or assistant styling

    const avatar = document.createElement("img"); // creates the avatar image
    avatar.className = "chat-avatar"; // adds the avatar CSS class
    avatar.src = role === "assistant" ? "../Logos_images/Logo/Cards/Chatbot.png" : "../Logos_images/Logo/Cards/User.png"; // chooses the correct avatar
    avatar.alt = role === "assistant" ? "Assistant avatar" : "User avatar"; // gives the image useful alt text

    const bubble = document.createElement("div"); // creates the message bubble
    bubble.className = "bubble"; // adds the bubble styling
    bubble.textContent = text; // uses textContent so typed text is treated safely as text

    message.append(avatar, bubble); // puts the avatar and bubble inside the message
    thread.appendChild(message); // adds the message to the chat thread
    thread.scrollTop = thread.scrollHeight; // moves the chat to the newest message
}

function setupCalculator() {
    // This calculator gives a simple stress estimate for the prototype.
    const form = document.querySelector("[data-calculator-form]"); // finds the calculator form
    if (!form) return; // stops this code on pages without the calculator

    const sleepInput = document.querySelector("[data-sleep]"); // finds the sleep range slider
    const sleepValue = document.querySelector("[data-sleep-value]"); // finds the text showing the sleep value

    if (sleepInput && sleepValue) {
        sleepValue.textContent = `${sleepInput.value} hours`; // shows the starting slider value
        sleepInput.addEventListener("input", () => sleepValue.textContent = `${sleepInput.value} hours`); // updates the text when the slider moves
    }

    form.addEventListener("submit", (event) => { // runs when the user calculates their stress level
        event.preventDefault(); // stops the form from refreshing the page
        const data = new FormData(form); // collects all calculator answers
        const overwhelmed = Number(data.get("overwhelmed") || 0); // gets the overwhelmed answer as a number
        const sleep = Number(data.get("sleep") || 6); // gets the sleep amount from the slider
        const workload = Number(data.get("workload") || 2); // gets the workload answer as a number
        const score = Math.min(100, Math.round((overwhelmed * 20) + (workload * 16) + (Math.max(0, 8 - sleep) * 8))); // creates a score but caps it at 100

        let level = "Low"; // default result if the score is low
        let problem = "Your answers suggest your current pressure is manageable, but stress can still build slowly."; // default explanation
        let solution = "Keep using small routines, take breaks, and check in with yourself regularly."; // default advice

        if (score >= 70) { // high score result
            level = "High";
            problem = "Your answers suggest high stress, which may affect sleep, focus, and motivation.";
            solution = "Speak to someone you trust, contact university support if needed, and take recovery breaks.";
        } else if (score >= 42) { // medium score result
            level = "Moderate";
            problem = "Your answers suggest noticeable pressure, which can affect mood, sleep, and concentration.";
            solution = "Try short breaks, a steady sleep routine, breathing exercises, and ask for help early.";
        }

        updateText("[data-stress-level]", level); // changes the stress level heading
        updateText("[data-stress-advice]", solution); // changes the short advice text
        updateText("[data-stress-problem]", problem); // changes the summary paragraph
        updateText("[data-stress-solution]", solution); // changes the support suggestion

        const bar = document.querySelector("[data-stress-bar]"); // finds the coloured stress meter bar
        if (bar) bar.style.width = `${score}%`; // changes the bar width to match the score
    });
}

// Updates text only if the element exists on the current page.
function updateText(selector, text) {
    const element = document.querySelector(selector); // finds the element that needs new text
    if (element) element.textContent = text; // updates the text only if the element exists
}

// Opens and closes the small contact form prototype notice.
function setupContactNotice() {
    hideWhenClicked("[data-contact-note]", "[data-contact-note-close]");
}

function setupContactForm() {
    // Contact form does not send data; it shows a prototype message.
    const form = document.querySelector("[data-contact-form]"); // finds the contact form
    const message = document.querySelector("[data-contact-message]"); // finds the confirmation message area
    if (!form || !message) return; // stops this code on pages without the contact form

    form.addEventListener("submit", (event) => { // runs when the contact form is submitted
        event.preventDefault(); // stops the browser from sending the form away
        message.textContent = "Thank you. Your message has been recorded in this prototype."; // shows a prototype confirmation
        form.reset(); // clears the form fields after submission
    });
}

// Opens and closes the small login form prototype notice.
function setupLoginNotice() {
    hideWhenClicked("[data-login-note]", "[data-login-note-close]");
}

function setupLoginForm() {
    // Login form is only a front-end demonstration.
    const form = document.querySelector("[data-login-form]"); // finds the login form
    const message = document.querySelector("[data-login-message]"); // finds the login message area
    if (!form || !message) return; // stops this code on pages without the login form

    form.addEventListener("submit", (event) => { // runs when the login form is submitted
        event.preventDefault(); // stops the page from refreshing
        message.textContent = "Prototype login successful. A real website would check this securely on a server."; // shows a demo login message
        form.reset(); // clears the login form
    });
}
