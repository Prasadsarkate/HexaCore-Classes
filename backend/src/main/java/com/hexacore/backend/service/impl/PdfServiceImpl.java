package com.hexacore.backend.service.impl;

import com.hexacore.backend.entity.Pdf;
import com.hexacore.backend.repository.PdfRepository;
import com.hexacore.backend.service.PdfService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class PdfServiceImpl implements PdfService {

    private final PdfRepository pdfRepository;

    @Override
    public Pdf createPdf(Pdf pdf) {
        return pdfRepository.save(pdf);
    }

    @Override
    public List<Pdf> getAllPdfs(Integer limit) {
        if (limit != null && limit > 0) {
            return pdfRepository.findAll(org.springframework.data.domain.PageRequest.of(0, limit)).getContent();
        }
        return pdfRepository.findAll();
    }

    @Override
    public Optional<Pdf> getPdfById(String id) {
        return pdfRepository.findById(id);
    }

    @Override
    public List<Pdf> getPdfsByPlaylist(String playlistId) {
        return pdfRepository.findByPlaylistIdOrderByOrderIndexAsc(playlistId);
    }

    @Override
    public List<Pdf> getPdfsBySubject(String subjectId) {
        return pdfRepository.findBySubjectIdOrderByOrderIndexAsc(subjectId);
    }

    @Override
    public Pdf updatePdf(String id, Pdf pdfDetails) {
        return pdfRepository.findById(id).map(pdf -> {
            pdf.setTitle(pdfDetails.getTitle());
            pdf.setDescription(pdfDetails.getDescription());
            pdf.setThumbnailUrl(pdfDetails.getThumbnailUrl());
            pdf.setPdfUrl(pdfDetails.getPdfUrl());
            pdf.setDownloadUrl(pdfDetails.getDownloadUrl());
            if (pdfDetails.getPageCount() != null)
                pdf.setPageCount(pdfDetails.getPageCount());
            if (pdfDetails.getOrderIndex() != null)
                pdf.setOrderIndex(pdfDetails.getOrderIndex());
            if (pdfDetails.getPlaylist() != null)
                pdf.setPlaylist(pdfDetails.getPlaylist());
            if (pdfDetails.getSubject() != null)
                pdf.setSubject(pdfDetails.getSubject());
            return pdfRepository.save(pdf);
        }).orElseThrow(() -> new RuntimeException("Pdf not found with id " + id));
    }

    @Override
    public void deletePdf(String id) {
        pdfRepository.deleteById(id);
    }
}
