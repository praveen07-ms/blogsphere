from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import PostViewSet, MyPostsView

router = DefaultRouter()
router.register('posts', PostViewSet, basename='post')

urlpatterns = [
    path('my-posts/', MyPostsView.as_view(), name='my-posts'),
    path('', include(router.urls)),
]