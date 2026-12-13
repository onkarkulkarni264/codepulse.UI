import { Component, OnInit, ViewChild, TemplateRef } from '@angular/core';
import { BlogPostService } from '../services/blog-post.service';
import { Observable } from 'rxjs';
import { BlogPost } from '../models/blog-post.model';
import { BlogPostStats } from '../models/blog-engagement.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../Auth/Services/auth.service';

@Component({
  selector: 'app-blogpost-list',
  templateUrl: './blogpost-list.component.html',
  styleUrls: ['./blogpost-list.component.css']
})
export class BlogpostListComponent implements OnInit {
  $blogposts?: Observable<BlogPost[]>;
  stats?: BlogPostStats;
  @ViewChild('deleteConfirmModal') deleteConfirmModal!: TemplateRef<any>;

  currentSearchText: string = '';
  sortBy: string = '';
  sortDirection: string = '';
  blogpostCount?: number | null = 0;
  totalPages: number = 0;
  currentPage: number = 1;
  pageSize: number = 5;
  currentUserId: string | null = null;

  constructor(
    private blogPostservicse: BlogPostService,
    private modalService: NgbModal,
    private toastr: ToastrService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.currentUserId = this.authService.getCurrentUserId();
    this.loadStats();
    this.loadPosts();
  }

  isOtherUsersPost(post: BlogPost): boolean {
    return !!post.authorId && !!this.currentUserId && post.authorId !== this.currentUserId;
  }

  private loadStats(): void {
    this.blogPostservicse.getBlogPostStats().subscribe({
      next: (stats) => {
        this.stats = stats;
      }
    });
  }

  private loadPosts(): void {
    this.blogPostservicse.getBlogPostCount(this.currentSearchText, undefined, true).subscribe({
      next: (response) => {
        this.blogpostCount = response;
        this.totalPages = Math.ceil((this.blogpostCount ?? 0) / this.pageSize);
        this.$blogposts = this.blogPostservicse.getAllBlogPosts(
          this.currentSearchText,
          this.sortBy,
          this.sortDirection,
          this.currentPage,
          this.pageSize,
          undefined,
          true
        );
      }
    });
  }

  getPages(): number[] {
    const pages: number[] = [];
    for (let i = 1; i <= this.totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }

  PreviousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.$blogposts = this.blogPostservicse.getAllBlogPosts(
        this.currentSearchText,
        this.sortBy,
        this.sortDirection,
        this.currentPage,
        this.pageSize,
        undefined,
        true
      );
    }
  }

  NextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.$blogposts = this.blogPostservicse.getAllBlogPosts(
        this.currentSearchText,
        this.sortBy,
        this.sortDirection,
        this.currentPage,
        this.pageSize,
        undefined,
        true
      );
    }
  }

  GoToPage(page: number): void {
    this.currentPage = page;
    this.$blogposts = this.blogPostservicse.getAllBlogPosts(
      this.currentSearchText,
      this.sortBy,
      this.sortDirection,
      this.currentPage,
      this.pageSize,
      undefined,
      true
    );
  }

  SearchBlogPosts(searchText: string): void {
    this.currentSearchText = searchText;
    this.currentPage = 1;
    this.loadPosts();
  }

  SortBlogPosts(sortBy: string, sortDirection: string): void {
    this.sortBy = sortBy;
    this.sortDirection = sortDirection;
    this.currentPage = 1;
    this.$blogposts = this.blogPostservicse.getAllBlogPosts(
      this.currentSearchText,
      this.sortBy,
      this.sortDirection,
      this.currentPage,
      this.pageSize,
      undefined,
      true
    );
  }

  deleteBlogPost(id: string): void {
    this.modalService.open(this.deleteConfirmModal).result.then(
      (result) => {
        if (result === 'yes') {
          this.blogPostservicse.deleteBlogPost(id).subscribe({
            next: () => {
              this.loadStats();
              this.loadPosts();
              this.toastr.success('Blog Post deleted successfully!');
            },
            error: () => {
              this.toastr.error('Error deleting Blog Post!');
            }
          });
        }
      },
      () => {}
    );
  }
}
