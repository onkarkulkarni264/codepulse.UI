import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Observable, Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { BlogPostService } from '../../blog-post/services/blog-post.service';
import { BlogPost } from '../../blog-post/models/blog-post.model';
import { CategoryService } from '../../Category/services/category.service';
import { Category } from '../../Category/Models/category.model';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit, OnDestroy {
  blogposts$?: Observable<BlogPost[]>;
  categories$?: Observable<Category[]>;

  currentSearchText: string = '';
  selectedCategory: string = '';
  selectedSort: string = 'newest';
  sortBy: string = 'PublishedDate';
  sortDirection: string = 'desc';

  blogpostCount: number = 0;
  totalPages: number = 0;
  currentPage: number = 1;
  pageSize: number = 6;
  isLoading: boolean = true;

  private searchSubject = new Subject<string>();
  private subscriptions = new Subscription();

  constructor(
    private blogpostService: BlogPostService,
    private categoryService: CategoryService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.categories$ = this.categoryService.getallcategories();

    const searchSub = this.searchSubject
      .pipe(debounceTime(350), distinctUntilChanged())
      .subscribe((term) => {
        this.currentSearchText = term;
        this.currentPage = 1;
        this.loadPosts();
      });
    this.subscriptions.add(searchSub);

    const routeSub = this.route.queryParamMap.subscribe((params) => {
      const cat = params.get('category') || '';
      this.selectedCategory = cat;
      this.currentPage = 1;
      this.loadPosts();
    });
    this.subscriptions.add(routeSub);
  }

  loadPosts(): void {
    this.isLoading = true;
    const countSub = this.blogpostService
      .getBlogPostCount(this.currentSearchText, this.selectedCategory, false)
      .subscribe({
        next: (response) => {
          this.blogpostCount = response ?? 0;
          this.totalPages = Math.ceil(this.blogpostCount / this.pageSize);
          this.blogposts$ = this.blogpostService.getAllBlogPosts(
            this.currentSearchText,
            this.sortBy,
            this.sortDirection,
            this.currentPage,
            this.pageSize,
            this.selectedCategory,
            false
          );
          this.isLoading = false;
        },
        error: () => {
          this.isLoading = false;
        }
      });
    this.subscriptions.add(countSub);
  }

  onSearchInput(value: string): void {
    this.searchSubject.next(value);
  }

  searchImmediate(value: string): void {
    this.currentSearchText = value;
    this.currentPage = 1;
    this.loadPosts();
  }

  selectCategory(categoryHandle: string): void {
    if (this.selectedCategory === categoryHandle) {
      return;
    }
    this.selectedCategory = categoryHandle;
    this.currentPage = 1;
    this.loadPosts();
  }

  onSortChange(sortKey: string): void {
    this.selectedSort = sortKey;
    if (sortKey === 'oldest') {
      this.sortBy = 'PublishedDate';
      this.sortDirection = 'asc';
    } else if (sortKey === 'popular') {
      this.sortBy = 'ViewCount';
      this.sortDirection = 'desc';
    } else {
      this.sortBy = 'PublishedDate';
      this.sortDirection = 'desc';
    }
    this.currentPage = 1;
    this.loadPosts();
  }

  clearFilters(): void {
    this.currentSearchText = '';
    this.selectedCategory = '';
    this.selectedSort = 'newest';
    this.sortBy = 'PublishedDate';
    this.sortDirection = 'desc';
    this.currentPage = 1;
    this.loadPosts();
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.fetchCurrentPage();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.fetchCurrentPage();
    }
  }

  goToPage(page: number): void {
    if (page !== this.currentPage) {
      this.currentPage = page;
      this.fetchCurrentPage();
    }
  }

  private fetchCurrentPage(): void {
    this.blogposts$ = this.blogpostService.getAllBlogPosts(
      this.currentSearchText,
      this.sortBy,
      this.sortDirection,
      this.currentPage,
      this.pageSize,
      this.selectedCategory,
      false
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  getPages(): number[] {
    const pages: number[] = [];
    for (let i = 1; i <= this.totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }

  readingTime(content: string): number {
    const words = (content || '').split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 200));
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img) {
      img.style.display = 'none';
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}
