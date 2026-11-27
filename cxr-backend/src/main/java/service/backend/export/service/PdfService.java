package service.backend.export.service;

import com.lowagie.text.*;
import com.lowagie.text.pdf.*;
import org.springframework.stereotype.Service;
import service.backend.classification.models.Classification;
import service.backend.detection.models.Detection;
import service.backend.diagnostic.models.Diagnostic;
import service.backend.patient.models.Patient;
import service.backend.report.models.Report;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;

@Service
public class PdfService {

    private static final Color PRIMARY    = new Color(46, 212, 190);
    private static final Color SECONDARY   = new Color(39, 39, 42);
    private static final Color BLACK = new Color(18, 18, 18);
    private static final Color WHITE = new Color(255, 255, 255);

    private static final DateTimeFormatter DATE_FMT =
            DateTimeFormatter.ofPattern("dd MMM yyyy, HH:mm");

    public byte[] generate(Report report, byte[] imageBytes) {
        Document doc = new Document(PageSize.A4, 48, 48, 48, 48);
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        try {
            PdfWriter writer = PdfWriter.getInstance(doc, baos);
            doc.open();

            addHeader(doc);
            addImage(doc, imageBytes);
            addReportInfo(doc, report);
            addPatient(doc, report.getPatient());
            addClassifications(doc, report.getClassifications());
            addDetections(doc, report.getDetections());
            addDiagnostic(doc, report.getDiagnostic());

            doc.close();
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate PDF", e);
        }
        return baos.toByteArray();
    }

    private void addHeader(Document doc) throws DocumentException {
        Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 22, PRIMARY);
        Font subFont   = FontFactory.getFont(FontFactory.HELVETICA, 11, SECONDARY);

        PdfPTable header = new PdfPTable(1);
        header.setWidthPercentage(100);

        PdfPCell cell = new PdfPCell();
        cell.setBackgroundColor(WHITE);
        cell.setBorder(Rectangle.NO_BORDER);
        cell.setPadding(20);

        Paragraph title = new Paragraph("CXR Analysis Report", titleFont);
        title.setAlignment(Element.ALIGN_CENTER);
        cell.addElement(title);

        Paragraph sub = new Paragraph("Chest X-Ray Automated Analysis", subFont);
        sub.setAlignment(Element.ALIGN_CENTER);
        cell.addElement(sub);

        header.addCell(cell);
        doc.add(header);
        doc.add(Chunk.NEWLINE);
    }

    private void addReportInfo(Document doc, Report report) throws DocumentException {
        addSectionTitle(doc, "Report Information");

        Font labelFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9, SECONDARY);
        Font valueFont = FontFactory.getFont(FontFactory.HELVETICA, 10, BLACK);

        PdfPTable table = new PdfPTable(new float[]{1, 2, 1, 2});
        table.setWidthPercentage(100);

        addMetaCell(table, "Report ID",  report.getId().toString(), labelFont, valueFont);
        addMetaCell(table, "Status",     report.getStatus().toString(), labelFont, valueFont);
        addMetaCell(table, "Model",       report.getModelName(), labelFont, valueFont);
        addMetaCell(table, "Date",       report.getCreatedAt().format(DATE_FMT), labelFont, valueFont);
        addMetaCell(table, "",           "", labelFont, valueFont);

        doc.add(table);
    }

    private void addMetaCell(PdfPTable table, String label, String value,
                             Font labelFont, Font valueFont) {
        PdfPCell lCell = new PdfPCell();
        lCell.setBorder(Rectangle.NO_BORDER);
        lCell.setPadding(4);
        lCell.addElement(new Paragraph(label, labelFont));
        table.addCell(lCell);

        PdfPCell vCell = new PdfPCell();
        vCell.setBorder(Rectangle.NO_BORDER);
        vCell.setPadding(4);
        vCell.addElement(new Paragraph(value, valueFont));
        table.addCell(vCell);
    }

    private void addSectionTitle(Document doc, String title) throws DocumentException {
        Font font = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11, PRIMARY);
        Paragraph p = new Paragraph(title.toUpperCase(), font);
        p.setSpacingBefore(14);
        p.setSpacingAfter(6);
        doc.add(p);
    }

    private void addPatient(Document doc, Patient patient) throws DocumentException {
        addSectionTitle(doc, "Patient Information");

        Font labelFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9, SECONDARY);
        Font valueFont = FontFactory.getFont(FontFactory.HELVETICA, 10, BLACK);

        PdfPTable table = new PdfPTable(new float[]{1, 2, 1, 2});
        table.setWidthPercentage(100);

        addMetaCell(table, "First Name",    patient.getFirstName(),   labelFont, valueFont);
        addMetaCell(table, "Last Name",     patient.getLastName(),    labelFont, valueFont);
        addMetaCell(table, "Email",         patient.getEmail(),       labelFont, valueFont);
        addMetaCell(table, "Date of Birth", patient.getDateOfBirth().toString(), labelFont, valueFont);
        addMetaCell(table, "Gender",        patient.getGender(),      labelFont, valueFont);
        addMetaCell(table, "",              "",                       labelFont, valueFont);

        doc.add(table);
    }

    private void addImage(Document doc, byte[] imageBytes) throws Exception {
        Image img = Image.getInstance(imageBytes);
        img.scaleToFit(400, 400);
        img.setAlignment(Element.ALIGN_CENTER);
        doc.add(img);
    }

    private void addClassifications(Document doc, java.util.List<Classification> classifications)
            throws DocumentException {
        if (classifications == null || classifications.isEmpty()) return;
        addSectionTitle(doc, "Classification Results");

        Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9, WHITE);
        Font cellFont   = FontFactory.getFont(FontFactory.HELVETICA, 9, BLACK);

        PdfPTable table = new PdfPTable(new float[]{3, 1});
        table.setWidthPercentage(100);

        for (String h : new String[]{"Disease", "Confidence"}) {
            PdfPCell cell = new PdfPCell(new Phrase(h, headerFont));
            cell.setBackgroundColor(SECONDARY);
            cell.setBorderColor(SECONDARY);
            cell.setPadding(7);
            table.addCell(cell);
        }

        for (Classification c : classifications) {
            String name = c.getDisease() != null ? c.getDisease().getName() : "Unknown";
            String conf = String.format("%.1f%%", c.getConfidence());

            PdfPCell nameCell = new PdfPCell(new Phrase(name, cellFont));
            nameCell.setBorderColor(SECONDARY);
            nameCell.setPadding(6);
            table.addCell(nameCell);

            PdfPCell confCell = new PdfPCell(new Phrase(conf, cellFont));
            confCell.setBorderColor(SECONDARY);
            confCell.setPadding(6);
            table.addCell(confCell);
        }

        doc.add(table);
    }

    private void addDetections(Document doc, java.util.List<Detection> detections)
            throws DocumentException {
        if (detections == null || detections.isEmpty()) return;
        addSectionTitle(doc, "Detection Results");

        Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9, WHITE);
        Font cellFont   = FontFactory.getFont(FontFactory.HELVETICA, 9, BLACK);

        PdfPTable table = new PdfPTable(new float[]{3, 2, 1, 1, 1, 1});
        table.setWidthPercentage(100);

        for (String h : new String[]{"Disease", "Confidence", "X", "Y", "W", "H"}) {
            PdfPCell cell = new PdfPCell(new Phrase(h, headerFont));
            cell.setBackgroundColor(SECONDARY);
            cell.setBorderColor(SECONDARY);
            cell.setPadding(7);
            table.addCell(cell);
        }

        for (Detection d : detections) {
            String name = d.getDisease() != null ? d.getDisease().getName() : "Unknown";
            String conf = String.format("%.1f%%", d.getConfidence());

            for (String val : new String[]{
                    name, conf,
                    fmt(d.getX_center()), fmt(d.getY_center()),
                    fmt(d.getWidth()),    fmt(d.getHeight())
            }) {
                PdfPCell cell = new PdfPCell(new Phrase(val, cellFont));
                cell.setBorderColor(SECONDARY);
                cell.setPadding(6);
                table.addCell(cell);
            }
        }

        doc.add(table);
    }

    private void addDiagnostic(Document doc, Diagnostic diagnostic) throws DocumentException {
        if (diagnostic == null || diagnostic.getContent() == null) return;
        addSectionTitle(doc, "Diagnostic");

        Font bodyFont = FontFactory.getFont(FontFactory.HELVETICA, 10, BLACK);
        Paragraph p = new Paragraph(diagnostic.getContent(), bodyFont);
        p.setLeading(15);
        doc.add(p);
    }

    private String fmt(Float val) {
        return val != null ? String.format("%.3f", val) : "-";
    }
}
