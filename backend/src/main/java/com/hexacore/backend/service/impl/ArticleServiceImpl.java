package com.hexacore.backend.service.impl;

import com.hexacore.backend.entity.Article;
import com.hexacore.backend.repository.ArticleRepository;
import com.hexacore.backend.service.ArticleService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ArticleServiceImpl implements ArticleService {
    private final ArticleRepository articleRepository;

    @Override
    public List<Article> getAllArticles() {
        return articleRepository.findAllByOrderByCreatedAtDesc();
    }

    @Override
    public Optional<Article> getArticleById(String id) {
        return articleRepository.findById(id);
    }

    @Override
    public Article createArticle(Article article) {
        return articleRepository.save(article);
    }

    @Override
    public Article updateArticle(String id, Article details) {
        return articleRepository.findById(id).map(a -> {
            a.setTitle(details.getTitle());
            a.setSlug(details.getSlug());
            a.setCategory(details.getCategory());
            a.setTags(details.getTags());
            a.setReadTime(details.getReadTime());
            a.setThumbnailUrl(details.getThumbnailUrl());
            a.setContent(details.getContent());
            if (details.getStatus() != null)
                a.setStatus(details.getStatus());
            if (details.getAuthor() != null)
                a.setAuthor(details.getAuthor());
            return articleRepository.save(a);
        }).orElseThrow(() -> new RuntimeException("Article not found"));
    }

    @Override
    public void deleteArticle(String id) {
        articleRepository.deleteById(id);
    }
}
