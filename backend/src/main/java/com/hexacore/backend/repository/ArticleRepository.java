package com.hexacore.backend.repository;

import com.hexacore.backend.entity.Article;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ArticleRepository extends JpaRepository<Article, String> {
    java.util.List<Article> findAllByOrderByCreatedAtDesc();
}
