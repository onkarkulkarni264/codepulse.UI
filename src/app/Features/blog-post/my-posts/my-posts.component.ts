import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { BlogPostService } from '../services/blog-post.service';
import { BlogPost } from '../models/blog-post.model';

interface PostWithStatus extends BlogPost {
  statusLabel: string;
  statusClass: string;
  canDelete: boolean;
  canEdit: boolean;
}

@Component({
  selector: 'app-my-posts',
  templateUrl: './my-posts.component.html',
  styleUrls: ['./my-posts.component.css']
})
export class MyPostsComponent implements OnInit, OnDestroy {
  readonly Math = Math;
  posts: PostWithStatus[] = [];
  isLoading = true;
  error = '';
  pageNumber = 1;
  pageSize = 10;
  totalCount = 0;

  private subscriptions = new Subscription();

  constructor(
    private blogPostService: BlogPostService,
    private router: Router,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.loadMyPosts();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  loadMyPosts(): void {
    this.isLoading = true;
    this.error = '';

    const sub = this.blogPostService.getMyPosts(this.pageNumber, this.pageSize).subscribe({
      next: (response) => {
        this.posts = (response.data || []).map(post => this.enrichPost(post));
        this.totalCount = response.totalCount || 0;
        this.isLoading = false;
      },
      error: (err) => {
        this.error = 'Failed to load your posts. Please try again.';
        this.toastr.error(this.error);
        this.isLoading = false;
      }
    });

    this.subscriptions.add(sub);
  }

  private enrichPost(post: BlogPost): PostWithStatus {
    const status = post.status || 0;
    const statusLabels: { [key: number]: string } = {
      0: 'Draft',
      1: 'Pending Review',
      2: 'Published',
      3: 'Rejected'
    };

    const statusClasses: { [key: number]: string } = {
      0: 'badge-secondary',
      1: 'badge-warning',
      2: 'badge-success',
      3: 'badge-danger'
    };

    return {
      ...post,
      statusLabel: statusLabels[status] || 'Unknown',
      statusClass: statusClasses[status] || 'badge-secondary',
      canDelete: status === 0 || status === 3, // Draft or Rejected
      canEdit: true
    };
  }

  editPost(postId: string): void {
    this.router.navigate(['/write', postId]);
  }

  deletePost(post: PostWithStatus): void {
    if (!confirm(`Are you sure you want to delete "${post.title}"?`)) {
      return;
    }

    const sub = this.blogPostService.deleteBlogPost(post.id).subscribe({
      next: () => {
        this.toastr.success('Post deleted successfully');
        this.loadMyPosts();
      },
      error: (err) => {
        const errorMsg = err.error?.message || 'Failed to delete post';
        this.toastr.error(errorMsg);
      }
    });

    this.subscriptions.add(sub);
  }

  viewPost(urlHandle: string): void {
    this.router.navigate([`/blog/${urlHandle}`]);
  }

  resubmitPost(post: PostWithStatus): void {
    if (post.status !== 3) { // Only rejected posts can be resubmitted
      this.toastr.warning('Only rejected posts can be resubmitted');
      return;
    }
    this.editPost(post.id);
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
      this.loadMyPosts();
    }
  }

  nextPage(): void {
    if (this.hasMorePages) {
      this.pageNumber++;
      this.loadMyPosts();
    }
  }
}
