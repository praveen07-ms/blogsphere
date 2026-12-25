from rest_framework import serializers
from .models import Post


class PostSerializer(serializers.ModelSerializer):

    author_name = serializers.ReadOnlyField(
        source="author.username"
    )

    class Meta:
        model = Post
        fields = [
            "id",
            "author",
            "author_name",
            "title",
            "slug",
            "content",
            "category",
            "featured_image",
            "is_published",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "author",
            "slug",
            "created_at",
            "updated_at",
        ]