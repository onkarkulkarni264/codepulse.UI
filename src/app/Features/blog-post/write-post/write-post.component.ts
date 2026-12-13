import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { Category } from '../../Category/Models/category.model';
import { CategoryService } from '../../Category/services/category.service';
import { BlogPostService } from '../services/blog-post.service';

@Component({
  selector: 'app-write-post',
  templateUrl: './write-post.component.html',
  styleUrls: ['./write-post.component.css']
})
export class WritePostComponent implements OnInit {
  categories$?: Observable<Category[]>;
  editId: string | null = null;
  isLoading = false;
  isSubmitting = false;
  error = '';
  model = {
    Title: '',
    ShortDescription: '',
    Content: '',
    FeaturedImageURL: '',
    URLHandle: '',
    CategoryIds: [] as string[]
  };

  constructor(
    private blogPosts: BlogPostService,
    private categoryService: CategoryService,
    private route: ActivatedRoute,
    private router: Router,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.categories$ = this.categoryService.getallcategories();
    this.editId = this.route.snapshot.paramMap.get('id');
    if (this.editId) {
      this.isLoading = true;
      this.blogPosts.getAllBlogPostById(this.editId).subscribe({
        next: (post) => {
          this.model = {
            Title: post.title,
            ShortDescription: post.shortDescription,
            Content: post.content,
            FeaturedImageURL: post.featuredImageURL || '',
            URLHandle: post.urlHandle,
            CategoryIds: (post.categories || []).map(c => c.id)
          };
          this.isLoading = false;
        },
        error: () => {
          this.isLoading = false;
          this.error = 'Could not load post for editing.';
        }
      });
    }
  }

  onTitleChange(title: string): void {
    this.model.Title = title;
    if (!this.editId) {
      this.model.URLHandle = title.toLowerCase().trim()
        .replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-');
    }
  }

  submit(): void {
    this.error = '';
    if (!this.model.Title.trim() || !this.model.URLHandle.trim() ||
        !this.model.ShortDescription.trim() || !this.model.Content.trim()) {
      this.error = 'Add a title, summary, URL handle, and article content.';
      return;
    }

    this.isSubmitting = true;
    const request$ = this.editId
      ? this.blogPosts.updateReaderPost(this.editId, this.model)
      : this.blogPosts.createReaderPost(this.model);

    request$.subscribe({
      next: () => {
        this.isSubmitting = false;
        this.toastr.success(this.editId ? 'Your post was updated.' : 'Your post was submitted for review.');
        this.router.navigateByUrl('/my-posts');
      },
      error: (err) => {
        this.isSubmitting = false;
        this.error = err?.error?.message || 'We could not submit your post. Please try again.';
      }
    });
  }
}
