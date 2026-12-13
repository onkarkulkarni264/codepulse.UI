import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AddBlogPost } from '../models/add-blog-post.model';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { BlogPost, PaginatedBlogPostResponse } from '../models/blog-post.model';
import { UpdateBlogPost } from '../models/update-blog-post.model';
import { BlogComment, BlogPostStats, LikeResponse } from '../models/blog-engagement.model';

@Injectable({
  providedIn: 'root'
})
export class BlogPostService {
  private readonly baseUrl = environment.apibaseurl.replace(/\/+$/, '');

  constructor(private http: HttpClient) {}

  createBlogPost(data: AddBlogPost): Observable<BlogPost> {
    const payload = {
      Title: data.Title,
      ShortDescription: data.ShortDescription,
      Content: data.Content,
      FeaturedImageURL: data.FeaturedImageURL || '',
      URLHandle: data.URLHandle,
      IsVisible: data.IsVisible,
      CategoryIds: data.Categories ?? []
    };
    return this.http.post<BlogPost>(`${this.baseUrl}/api/blogposts?addAuth=true`, payload);
  }

  createReaderPost(data: {
    Title: string;
    ShortDescription: string;
    Content: string;
    FeaturedImageURL: string;
    URLHandle: string;
    CategoryIds: string[];
  }): Observable<BlogPost> {
    return this.http.post<BlogPost>(`${this.baseUrl}/api/blogposts?addAuth=true`, data);
  }

  updateReaderPost(id: string, data: {
    Title: string;
    ShortDescription: string;
    Content: string;
    FeaturedImageURL: string;
    URLHandle: string;
    CategoryIds: string[];
  }): Observable<BlogPost> {
    return this.http.put<BlogPost>(`${this.baseUrl}/api/blogposts/${id}?addAuth=true`, data);
  }

  getMyPosts(pageNumber: number = 1, pageSize: number = 10): Observable<PaginatedBlogPostResponse> {
    const params = new HttpParams()
      .set('pageNumber', pageNumber)
      .set('pageSize', pageSize);
    return this.http.get<PaginatedBlogPostResponse>(`${this.baseUrl}/api/blogposts/my-posts?addAuth=true`, { params });
  }

  getReviewQueue(pageNumber: number = 1, pageSize: number = 10): Observable<PaginatedBlogPostResponse> {
    const params = new HttpParams()
      .set('pageNumber', pageNumber)
      .set('pageSize', pageSize);
    return this.http.get<PaginatedBlogPostResponse>(`${this.baseUrl}/api/admin/review-queue?addAuth=true`, { params });
  }

  reviewPost(id: string, approved: boolean, rejectionReason: string = ''): Observable<{ message: string; post: BlogPost }> {
    return this.http.put<{ message: string; post: BlogPost }>(
      `${this.baseUrl}/api/admin/posts/${id}/review?addAuth=true`,
      { approved, rejectionReason }
    );
  }

  getAllBlogPosts(
    searchText?: string,
    sortBy?: string,
    sortDirection?: string,
    pageNumber?: number,
    pageSize?: number,
    category?: string,
    includeHidden: boolean = false
  ): Observable<BlogPost[]> {
    let httpParams = new HttpParams();
    if (searchText && searchText.trim() !== '') {
      httpParams = httpParams.set('SearchText', searchText.trim());
    }
    if (sortBy) {
      httpParams = httpParams.set('SortBy', sortBy);
    }
    if (sortDirection) {
      httpParams = httpParams.set('SortDirection', sortDirection);
    }
    if (pageNumber) {
      httpParams = httpParams.set('PageNumber', pageNumber);
    }
    if (pageSize) {
      httpParams = httpParams.set('PageSize', pageSize);
    }
    if (category && category.trim() !== '') {
      httpParams = httpParams.set('category', category.trim());
    }
    if (includeHidden) {
      httpParams = httpParams.set('includeHidden', 'true');
      httpParams = httpParams.set('addAuth', 'true');
    }
    return this.http.get<BlogPost[]>(`${this.baseUrl}/api/blogposts`, { params: httpParams });
  }

  getBlogPostCount(
    searchText?: string,
    category?: string,
    includeHidden: boolean = false
  ): Observable<number> {
    let httpParams = new HttpParams();
    if (searchText && searchText.trim() !== '') {
      httpParams = httpParams.set('SearchText', searchText.trim());
    }
    if (category && category.trim() !== '') {
      httpParams = httpParams.set('category', category.trim());
    }
    if (includeHidden) {
      httpParams = httpParams.set('includeHidden', 'true');
      httpParams = httpParams.set('addAuth', 'true');
    }
    return this.http.get<number>(`${this.baseUrl}/api/blogposts/count`, { params: httpParams });
  }

  getBlogPostStats(): Observable<BlogPostStats> {
    return this.http.get<BlogPostStats>(`${this.baseUrl}/api/blogposts/stats?addAuth=true`);
  }

  getAllBlogPostById(id: string): Observable<BlogPost> {
    return this.http.get<BlogPost>(`${this.baseUrl}/api/blogposts/${id}`);
  }

  updateBlogPostById(id: string, updatedBlogPost: UpdateBlogPost): Observable<BlogPost> {
    const payload = {
      Title: updatedBlogPost.Title,
      ShortDescription: updatedBlogPost.ShortDescription,
      Content: updatedBlogPost.Content,
      FeaturedImageURL: updatedBlogPost.FeaturedImageURL || '',
      URLHandle: updatedBlogPost.URLHandle,
      IsVisible: updatedBlogPost.IsVisible,
      CategoryIds: updatedBlogPost.Categories ?? []
    };
    return this.http.put<BlogPost>(`${this.baseUrl}/api/blogposts/${id}?addAuth=true`, payload);
  }

  deleteBlogPost(id: string): Observable<BlogPost[]> {
    return this.http.delete<BlogPost[]>(`${this.baseUrl}/api/blogposts/${id}?addAuth=true`);
  }

  getBlogPostByurlHandle(urlHandle: string): Observable<BlogPost> {
    return this.http.get<BlogPost>(`${this.baseUrl}/api/blogposts/${urlHandle}?addAuth=true`);
  }

  getRelatedPosts(urlHandle: string, count: number = 3): Observable<BlogPost[]> {
    return this.http.get<BlogPost[]>(`${this.baseUrl}/api/blogposts/${urlHandle}/related`, {
      params: new HttpParams().set('count', count)
    });
  }

  incrementViewCount(id: string): Observable<{ viewCount: number }> {
    return this.http.post<{ viewCount: number }>(`${this.baseUrl}/api/blogposts/${id}/view`, {});
  }

  toggleLike(id: string): Observable<LikeResponse> {
    return this.http.post<LikeResponse>(`${this.baseUrl}/api/blogposts/${id}/like?addAuth=true`, {});
  }

  getComments(blogPostId: string): Observable<BlogComment[]> {
    return this.http.get<BlogComment[]>(`${this.baseUrl}/api/blogposts/${blogPostId}/comments`);
  }

  addComment(blogPostId: string, description: string): Observable<BlogComment> {
    return this.http.post<BlogComment>(
      `${this.baseUrl}/api/blogposts/${blogPostId}/comments?addAuth=true`,
      { description }
    );
  }

  deleteComment(blogPostId: string, commentId: string): Observable<void> {
    return this.http.delete<void>(
      `${this.baseUrl}/api/blogposts/${blogPostId}/comments/${commentId}?addAuth=true`
    );
  }

  getAuthorProfile(userId: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/api/userprofiles/${userId}`);
  }

  getAuthorPosts(
    userId: string,
    pageNumber: number = 1,
    pageSize: number = 6
  ): Observable<any> {
    return this.http.get<any>(
      `${this.baseUrl}/api/userprofiles/${userId}/posts`,
      {
        params: new HttpParams()
          .set('pageNumber', pageNumber)
          .set('pageSize', pageSize)
      }
    );
  }
}
