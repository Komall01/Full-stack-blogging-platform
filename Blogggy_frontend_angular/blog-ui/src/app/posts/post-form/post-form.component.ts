import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { PostService } from '../../core/services/post.service';
import { Router, ActivatedRoute } from '@angular/router';
import Swal from 'sweetalert2';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  selector: 'app-post-form',
  templateUrl: './post-form.component.html'
})
export class PostFormComponent implements OnInit {
  form!: FormGroup;
  preview: string | null = null;
  selectedFile: File | null = null;
  editingId: number | null = null;

  constructor(
    public router: Router,
    private route: ActivatedRoute,
    private postService: PostService
  ) {}

  ngOnInit() {
    this.form = new FormGroup({
      title: new FormControl('', Validators.required),
      content: new FormControl('', Validators.required),
      author: new FormControl('', Validators.required),
    });

    // ✅ Load post if editing
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.editingId = +id;
        this.postService.byId(this.editingId).subscribe(post => {
          this.form.patchValue({
            title: post.title,
            content: post.content,
            author: post.author
          });
          this.preview = post.imageUrl ?? null;
        });
      }
    });
  }

  onFileSelected(event: any) {
    if (event.target.files && event.target.files.length > 0) {
      this.selectedFile = event.target.files[0];
      const reader = new FileReader();
      reader.onload = e => this.preview = reader.result as string;
      reader.readAsDataURL(this.selectedFile!);
    }
  }

  save() {
    if (this.form.invalid) return;

    const formData = new FormData();
    formData.append('title', this.form.get('title')!.value);
    formData.append('content', this.form.get('content')!.value);
    formData.append('author', this.form.get('author')!.value);

    if (this.selectedFile) {
      formData.append('image', this.selectedFile);
    }

    const request = this.editingId
      ? this.postService.update(this.editingId, formData)
      : this.postService.create(formData);

    request.subscribe({
      next: () => {
        Swal.fire('Bloggy', this.editingId ? 'Post updated successfully!' : 'Post created successfully!', 'success');
        this.router.navigate(['/posts']);
      },
      error: () => {
        Swal.fire('Bloggy', this.editingId ? 'Error updating post.' : 'Error creating post.', 'error');
      }
    });
  }
}
