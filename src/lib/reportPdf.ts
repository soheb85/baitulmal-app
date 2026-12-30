import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { getReportData } from "@/app/actions/reportActions";

export type Report = Awaited<ReturnType<typeof getReportData>>;
export type ReportType = "distribution" | "master";
export type Privacy = { hideName: boolean; maskMobile: boolean; maskAadhaar: boolean };

export function maskedAadhaar(aadhaar: string, mask: boolean) {
  const digits = (aadhaar || "").replace(/\D/g, "");
  if (digits.length !== 12) return aadhaar || "N/A";
  return mask ? `xxxx-xxxx-${digits.slice(-4)}` : `${digits.slice(0, 4)}-${digits.slice(4, 8)}-${digits.slice(8)}`;
}

export function maskedMobile(mobile: string, mask: boolean) {
  const digits = (mobile || "").replace(/\D/g, "");
  if (digits.length < 4) return mobile || "N/A";
  return mask ? `******${digits.slice(-4)}` : digits;
}

// Builds the PDF and starts the download. "rows" are the families the user selected.
export function downloadReportPdf(report: Report, rows: Report["data"], type: ReportType, privacy: Privacy) {
  const doc = new jsPDF({ orientation: "landscape" });

  // Header
  doc.setFillColor(22, 163, 74); 
  doc.rect(0, 0, 297, 40, "F"); 

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.text("Anwarul Quran Baitulmal Distribution", 14, 20);

  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.text(`${report.title} • Data Export`, 14, 30);

  // Summary
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text(`Date / Period: ${report.date}`, 14, 52);

  doc.setTextColor(22, 163, 74);
  doc.text(`Total Records Included: ${rows.length}`, 14, 60);

  // Transform Selected Data
  const tableBody = rows.map((item) => [
      item.token,
      privacy.hideName ? "******" : item.fullName, 
      item.gender,
      maskedMobile(item.mobileNumber, privacy.maskMobile),
      maskedAadhaar(item.aadharNumber, privacy.maskAadhaar), 
      item.familyCount,
      item.problems,
      item.timeOrHistory
  ]);

  const lastColHeader = type === "distribution" ? "Time" : "Ration History";
  const lastColWidth = type === "distribution" ? 20 : 38;

  autoTable(doc, {
      startY: 68,
      head: [['Token', 'Beneficiary Name', 'Sex', 'Mobile', 'Aadhar Card', 'Members', 'Problems/Notes', lastColHeader]],
      body: tableBody,
      theme: 'grid',
      headStyles: { fillColor: [22, 163, 74], textColor: 255, fontStyle: 'bold', halign: 'center', fontSize: 10 },
      columnStyles: {
          0: { halign: 'center', cellWidth: 15, fontStyle: 'bold' },
          1: { cellWidth: 45 }, 
          2: { halign: 'center', cellWidth: 12 }, 
          3: { halign: 'center', cellWidth: 30 }, 
          4: { halign: 'center', cellWidth: 35 }, 
          5: { halign: 'center', cellWidth: 18 }, 
          6: { cellWidth: 'auto' }, 
          7: { halign: 'center', cellWidth: lastColWidth } 
      },
      alternateRowStyles: { fillColor: [240, 253, 244] },
      styles: { fontSize: 9, cellPadding: 3, overflow: 'linebreak' }, 
  });

  // Footer
  const pageCount = doc.getNumberOfPages();
  for(let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.text(`Page ${i} of ${pageCount}`, 283, 200, { align: 'right' });
  }

  doc.save(`Baitulmal_${type}_${new Date().toISOString().split('T')[0]}.pdf`);
}
