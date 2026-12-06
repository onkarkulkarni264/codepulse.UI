import { Component, OnDestroy, OnInit } from '@angular/core';
import { AddBlogPost } from '../models/add-blog-post.model';
import { BlogPostService } from '../services/blog-post.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CategoryService } from '../../Category/services/category.service';
import { Observable, Subscription } from 'rxjs';
import { Category } from '../../Category/Models/category.model';
import { ImageService } from 'src/app/Shared/Components/image-selector/image.service';

@Component({
  selector: 'app-add-blogpost',
  templateUrl: './add-blogpost.component.html',
  styleUrls: ['./add-blogpost.component.css']
})
export class AddBlogpostComponent implements OnInit, OnDestroy {
  model: AddBlogPost;
  isImageSelectorOpen: boolean = false;
  urlHandleManuallyEdited: boolean = false;
  isSubmitting: boolean = false;
  validationError: string = '';
  categories$?: Observable<Category[]>;
  imageSelectorSubscription?: Subscription;

  constructor(
    private blogpostservice: BlogPostService,
    private router: Router,
    private toastr: ToastrService,
    private categoryservice: CategoryService,
    private imageService: ImageService
  ) {
    this.model = {
      Title: '',
      ShortDescription: '',
      Content: '',
      FeaturedImageURL: '',
      URLHandle: '',
      Auther: '',
      PublishedDate: new Date(),
      IsVisible: true,
      Categories: []
    };
  }

  ngOnInit(): void {
    this.categories$ = this.categoryservice.getallcategories();
    this.imageSelectorSubscription = this.imageService.onSelectImage().subscribe({
      next: (image) => {
        if (this.model && image.url) {
          this.model.FeaturedImageURL = image.url;
          this.closeImageSelector();
        }
      }
    });
  }

  onTitleChange(title: string): void {
    this.model.Title = title;
    if (!this.urlHandleManuallyEdited) {
      this.model.URLHandle = this.slugify(title);
    }
  }

  onUrlHandleInput(value: string): void {
    this.model.URLHandle = value;
    this.urlHandleManuallyEdited = value.trim().length > 0;
  }

  private slugify(text: string): string {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }

  onformSubmit(): void {
    this.validationError = '';

    if (
      !this.model.Title.trim() ||
      !this.model.URLHandle.trim() ||
      !this.model.ShortDescription.trim() ||
      !this.model.Content.trim() ||
      !this.model.Auther.trim()
    ) {
      this.validationError = 'Please fill in Title, URL Handle, Short Description, Content, and Author.';
      return;
    }

    this.isSubmitting = true;
    this.blogpostservice.createBlogPost(this.model).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.toastr.success('Blog Post added successfully!');
        this.router.navigateByUrl('/admin/blogposts');
      },
      error: () => {
        this.isSubmitting = false;
        this.toastr.error('Failed to add blog post. Please check all fields.');
      }
    });
  }

  openImageSelector(): void {
    this.isImageSelectorOpen = true;
  }

  closeImageSelector(): void {
    this.isImageSelectorOpen = false;
  }

  ngOnDestroy(): void {
    this.imageSelectorSubscription?.unsubscribe();
  }
}
