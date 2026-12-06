import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { BlogPost } from '../../blog-post/models/blog-post.model';
import { BlogComment } from '../../blog-post/models/blog-engagement.model';
import { BlogPostService } from '../../blog-post/services/blog-post.service';
import { AuthService } from '../../Auth/Services/auth.service';
import { User } from '../../Auth/models/user.model';

@Component({
  selector: 'app-blog-details',
  templateUrl: './blog-details.component.html',
  styleUrls: ['./blog-details.component.css']
})
export class BlogDetailsComponent implements OnInit, OnDestroy {
  urlHandle: string | null = null;
  blogpost?: BlogPost;
  isLoading: boolean = true;
  notFound: boolean = false;

  relatedPosts: BlogPost[] = [];
  comments: BlogComment[] = [];
  newCommentText: string = '';
  isSubmittingComment: boolean = false;
  isTogglingLike: boolean = false;

  currentUser?: User;
  private subscriptions = new Subscription();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private blogpostService: BlogPostService,
    private authService: AuthService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getUser();
    const userSub = this.authService.user().subscribe((user) => {
      this.currentUser = user ?? this.authService.getUser();
    });
    this.subscriptions.add(userSub);

    const routeSub = this.route.paramMap.subscribe((params) => {
      const handle = params.get('urlHandle');
      if (handle) {
        this.urlHandle = handle;
        this.loadArticle(handle);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
    this.subscriptions.add(routeSub);
  }

  private loadArticle(urlHandle: string): void {
    this.isLoading = true;
    this.notFound = false;
    this.blogpost = undefined;
    this.comments = [];
    this.relatedPosts = [];

    const postSub = this.blogpostService.getBlogPostByurlHandle(urlHandle).subscribe({
      next: (post) => {
        this.blogpost = post;
        this.isLoading = false;

        this.blogpostService.incrementViewCount(post.id).subscribe({
          next: (res) => {
            if (this.blogpost) {
              this.blogpost.viewCount = res.viewCount;
            }
          }
        });

        this.loadComments(post.id);
        this.loadRelated(urlHandle);
      },
      error: () => {
        this.isLoading = false;
        this.notFound = true;
      }
    });
    this.subscriptions.add(postSub);
  }

  private loadComments(blogPostId: string): void {
    const sub = this.blogpostService.getComments(blogPostId).subscribe({
      next: (comments) => {
        this.comments = comments;
      }
    });
    this.subscriptions.add(sub);
  }

  private loadRelated(urlHandle: string): void {
    const sub = this.blogpostService.getRelatedPosts(urlHandle, 3).subscribe({
      next: (posts) => {
        this.relatedPosts = posts;
      }
    });
    this.subscriptions.add(sub);
  }

  readingTime(content: string): number {
    const words = (content || '').split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 200));
  }

  toggleLike(): void {
    if (!this.blogpost) {
      return;
    }

    if (!this.currentUser) {
      this.toastr.info('Please sign in to like articles.');
      this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }

    if (this.isTogglingLike) {
      return;
    }

    this.isTogglingLike = true;
    this.blogpostService.toggleLike(this.blogpost.id).subscribe({
      next: (res) => {
        if (this.blogpost) {
          this.blogpost.likesCount = res.likesCount;
          this.blogpost.isLikedByCurrentUser = res.isLiked;
        }
        this.isTogglingLike = false;
      },
      error: () => {
        this.isTogglingLike = false;
        this.toastr.error('Could not update like. Please sign in again.');
      }
    });
  }

  submitComment(): void {
    if (!this.blogpost || !this.newCommentText.trim() || this.isSubmittingComment) {
      return;
    }

    if (!this.currentUser) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }

    this.isSubmittingComment = true;
    this.blogpostService.addComment(this.blogpost.id, this.newCommentText.trim()).subscribe({
      next: (comment) => {
        this.comments = [comment, ...this.comments];
        if (this.blogpost) {
          this.blogpost.commentsCount = (this.blogpost.commentsCount ?? 0) + 1;
        }
        this.newCommentText = '';
        this.isSubmittingComment = false;
        this.toastr.success('Comment posted');
      },
      error: () => {
        this.isSubmittingComment = false;
        this.toastr.error('Failed to post comment.');
      }
    });
  }

  canDeleteComment(comment: BlogComment): boolean {
    if (!this.currentUser) {
      return false;
    }
    return (
      comment.userEmail.toLowerCase() === this.currentUser.email.toLowerCase() ||
      this.currentUser.role.includes('Writer')
    );
  }

  deleteComment(commentId: string): void {
    if (!this.blogpost) {
      return;
    }
    this.blogpostService.deleteComment(this.blogpost.id, commentId).subscribe({
      next: () => {
        this.comments = this.comments.filter((c) => c.id !== commentId);
        if (this.blogpost && (this.blogpost.commentsCount ?? 0) > 0) {
          this.blogpost.commentsCount = (this.blogpost.commentsCount ?? 1) - 1;
        }
        this.toastr.success('Comment deleted');
      },
      error: () => {
        this.toastr.error('Unable to delete comment.');
      }
    });
  }

  share(): void {
    if (navigator.share) {
      navigator.share({
        title: this.blogpost?.title || document.title,
        url: window.location.href
      }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).then(() => {
        this.toastr.success('Article link copied to clipboard');
      });
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}
