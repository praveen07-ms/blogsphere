
// ==========================================
// BLOGSPHERE - MAIN JAVASCRIPT
// ==========================================

const API_BASE = "";

// ==========================================
// COMMON FUNCTIONS
// ==========================================

function getToken() {
    return sessionStorage.getItem("access");
}

function authHeaders() {
    return {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${getToken()}`
    };
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function showMessage(elementId, message, success = false) {
    const element = document.getElementById(elementId);

    if (element) {
        element.textContent = message;
        element.className = success
            ? "mt-3 text-success"
            : "mt-3 text-danger";
    }
}

async function readResponse(response) {
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        const message = Object.values(data)
            .flat()
            .join(" ");

        throw new Error(message || "Something went wrong.");
    }

    return data;
}

// ==========================================
// HOMEPAGE - LOAD BLOG POSTS
// ==========================================

async function loadHomePosts() {
    const container = document.getElementById("blog-container");

    if (!container) return;

    try {
        const response = await fetch(`${API_BASE}/api/posts/`);
        const data = await readResponse(response);

        const posts = Array.isArray(data) ? data : data.results || [];

        if (!posts.length) {
            container.innerHTML = "<p>No blog posts available.</p>";
            return;
        }

        container.innerHTML = posts.map(post => `
            <div class="col-md-6 col-lg-4">
                <div class="card h-100 shadow-sm">

                    <div class="card-body">

                        <span class="badge bg-primary mb-3">
                            ${escapeHTML(post.category)}
                        </span>

                        <h5 class="card-title fw-bold">
                            ${escapeHTML(post.title)}
                        </h5>

                        <p class="text-muted">
                            By ${escapeHTML(post.author_name)}
                        </p>

                        <p class="card-text">
                            ${escapeHTML(
                                String(post.content || "").substring(0, 140)
                            )}...
                        </p>

                        <a
                            href="/blogs/${post.id}/"
                            class="btn btn-primary"
                        >
                            Read More
                        </a>

                    </div>
                </div>
            </div>
        `).join("");

    } catch (error) {
        container.textContent = "Unable to load blog posts.";
        console.error(error);
    }
}


// ==========================================
// USER REGISTRATION
// ==========================================

const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const userData = {
            username: document.getElementById("username").value.trim(),
            email: document.getElementById("email").value.trim(),
            password: document.getElementById("password").value
        };

        try {
            const response = await fetch(
                `${API_BASE}/api/accounts/register/`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(userData)
                }
            );

            await readResponse(response);

            showMessage(
                "registerMessage",
                "Registration successful! You can now log in.",
                true
            );

            registerForm.reset();

        } catch (error) {
            showMessage("registerMessage", error.message);
        }
    });
}


// ==========================================
// USER LOGIN
// ==========================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const credentials = {
            username: document.getElementById("loginUsername").value.trim(),
            password: document.getElementById("loginPassword").value
        };

        try {
            const response = await fetch(
                `${API_BASE}/api/accounts/login/`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(credentials)
                }
            );

            const data = await readResponse(response);

            sessionStorage.setItem("access", data.access);
            sessionStorage.setItem("refresh", data.refresh);
            sessionStorage.setItem("username", credentials.username);

            window.location.href = "/dashboard/";

        } catch (error) {
            showMessage("loginMessage", error.message);
        }
    });
}


// ==========================================
// DASHBOARD - CREATE BLOG POST
// ==========================================

const createPostForm = document.getElementById("createPostForm");

if (createPostForm) {
    createPostForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        if (!getToken()) {
            showMessage("createMessage", "Please log in first.");
            return;
        }

        const postData = {
            title: document.getElementById("postTitle").value.trim(),
            category: document.getElementById("postCategory").value.trim(),
            content: document.getElementById("postContent").value.trim(),
            is_published: true
        };

        try {
            const response = await fetch(`${API_BASE}/api/posts/`, {
                method: "POST",
                headers: authHeaders(),
                body: JSON.stringify(postData)
            });

            await readResponse(response);

            showMessage(
                "createMessage",
                "Blog published successfully!",
                true
            );

            createPostForm.reset();
            loadMyPosts();

        } catch (error) {
            showMessage("createMessage", error.message);
        }
    });
}


// ==========================================
// DASHBOARD - LOAD MY POSTS
// ==========================================

async function loadMyPosts() {
    const container = document.getElementById("my-posts-container");

    if (!container) return;

    if (!getToken()) {
        container.textContent = "Please log in to view your posts.";
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/api/my-posts/`, {
            headers: authHeaders()
        });

        const data = await readResponse(response);
        const posts = Array.isArray(data) ? data : data.results || [];

        if (!posts.length) {
            container.innerHTML = "<p>You have not published any posts yet.</p>";
            return;
        }

        container.innerHTML = posts.map(post => `
            <div class="col-md-6">
                <div class="card shadow-sm h-100">
                    <div class="card-body">

                        <span class="badge bg-primary mb-2">
                            ${escapeHTML(post.category)}
                        </span>

                        <h5 class="fw-bold">
                            ${escapeHTML(post.title)}
                        </h5>

                        <p>
                            ${escapeHTML(
                                String(post.content || "").substring(0, 120)
                            )}...
                        </p>

                        <a
                            href="/blogs/${post.id}/"
                            class="btn btn-sm btn-outline-primary"
                        >
                            View
                        </a>

                        <button
                            class="btn btn-sm btn-warning"
                            onclick="editPost(${post.id})"
                        >
                            Edit
                        </button>

                        <button
                            class="btn btn-sm btn-danger"
                            onclick="deletePost(${post.id})"
                        >
                            Delete
                        </button>

                    </div>
                </div>
            </div>
        `).join("");

    } catch (error) {
        container.textContent = error.message;
    }
}


// ==========================================
// EDIT BLOG POST
// ==========================================

async function editPost(postId) {
    const newTitle = prompt("Enter the new blog title:");

    if (newTitle === null) return;

    const newCategory = prompt("Enter the new category:");

    if (newCategory === null) return;

    const newContent = prompt("Enter the new blog content:");

    if (newContent === null) return;

    const postData = {
        title: newTitle.trim(),
        category: newCategory.trim(),
        content: newContent.trim()
    };

    if (!postData.title || !postData.category || !postData.content) {
        alert("All fields are required.");
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/api/posts/${postId}/`, {
            method: "PATCH",
            headers: authHeaders(),
            body: JSON.stringify(postData)
        });

        await readResponse(response);

        alert("Blog updated successfully!");
        loadMyPosts();

    } catch (error) {
        alert(error.message);
    }
}


// ==========================================
// DELETE BLOG POST
// ==========================================

async function deletePost(postId) {
    const confirmed = confirm(
        "Are you sure you want to delete this blog post?"
    );

    if (!confirmed) return;

    try {
        const response = await fetch(`${API_BASE}/api/posts/${postId}/`, {
            method: "DELETE",
            headers: authHeaders()
        });

        if (!response.ok) {
            await readResponse(response);
        }

        alert("Blog deleted successfully!");
        loadMyPosts();

    } catch (error) {
        alert(error.message);
    }
}


// ==========================================
// COMMENTS - LOAD COMMENTS
// ==========================================

async function loadComments() {
    const container = document.getElementById("comments-container");

    if (!container) return;

    const postId = container.dataset.postId;

    try {
        const response = await fetch(
            `${API_BASE}/api/comments/?post=${encodeURIComponent(postId)}`
        );

        const data = await readResponse(response);
        const comments = Array.isArray(data) ? data : data.results || [];

        const count = document.getElementById("comment-count");

        if (count) {
            count.textContent = comments.length;
        }

        if (!comments.length) {
            container.innerHTML = "<p>No comments yet. Be the first to comment!</p>";
            return;
        }

        container.innerHTML = comments.map(comment => `
            <div class="border-bottom py-3">

                <div class="d-flex justify-content-between">

                    <strong>
                        ${escapeHTML(comment.author_name)}
                    </strong>

                    <small class="text-muted">
                        ${escapeHTML(
                            new Date(comment.created_at).toLocaleDateString()
                        )}
                    </small>

                </div>

                <p class="mb-0 mt-2">
                    ${escapeHTML(comment.content)}
                </p>

            </div>
        `).join("");

    } catch (error) {
        container.textContent = "Unable to load comments.";
        console.error(error);
    }
}


// ==========================================
// COMMENTS - ADD COMMENT
// ==========================================

const commentForm = document.getElementById("commentForm");

if (commentForm) {
    commentForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        if (!getToken()) {
            showMessage(
                "commentMessage",
                "Please log in before posting a comment."
            );
            return;
        }

        const container = document.getElementById("comments-container");
        const postId = container.dataset.postId;

        const content = document
            .getElementById("commentContent")
            .value.trim();

        if (!content) {
            showMessage("commentMessage", "Please write a comment.");
            return;
        }

        try {
            const response = await fetch(`${API_BASE}/api/comments/`, {
                method: "POST",
                headers: authHeaders(),
                body: JSON.stringify({
                    post: Number(postId),
                    content: content
                })
            });

            await readResponse(response);

            showMessage(
                "commentMessage",
                "Comment posted successfully!",
                true
            );

            commentForm.reset();
            loadComments();

        } catch (error) {
            showMessage("commentMessage", error.message);
        }
    });
}


// ==========================================
// INITIALIZE APPLICATION
// ==========================================

document.addEventListener("DOMContentLoaded", function () {
    loadHomePosts();
    loadMyPosts();
    loadComments();
});
