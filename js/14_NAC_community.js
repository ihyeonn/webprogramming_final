const postFeed = document.getElementById("postFeed");
const hikingList = document.getElementById("hikingList");
const postForm = document.getElementById("postForm");
const applicationDrawer = document.getElementById("applicationDrawer");
const drawerOverlay = document.getElementById("drawerOverlay");

let posts = [];
let hikes = [];

let selectedCategory = "전체";
let visiblePostCount = 6;
let searchKeyword = "";
let createdHikes = JSON.parse(localStorage.getItem("nacCreatedHikes")) || [];
let hikingIndex = 0;

let savedPosts = JSON.parse(localStorage.getItem("nacPosts")) || [];
let likedPosts = JSON.parse(localStorage.getItem("nacLikes")) || [];
let bookmarkedPosts = JSON.parse(localStorage.getItem("nacBookmarks")) || [];
let applications = JSON.parse(localStorage.getItem("nacApplications")) || [];
let comments = JSON.parse(localStorage.getItem("nacComments")) || {};

likedPosts = likedPosts.map(String);
bookmarkedPosts = bookmarkedPosts.map(String);
applications = applications.map(String);

function escapeHTML(text) {
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// JSON 데이터 불러오는 거임
fetch("./json/14_NAC_community.json")
    .then(function(response) {
        if (!response.ok) {
            throw new Error("데이터를 불러오지 못했습니다.");
        }
        return response.json();
    })
    .then(function(data) {
        posts = data.posts.concat(savedPosts);
        hikes = createdHikes.concat(data.hikes);

        renderPosts();
        renderHikes();
        renderApplications();
        renderCreatedHikes();
    })
    .catch(function(error) {
        postFeed.innerHTML = "데이터를 불러오지 못했습니다. VS Code의 Live Server로 실행해 주세요.";
        hikingList.innerHTML = "산행 정보를 불러오지 못했습니다.";
    });


// 게시글 화면에 표시 잘 보이게!!
function renderPosts() {
    const keyword = searchKeyword;

    const filteredPosts = posts.filter(function(post) {
        const matchCategory = selectedCategory === "전체" || post.category === selectedCategory;

        const matchKeyword =
            post.title.toLowerCase().includes(keyword) ||
            post.content.toLowerCase().includes(keyword) ||
            post.author.toLowerCase().includes(keyword);

        return matchCategory && matchKeyword;
    });
    
    const isAllCategory = selectedCategory === "전체";
    
    const displayedPosts = isAllCategory
    ? filteredPosts.slice(0, visiblePostCount)
    : filteredPosts;
    
    if (filteredPosts.length === 0) {
        postFeed.innerHTML = '<div class="empty-message">게시글이 없습니다.</div>';
        document.getElementById("loadMoreBtn").style.display = "none";
        return;
    }

    let html = "";

    displayedPosts.forEach(function(post) {
        const id = String(post.id);
        const liked = likedPosts.includes(id);
        const bookmarked = bookmarkedPosts.includes(id);
        const image = "./images/" + (post.image || "14_mountain_5.jpg");
        const postComments = comments[id] || [];

        let commentHTML = "";

        postComments.forEach(function(comment) {
            commentHTML += `
                <div class="comment-item">
                    <strong>${escapeHTML(comment.author)}</strong>
                    <span>${escapeHTML(comment.content)}</span>
                    <small>${escapeHTML(comment.date)}</small>
                </div>
            `;
        });

        html += `
            <article class="post-card">

                <div class="post-image">
                    <img src="${escapeHTML(image)}"
                         alt="${escapeHTML(post.title)}"
                         onerror="this.style.display='none'">
                </div>

                <div class="post-card-content">

                    <div class="post-meta">
                        <span class="post-category">${escapeHTML(post.category)}</span>
                        <span class="post-date">${escapeHTML(post.date)}</span>
                    </div>

                    <h4 class="post-title">${escapeHTML(post.title)}</h4>

                    <div class="post-content">${escapeHTML(post.content)}</div>

                    <div class="post-author">BY ${escapeHTML(post.author)}</div>

                    <div class="post-actions">
                        <button type="button"
                            class="post-action like-btn ${liked ? "active" : ""}"
                            data-id="${escapeHTML(id)}">
                            ${liked ? "♥" : "♡"} 좋아요 ${Number(post.likes) + (liked ? 1 : 0)}
                        </button>

                        <button type="button"
                            class="post-action bookmark-btn ${bookmarked ? "active" : ""}"
                            data-id="${escapeHTML(id)}">
                            ${bookmarked ? "★ 저장됨" : "☆ 북마크"}
                        </button>
                    </div>

                    <div class="comment-section">

                        <p class="comment-heading">
                            댓글 ${postComments.length}
                        </p>

                        <div class="comment-list">
                            ${commentHTML || '<p class="no-comment">첫 댓글을 남겨보세요.</p>'}
                        </div>

                        <form class="comment-form" data-id="${escapeHTML(id)}">
                            <input type="text"
                                class="comment-input"
                                placeholder="댓글을 입력하세요."
                                required>
                            <button type="submit">등록</button>
                        </form>

                    </div>

                </div>
            </article>
        `;
    });

    postFeed.innerHTML = html;
    const loadMoreBtn = document.getElementById("loadMoreBtn");
    
    if (isAllCategory && filteredPosts.length > visiblePostCount) {
        loadMoreBtn.style.display = "block"
    } else {
        loadMoreBtn.style.display = "none";
    }
}

// 이벤트 슬라이드 되는 부분
const eventTrack = document.getElementById("eventTrack");
const eventSlides = document.querySelectorAll(".event-slide");

let currentEvent = 0;

// 배너 이동
function showEvent(index) {

    if (index >= eventSlides.length) {
        currentEvent = 0;
    } else if (index < 0) {
        currentEvent = eventSlides.length - 1;
    } else {
        currentEvent = index;
    }

    eventTrack.style.transform =
        "translateX(-" + currentEvent * 100 + "%)";
}

// 전 꺼
document.getElementById("eventPrev").addEventListener("click", function() {
    showEvent(currentEvent - 1);
});

// 다음 꺼
document.getElementById("eventNext").addEventListener("click", function() {
    showEvent(currentEvent + 1);
});

// 카테고리 선택하기
document.querySelectorAll(".category-btn").forEach(function(button) {
    button.addEventListener("click", function() {
        document.querySelectorAll(".category-btn").forEach(function(btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");
        selectedCategory = button.dataset.category;
        visiblePostCount = 6;

        renderPosts();
    });
});

// 게시글 검색하는 거
document.getElementById("searchInput").addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        event.preventDefault();

        searchKeyword = this.value.trim().toLowerCase();
        visiblePostCount = 6;

        renderPosts();
    }
});

// 더보기 버튼 누르는 거
document.getElementById("loadMoreBtn").addEventListener("click", function() {
    visiblePostCount += 6;
    renderPosts();
});


// 글쓰기 창 오픈
document.getElementById("writeBtn").addEventListener("click", function() {
    postForm.classList.toggle("hidden");
});


// 글쓰기 취소
document.getElementById("cancelWrite").addEventListener("click", function() {
    postForm.reset();
    postForm.classList.add("hidden");
});


// 게시글 등록하기
postForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const newPost = {
        id: "user-" + Date.now(),
        author: "눈송이",
        category: document.getElementById("postCategory").value,
        title: document.getElementById("postTitle").value,
        content: document.getElementById("postContent").value,
        date: new Date().toISOString().slice(0, 10),
        likes: 0
    };

    posts.unshift(newPost);
    savedPosts.unshift(newPost);

    localStorage.setItem("nacPosts", JSON.stringify(savedPosts));

    postForm.reset();
    postForm.classList.add("hidden");

    selectedCategory = "전체";

    document.querySelectorAll(".category-btn").forEach(function(btn) {
        btn.classList.toggle("active", btn.dataset.category === "전체");
    });

    document.getElementById("searchInput").value = "";
    searchKeyword = "";

    renderPosts();
});


// 좋아요와 북마크
postFeed.addEventListener("click", function(event) {
    const likeButton = event.target.closest(".like-btn");
    const bookmarkButton = event.target.closest(".bookmark-btn");

    if (likeButton) {
        const id = likeButton.dataset.id;

        if (likedPosts.includes(id)) {
            likedPosts = likedPosts.filter(function(item) {
                return item !== id;
            });
        } else {
            likedPosts.push(id);
        }

        localStorage.setItem("nacLikes", JSON.stringify(likedPosts));
        renderPosts();
    }

    if (bookmarkButton) {
        const id = bookmarkButton.dataset.id;

        if (bookmarkedPosts.includes(id)) {
            bookmarkedPosts = bookmarkedPosts.filter(function(item) {
                return item !== id;
            });
        } else {
            bookmarkedPosts.push(id);
        }

        localStorage.setItem("nacBookmarks", JSON.stringify(bookmarkedPosts));
        renderPosts();
    }
});

// 산행 모집 지난 거 내역
function isHikeClosed(hike) {
    const hikeDate = new Date(String(hike.date).substring(0, 10) + "T00:00:00");
    const today = new Date();

    today.setHours(0, 0, 0, 0);

    return hike.status === "마감" || hikeDate < today;
}

// 산행 모집 카드 표시
function renderHikes() {
    let html = "";

    hikes.forEach(function(hike) {
        const id = String(hike.id);
        const applied = applications.includes(id);

        const mine = createdHikes.some(function(item) {
            return String(item.id) === id;
        });

        const closed = isHikeClosed(hike);
        const currentPeople = Number(hike.people) + (applied ? 1 : 0);
        const full = !applied && currentPeople >= Number(hike.capacity);

        html += `
            <div class="hiking-card">

                <h4>${escapeHTML(hike.mountain)}</h4>

                <div class="hiking-info">
                    날짜 : ${escapeHTML(hike.date)}<br>
                    집결 장소 : ${escapeHTML(hike.meeting)}<br>
                    모집 인원 : ${currentPeople} / ${escapeHTML(hike.capacity)}명
                </div>

                <span class="hiking-level">${escapeHTML(hike.level)}</span>

                <p class="hiking-info">${escapeHTML(hike.description)}</p>

                <button type="button"
                    class="apply-btn ${applied ? "applied" : ""}"
                    data-id="${escapeHTML(id)}"
                    ${(mine || closed || full) ? "disabled" : ""}>

                    ${mine ? "내가 등록한 모집글" : (closed || full) ? "모집 마감" : applied ? "신청 취소" : "지기 신청하기"}

                </button>

            </div>
        `;
    });

    hikingList.innerHTML = html;

    updateHikingCarousel();
}


// 캐러셀 이동 위치 (위치 정도)
function updateHikingCarousel() {

    const card = hikingList.querySelector(".hiking-card");

    const prev = document.getElementById("hikingPrev");
    const next = document.getElementById("hikingNext");

    if (!card) {
        prev.style.visibility = "hidden";
        next.style.visibility = "hidden";
        return;
    }

    let visibleCount = 3;

    if (window.innerWidth <= 650) {
        visibleCount = 1;
    } else if (window.innerWidth <= 1000) {
        visibleCount = 2;
    }

    const maxIndex = Math.max(0, hikes.length - visibleCount);

    if (hikingIndex > maxIndex) {
        hikingIndex = maxIndex;
    }

    const gap = parseFloat(getComputedStyle(hikingList).gap) || 0;
    const move = (card.offsetWidth + gap) * hikingIndex;

    hikingList.style.transform = "translateX(-" + move + "px)";

    prev.disabled = hikingIndex === 0;
    next.disabled = hikingIndex >= maxIndex;

    prev.style.visibility = hikes.length > visibleCount ? "visible" : "hidden";
    next.style.visibility = hikes.length > visibleCount ? "visible" : "hidden";
}

// 지기 신청 및 취소
hikingList.addEventListener("click", function(event) {
    const button = event.target.closest(".apply-btn");

    if (!button) {
        return;
    }

    const id = button.dataset.id;

    const hike = hikes.find(function(item) {
        return String(item.id) === id;
    });

    if (!hike || isHikeClosed(hike)) {
        return;
    }

    if (applications.includes(id)) {
        applications = applications.filter(function(item) {
            return item !== id;
        });
    } else {
        if (Number(hike.people) >= Number(hike.capacity)) {
            return;
        }

        applications.push(id);
    }

    localStorage.setItem("nacApplications", JSON.stringify(applications));

    renderHikes();
    renderApplications();
});

// 내 신청 내역 표시
function renderApplications() {
    const applicationList = document.getElementById("applicationList");

    const myHikes = hikes.filter(function(hike) {
        return applications.includes(String(hike.id));
    });

    if (myHikes.length === 0) {
        applicationList.innerHTML =
            '<div class="empty-message">아직 신청한 산행이 없습니다.</div>';
        return;
    }

    let html = "";

    myHikes.forEach(function(hike) {
        html += `
            <div class="application-item">

                <h4>${escapeHTML(hike.mountain)} 산행</h4>

                <p>
                    날짜 : ${escapeHTML(hike.date)}<br>
                    장소 : ${escapeHTML(hike.meeting)}<br>
                    난이도 : ${escapeHTML(hike.level)}
                </p>

                <span class="application-status">✓ 신청 완료</span>

                <button type="button"
                    class="cancel-application"
                    data-id="${escapeHTML(hike.id)}">
                    신청 취소
                </button>

            </div>
        `;
    });

    applicationList.innerHTML = html;
}

// 내가 올린 모집글 표시
function renderCreatedHikes() {

    const createdHikeList = document.getElementById("createdHikeList");

    if (createdHikes.length === 0) {
        createdHikeList.innerHTML =
            '<div class="empty-message">아직 작성한 모집글이 없습니다.</div>';
        return;
    }

    let html = "";

    createdHikes.forEach(function(hike) {

        const closed = isHikeClosed(hike) || Number(hike.people) >= Number(hike.capacity);

        html += `
            <div class="my-created-item">

                <h4>${escapeHTML(hike.mountain)} 산행</h4>

                <p>
                    날짜 : ${escapeHTML(hike.date)}<br>
                    장소 : ${escapeHTML(hike.meeting)}<br>
                    난이도 : ${escapeHTML(hike.level)}<br>
                    모집 인원 : ${hike.people} / ${hike.capacity}명
                </p>

                <span>${closed ? "모집 마감" : "모집 중"}</span>

                <button type="button"
                    class="delete-my-hike"
                    data-id="${escapeHTML(hike.id)}">
                    모집글 삭제
                </button>

            </div>
        `;
    });

    createdHikeList.innerHTML = html;
}

// 신청 내역에서 취소
document.getElementById("applicationList").addEventListener("click", function(event) {
    const button = event.target.closest(".cancel-application");

    if (!button) {
        return;
    }

    const id = button.dataset.id;

    applications = applications.filter(function(item) {
        return item !== id;
    });

    localStorage.setItem("nacApplications", JSON.stringify(applications));

    renderHikes();
    renderApplications();
});


// 오른쪽 신청 내역 열기
function openDrawer() {
    applicationDrawer.classList.add("active");
    drawerOverlay.classList.add("active");
    applicationDrawer.setAttribute("aria-hidden", "false");
}

// 신청 내역 닫기
function closeDrawer() {
    applicationDrawer.classList.remove("active");
    drawerOverlay.classList.remove("active");
    applicationDrawer.setAttribute("aria-hidden", "true");
}

document.getElementById("myApplicationBtn").addEventListener("click", openDrawer);

document.getElementById("closeDrawer").addEventListener("click", closeDrawer);

drawerOverlay.addEventListener("click", closeDrawer);

// ESC 키로 닫기
document.addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
        closeDrawer();
    }
});
postFeed.addEventListener("submit", function(event) {
    const form = event.target.closest(".comment-form");

    if (!form) {
        return;
    }

    event.preventDefault();

    const id = form.dataset.id;
    const input = form.querySelector(".comment-input");
    const content = input.value.trim();

    if (content === "") {
        return;
    }

    if (!comments[id]) {
        comments[id] = [];
    }

    comments[id].push({
        author: "눈송이",
        content: content,
        date: new Date().toISOString().slice(0, 10)
    });

    localStorage.setItem("nacComments", JSON.stringify(comments));

    renderPosts();
});

// 산행 모집 글쓰기 열기
document.getElementById("hikeWriteBtn").addEventListener("click", function() {
    document.getElementById("hikePostForm").classList.toggle("hidden");
});


// 모집글 작성 취소
document.getElementById("cancelHikeWrite").addEventListener("click", function() {

    document.getElementById("hikePostForm").reset();

    document.getElementById("hikePostForm").classList.add("hidden");
});


// 모집글 등록
document.getElementById("hikePostForm").addEventListener("submit", function(event) {

    event.preventDefault();

    const newHike = {
        id: "my-hike-" + Date.now(),
        mountain: document.getElementById("hikeMountain").value.trim(),
        date: document.getElementById("hikeDate").value,
        meeting: document.getElementById("hikeMeeting").value.trim(),
        level: document.getElementById("hikeLevel").value,
        description: document.getElementById("hikeDescription").value.trim(),
        people: 0,
        capacity: Number(document.getElementById("hikeCapacity").value)
    };

    createdHikes.unshift(newHike);
    hikes.unshift(newHike);

    localStorage.setItem("nacCreatedHikes", JSON.stringify(createdHikes));

    hikingIndex = 0;

    renderHikes();
    renderCreatedHikes();

    document.getElementById("hikePostForm").reset();
    document.getElementById("hikePostForm").classList.add("hidden");

});
// 내가 올린 모집글 삭제
document.getElementById("createdHikeList").addEventListener("click", function(event) {

    const button = event.target.closest(".delete-my-hike");

    if (!button) {
        return;
    }

    const id = button.dataset.id;

    if (!confirm("이 모집글을 삭제할까요?")) {
        return;
    }

    createdHikes = createdHikes.filter(function(hike) {
        return String(hike.id) !== id;
    });

    hikes = hikes.filter(function(hike) {
        return String(hike.id) !== id;
    });

    applications = applications.filter(function(item) {
        return item !== id;
    });

    localStorage.setItem("nacCreatedHikes", JSON.stringify(createdHikes));
    localStorage.setItem("nacApplications", JSON.stringify(applications));

    renderHikes();
    renderCreatedHikes();
    renderApplications();

});

// 산행 모집 이전 카드
document.getElementById("hikingPrev").addEventListener("click", function() {

    if (hikingIndex > 0) {
        hikingIndex--;
        updateHikingCarousel();
    }

});


// 산행 모집 다음 카드
document.getElementById("hikingNext").addEventListener("click", function() {

    let visibleCount = 3;

    if (window.innerWidth <= 650) {
        visibleCount = 1;
    } else if (window.innerWidth <= 1000) {
        visibleCount = 2;
    }

    const maxIndex = Math.max(0, hikes.length - visibleCount);

    if (hikingIndex < maxIndex) {
        hikingIndex++;
        updateHikingCarousel();
    }

});


// 화면 크기가 바뀌면 카드 위치 다시 계산
window.addEventListener("resize", function() {
    updateHikingCarousel();
});