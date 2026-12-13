import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { BlogPostService } from '../services/blog-post.service';
import { BlogPost } from '../models/blog-post.model';

interface UserProfile {
  userId: string;
  firstName: string;
  lastName: string;
  avatar: string;
  bio: string;
  createdAt: string;
  publishedPostCount: number;
}

@Component({
  selector: 'app-author-profile',
  templateUrl: './author-profile.component.html',
  styleUrls: ['./author-profile.component.css']
})
export class AuthorProfileComponent implements OnInit, OnDestroy {
  profile: UserProfile | null = null;
  posts: BlogPost[] = [];
  isLoading = true;
  error = '';
  pageNumber = 1;
  pageSize = 6;
  totalCount = 0;
  authorId: string | null = null;

  private subscriptions = new Subscription();

  constructor(
    private route: ActivatedRoute,
    private blogPostService: BlogPostService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    const sub = this.route.paramMap.subscribe((params) => {
      this.authorId = params.get('id');
      if (this.authorId) {
        this.loadAuthorProfile();
        this.loadAuthorPosts();
      }
    });
    this.subscriptions.add(sub);
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  loadAuthorProfile(): void {
    if (!this.authorId) return;

    const sub = this.blogPostService.getAuthorProfile(this.authorId).subscribe({
      next: (profile: UserProfile) => {
        this.profile = profile;
      },
      error: (err) => {
        this.error = 'Failed to load author profile';
        this.toastr.error(this.error);
      }
    });

    this.subscriptions.add(sub);
  }

  loadAuthorPosts(): void {
    if (!this.authorId) return;

    const sub = this.blogPostService.getAuthorPosts(
      this.authorId,
      this.pageNumber,
      this.pageSize
    ).subscribe({
      next: (response: any) => {
        if (Array.isArray(response)) {
          this.posts = response;
          this.totalCount = response.length;
        } else {
          this.posts = response.data || [];
          this.totalCount = response.totalCount || 0;
        }
        this.isLoading = false;
      },
      error: (err) => {
        this.error = 'Failed to load author posts';
        this.toastr.error(this.error);
        this.isLoading = false;
      }
    });

    this.subscriptions.add(sub);
  }

  get hasMorePages(): boolean {
    return (this.pageNumber * this.pageSize) < this.totalCount;
  }

  get hasPreviousPage(): boolean {
    return this.pageNumber > 1;
  }

  previousPage(): void {
    if (this.hasPreviousPage) {
      this.pageNumber--;
      this.loadAuthorPosts();
    }
  }

  nextPage(): void {
    if (this.hasMorePages) {
      this.pageNumber++;
      this.loadAuthorPosts();
    }
  }
}
