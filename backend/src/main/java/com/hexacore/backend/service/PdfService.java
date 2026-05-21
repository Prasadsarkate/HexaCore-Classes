package com.hexacore.backend.service;

import com.hexacore.backend.entity.Pdf;

import java.util.List;
import java.util.Optional;

public interface PdfService {
    Pdf createPdf(Pdf pdf);

    List<Pdf> getAllPdfs(Integer limit);

    Optional<Pdf> getPdfById(String id);

    List<Pdf> getPdfsByPlaylist(String playlistId);

    List<Pdf> getPdfsBySubject(String subjectId);

    Pdf updatePdf(String id, Pdf pdfDetails);

    void deletePdf(String id);
}
