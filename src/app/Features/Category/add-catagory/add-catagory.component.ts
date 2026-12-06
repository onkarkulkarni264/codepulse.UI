import { Component, OnDestroy } from '@angular/core';
import { AddCategoryRequest } from '../Models/add-category-request.model';
import { CategoryService } from '../services/category.service';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-add-catagory',
  templateUrl: './add-catagory.component.html',
  styleUrls: ['./add-catagory.component.css']
})
export class AddCatagoryComponent implements OnDestroy {
  model: AddCategoryRequest = {
    name: '',
    urlhandle: ''
  };
  urlHandleManuallyEdited: boolean = false;
  validationError: string = '';
  isSubmitting: boolean = false;
  private addcategorysubscription?: Subscription;

  constructor(
    private CategoryService: CategoryService,
    private router: Router,
    private toastr: ToastrService
  ) {}

  onNameChange(name: string): void {
    this.model.name = name;
    if (!this.urlHandleManuallyEdited) {
      this.model.urlhandle = name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
    }
  }

  onUrlHandleChange(value: string): void {
    this.model.urlhandle = value;
    this.urlHandleManuallyEdited = value.trim().length > 0;
  }

  onFormSubmit(): void {
    this.validationError = '';
    if (!this.model.name.trim() || !this.model.urlhandle.trim()) {
      this.validationError = 'Please enter both Category Name and URL Handle.';
      return;
    }

    this.isSubmitting = true;
    this.addcategorysubscription = this.CategoryService.addcategory(this.model).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.toastr.success('Category added successfully!');
        this.router.navigate(['/admin/addcatagories']);
      },
      error: () => {
        this.isSubmitting = false;
        this.toastr.error('Error adding category.');
      }
    });
  }

  ngOnDestroy(): void {
    this.addcategorysubscription?.unsubscribe();
  }
}
