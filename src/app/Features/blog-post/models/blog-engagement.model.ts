export interface BlogComment {
  id: string;
  blogPostId: string;
  userId: string;
  userEmail: string;
  description: string;
  dateAdded: string;
}

export interface LikeResponse {
  likesCount: number;
  isLiked: boolean;
}

export interface BlogPostStats {
  totalPosts: number;
  publishedPosts: number;
  draftPosts: number;
  totalViews: number;
  totalLikes: number;
  totalComments: number;
}
