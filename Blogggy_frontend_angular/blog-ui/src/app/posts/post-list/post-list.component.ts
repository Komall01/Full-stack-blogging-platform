import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';

import { PostService } from '../../core/services/post.service';
import { AuthService } from '../../core/services/auth.service';
import { Post } from '../../shared/models/post';

@Component({
  selector: 'app-post-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './post-list.component.html'
})
export class PostListComponent implements OnInit {
  posts: Post[] = [];
  page = 0;
  size = 10;
  totalPages = 0;
  q = '';
  showingAll = false;

  constructor(
    private postService: PostService,
    public auth: AuthService
  ) {}

  ngOnInit() {
    this.loadAllPosts(); // load all posts by default
  }

  /** Load all posts */
  loadAllPosts() {
    this.postService.all().subscribe({
      next: (res: Post[]) => {
        this.posts = res;
        this.totalPages = 1;
        this.showingAll = true;
      },
      error: (err: unknown) => {
        console.error(err);
        this.posts = [];
      }
    });
  }

  /** Search posts by title */
  load() {
    const query = this.q.trim();
    if (query) {
      this.showingAll = false;
      this.postService.list(0, 1000, query).subscribe({
        next: (res: any) => {
          // If backend paginated, use res.content, otherwise res
          this.posts = res.content || res;
          this.totalPages = res.totalPages || 1;
        },
        error: (err: unknown) => {
          console.error(err);
          this.posts = [];
        }
      });
    } else {
      this.loadAllPosts();
    }
  }

  /** See all posts button */
  seeAll() {
    this.q = '';
    this.loadAllPosts();
  }

  /** Pagination */
  prev() {
    if (!this.showingAll && this.page > 0) {
      this.page--;
      this.load();
    }
  }

  next() {
    if (!this.showingAll && this.page + 1 < this.totalPages) {
      this.page++;
      this.load();
    }
  }

  /** Delete a post */
  deletePost(id: number) {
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
        this.postService.delete(id).subscribe({
          next: () => {
            Swal.fire('Deleted!', 'Post deleted successfully.', 'success');
            this.load();
          },
          error: (err: unknown) => {
            console.error(err);
            Swal.fire('Error!', 'Failed to delete post.', 'error');
          }
        });
      }
    });
  }
}
