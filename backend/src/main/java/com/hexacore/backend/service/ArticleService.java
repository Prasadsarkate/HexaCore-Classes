package com.hexacore.backend.service;

import com.hexacore.backend.entity.Article;

import java.util.List;
import java.util.Optional;

public interface ArticleService {
    List<Article> getAllArticles();

    Optional<Article> getArticleById(String id);

    Article createArticle(Article article);

    Article updateArticle(String id, Article article);

    void deleteArticle(String id);
}
