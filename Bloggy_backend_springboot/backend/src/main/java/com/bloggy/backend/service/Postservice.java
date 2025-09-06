package com.bloggy.backend.service;

import com.bloggy.backend.entity.Post;
import com.bloggy.backend.repository.Postrepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.text.Normalizer;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;

@Service
public class Postservice {

    @Autowired
    private Postrepository postRepository;

    private final String uploadDir =
            "C:/Users/DELL/Documents/MyProjects/Medium overflow_blogging platform/Bloggy_backend_springboot/uploads/";

    // ✅ Generate slug from title
    private String generateSlug(String title) {
        return Normalizer.normalize(title.toLowerCase().replaceAll("[^a-z0-9]+", "-"), Normalizer.Form.NFD);
    }

    public Post create(String title, String content, String author, MultipartFile image) {
        Post post = new Post();
        post.setTitle(title);
        post.setContent(content);
        post.setAuthor(author);
        post.setSlug(generateSlug(title));

        if (image != null && !image.isEmpty()) {
            String fileName = System.currentTimeMillis() + "_" + image.getOriginalFilename();
            try {
                File dir = new File(uploadDir);
                if (!dir.exists()) dir.mkdirs();
                image.transferTo(new File(uploadDir + fileName));
                post.setImageUrl("/uploads/" + fileName);
            } catch (IOException e) {
                throw new RuntimeException("Error saving image", e);
            }
        }

        return postRepository.save(post);
    }

    public Post update(Long id, String title, String content, String author, MultipartFile image) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Post not found with id: " + id));

        post.setTitle(title);
        post.setContent(content);
        post.setAuthor(author);
        post.setSlug(generateSlug(title));

        if (image != null && !image.isEmpty()) {
            String fileName = System.currentTimeMillis() + "_" + image.getOriginalFilename();
            try {
                File dir = new File(uploadDir);
                if (!dir.exists()) dir.mkdirs();
                image.transferTo(new File(uploadDir + fileName));
                post.setImageUrl("/uploads/" + fileName);
            } catch (IOException e) {
                throw new RuntimeException("Error saving image", e);
            }
        }

        return postRepository.save(post);
    }

    public List<Post> listAll() {
        return postRepository.findAll(Sort.by(Sort.Direction.DESC, "id"));
    }

    public Page<Post> listPaginated(int page, int size, String title) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id"));
        if (title == null || title.isEmpty()) {
            return postRepository.findAll(pageable);
        } else {
            return postRepository.findByTitleContainingIgnoreCase(title, pageable);
        }
    }

    public Post getById(Long id) {
        return postRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Post not found with id: " + id));
    }

    public Optional<Post> getBySlug(String slug) {
        return postRepository.findBySlug(slug);
    }

    public void delete(Long id) {
        postRepository.deleteById(id);
    }
}
