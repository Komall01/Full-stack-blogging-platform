// src/app/shared/models/post.ts
export interface Post {
  id: number;          // required
  title: string;
  content: string;
  imageUrl?: string;   // optional
  slug: string;        // required for routing
  createdAt?: Date;    // optional timestamp
  author: string;      // ✅ add this field
}
