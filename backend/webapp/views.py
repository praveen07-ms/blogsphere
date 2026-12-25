from django.shortcuts import render, get_object_or_404
from blogs.models import Post


def home(request):
    return render(request, 'home.html')


def register_page(request):
    return render(request, 'register.html')


def login_page(request):
    return render(request, 'login.html')


def dashboard_page(request):
    return render(request, 'dashboard.html')


def blog_detail(request, post_id):
    post = get_object_or_404(
        Post,
        id=post_id,
        is_published=True
    )

    comments = post.comments.select_related('author').all()

    return render(request, 'blog_detail.html', {
        'post': post,
        'comments': comments,
    })