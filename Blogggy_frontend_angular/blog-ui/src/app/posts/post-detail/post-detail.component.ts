import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { PostService } from '../../core/services/post.service';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';
import { Post } from '../../shared/models/post';  // ✅ import Post model

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  selector: 'app-post-detail',
  templateUrl: './post-detail.component.html'
})
export class PostDetailComponent implements OnInit {
  post!: Post;
  safeContent: SafeHtml | null = null;
  editing = false;

  // ✅ backend base URL
  backendUrl = 'http://localhost:8080';

  constructor(
    private route: ActivatedRoute,
    private postService: PostService,
    private sanitizer: DomSanitizer,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadPost();
  }

  loadPost() {
    const slug = this.route.snapshot.paramMap.get('slug')!;
    this.postService.bySlug(slug).subscribe((p: Post) => {
      this.post = p;
      this.safeContent = this.sanitizer.bypassSecurityTrustHtml(p.content || '');
    });
  }

  getImageUrl(): string | null {
    if (this.post?.imageUrl) {
      // If backend gives "/uploads/..."
      if (this.post.imageUrl.startsWith('/uploads')) {
        return this.backendUrl + this.post.imageUrl;
      }
      // If backend already gives full URL
      return this.post.imageUrl;
    }
    return null;
  }

  onImageSelected(event: any) {
    if (event.target.files && event.target.files.length > 0) {
      (this.post as any).imageFile = event.target.files[0];
      const reader = new FileReader();
      reader.onload = () => (this.post.imageUrl = reader.result as string);
      reader.readAsDataURL((this.post as any).imageFile);
    }
  }

  save() {
    const formData = new FormData();
    formData.append('title', this.post.title);
    formData.append('content', this.post.content);
    formData.append('author', this.post.author);

    if ((this.post as any).imageFile) {
      formData.append('image', (this.post as any).imageFile);
    }

    this.postService.update(this.post.id!, formData).subscribe({
      next: (updated: Post) => {
        this.post = updated;
        this.safeContent = this.sanitizer.bypassSecurityTrustHtml(updated.content || '');
        this.editing = false;
        Swal.fire('Bloggy', 'Post updated successfully!', 'success');
      },
      error: err => {
        console.error(err);
        Swal.fire('Bloggy', 'Error updating post.', 'error');
      }
    });
  }

  cancelEdit() {
    this.editing = false;
    this.loadPost();
  }

  deletePost() {
    Swal.fire({
      title: 'Bloggy',
      text: 'Are you sure you want to delete this post?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#dc3545'
    }).then(result => {
      if (result.isConfirmed) {
        this.postService.delete(this.post.id!).subscribe({
          next: () => {
            Swal.fire('Bloggy', 'Post deleted successfully!', 'success');
            this.router.navigate(['/posts']);
          },
          error: err => {
            console.error(err);
            Swal.fire('Bloggy', 'Error deleting post.', 'error');
          }
        });
      }
    });
  }
}
