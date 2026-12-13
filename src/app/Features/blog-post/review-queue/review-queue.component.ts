import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { BlogPost } from '../models/blog-post.model';
import { BlogPostService } from '../services/blog-post.service';

@Component({
  selector: 'app-review-queue',
  templateUrl: './review-queue.component.html',
  styleUrls: ['./review-queue.component.css']
})
export class ReviewQueueComponent implements OnInit, OnDestroy {
  readonly Math = Math;
  posts: BlogPost[] = [];
  isLoading = true;
  error = '';
  pageNumber = 1;
  pageSize = 10;
  totalCount = 0;

  processingPostId: string | null = null;
  rejectingPostId: string | null = null;
  rejectionReason = '';
  previewPost: BlogPost | null = null;

  private subscriptions = new Subscription();

  constructor(
    private blogPostService: BlogPostService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.loadQueue();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  loadQueue(): void {
    this.isLoading = true;
    this.error = '';

    const sub = this.blogPostService.getReviewQueue(this.pageNumber, this.pageSize).subscribe({
      next: (response) => {
        this.posts = response.data || [];
        this.totalCount = response.totalCount || 0;
        this.isLoading = false;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Failed to load review queue. Please try again.';
        this.toastr.error(this.error);
        this.isLoading = false;
      }
    });

    this.subscriptions.add(sub);
  }

  approvePost(post: BlogPost): void {
    if (this.processingPostId) return;
    this.processingPostId = post.id;

    const sub = this.blogPostService.reviewPost(post.id, true).subscribe({
      next: (res) => {
        this.processingPostId = null;
        this.toastr.success(res?.message || 'Post approved and published');
        if (this.previewPost?.id === post.id) {
          this.previewPost = null;
        }
        this.loadQueue();
      },
      error: (err) => {
        this.processingPostId = null;
        this.toastr.error(err?.error?.message || 'Failed to approve post');
      }
    });

    this.subscriptions.add(sub);
  }

  openRejectForm(post: BlogPost): void {
    this.rejectingPostId = post.id;
    this.rejectionReason = '';
  }

  cancelReject(): void {
    this.rejectingPostId = null;
    this.rejectionReason = '';
  }

  confirmReject(post: BlogPost): void {
    if (this.processingPostId) return;
    const reason = this.rejectionReason.trim();
    if (!reason) {
      this.toastr.warning('Please enter a rejection reason.');
      return;
    }

    this.processingPostId = post.id;
    const sub = this.blogPostService.reviewPost(post.id, false, reason).subscribe({
      next: (res) => {
        this.processingPostId = null;
        this.rejectingPostId = null;
        this.rejectionReason = '';
        if (this.previewPost?.id === post.id) {
          this.previewPost = null;
        }
        this.toastr.success(res?.message || 'Post rejected');
        this.loadQueue();
      },
      error: (err) => {
        this.processingPostId = null;
        this.toastr.error(err?.error?.message || 'Failed to reject post');
      }
    });

    this.subscriptions.add(sub);
  }

  togglePreview(post: BlogPost): void {
    this.previewPost = this.previewPost?.id === post.id ? null : post;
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
      this.loadQueue();
    }
  }

  nextPage(): void {
    if (this.hasMorePages) {
      this.pageNumber++;
      this.loadQueue();
    }
  }
}
