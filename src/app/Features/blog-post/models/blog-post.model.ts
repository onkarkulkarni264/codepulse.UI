import { Category } from "../../Category/Models/category.model";

export interface BlogPost {
    id: string;
    title: string;
    shortDescription: string;
    content: string;
    featuredImageURL: string;
    urlHandle: string;
    publishedDate: Date;
    auther: string;
    authorId?: string;
    status?: number;
    rejectionReason?: string;
    updatedDate?: Date;
    isVisible: boolean;
    viewCount?: number;
    likesCount?: number;
    commentsCount?: number;
    isLikedByCurrentUser?: boolean;
    categories: Category[];
}

export interface PaginatedBlogPostResponse {
    data: BlogPost[];
    totalCount: number;
    pageNumber: number;
    pageSize: number;
}