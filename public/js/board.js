document.addEventListener('DOMContentLoaded', function() {
    const postForm = document.getElementById('postForm');
    const postsList = document.getElementById('postsList');
    
    // Load posts on page load
    loadPosts();
    
    // Handle form submission
    postForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const title = document.getElementById('title').value;
        const content = document.getElementById('content').value;
        const author = document.getElementById('author').value;
        
        if (!title || !content || !author) {
            alert('모든 필드를 입력해주세요.');
            return;
        }
        
        // Send post to server
        fetch('/api/posts', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ title, content, author })
        })
        .then(response => response.json())
        .then(data => {
            if (data.error) {
                alert(data.error);
            } else {
                alert(data.message);
                postForm.reset();
                loadPosts();
            }
        })
        .catch(error => {
            console.error('Error:', error);
            alert('게시글 등록 중 오류가 발생했습니다.');
        });
    });
    
    // Load posts from server
    function loadPosts() {
        fetch('/api/posts')
        .then(response => response.json())
        .then(posts => {
            displayPosts(posts);
        })
        .catch(error => {
            console.error('Error loading posts:', error);
            postsList.innerHTML = '<p>게시글을 불러오는 중 오류가 발생했습니다.</p>';
        });
    }
    
    // Display posts in the UI
    function displayPosts(posts) {
        if (posts.length === 0) {
            postsList.innerHTML = '<p>아직 게시글이 없습니다. 첫 번째 게시글을 작성해보세요!</p>';
            return;
        }
        
        postsList.innerHTML = posts.map(post => `
            <div class="post-item">
                <div class="post-header">
                    <h3 class="post-title">${escapeHtml(post.title)}</h3>
                    <div class="post-meta">
                        <span>작성자: ${escapeHtml(post.author)}</span>
                        <span>작성일: ${formatDate(post.created_at)}</span>
                    </div>
                </div>
                <div class="post-content">
                    ${escapeHtml(post.content).replace(/\n/g, '<br>')}
                </div>
            </div>
        `).join('');
    }
    
    // Escape HTML to prevent XSS
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    // Format date
    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleString('ko-KR', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
});