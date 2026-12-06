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
    isVisible: boolean;
    viewCount?: number;
    likesCount?: number;
    commentsCount?: number;
    isLikedByCurrentUser?: boolean;
    categories: Category[];
}