// Declare global variables loaded from CDN scripts for TypeScript
declare var jspdf: any;
declare var html2canvas: any;

/**
 * Exports the content of a given HTML element to a PDF file.
 * @param elementId The ID of the HTML element to export.
 * @param filename The desired name for the output PDF file.
 */
export const exportToPdf = async (elementId: string, filename: string): Promise<void> => {
  // Ensure the libraries are loaded
  if (typeof html2canvas === 'undefined' || typeof jspdf === 'undefined') {
    console.error("jsPDF or html2canvas not loaded. Make sure the script tags are in index.html.");
    alert("Erro: As bibliotecas para gerar PDF não foram carregadas.");
    return;
  }
  
  const { jsPDF } = jspdf;
  const reportElement = document.getElementById(elementId);

  if (!reportElement) {
    console.error(`Element with id "${elementId}" not found for PDF export.`);
    alert('Não foi possível encontrar o conteúdo do relatório para exportar.');
    return;
  }

  try {
    const canvas = await html2canvas(reportElement, {
        scale: 2, // Higher scale for better resolution
        useCORS: true,
        backgroundColor: window.getComputedStyle(document.body).backgroundColor, // Match the background
    });
    
    const imgData = canvas.toDataURL('image/png');
    
    // A4 page dimensions in mm [width, height]
    const pageDimensions = {
        width: 210,
        height: 297,
    };
    const margin = 10; // 10mm margin on each side

    const pdf = new jsPDF({
      orientation: 'p',
      unit: 'mm',
      format: 'a4'
    });

    const canvasAspectRatio = canvas.width / canvas.height;
    const availableWidth = pageDimensions.width - (margin * 2);
    const availableHeight = pageDimensions.height - (margin * 2);

    let imgWidth = availableWidth;
    let imgHeight = imgWidth / canvasAspectRatio;

    // If the image is too tall, scale it down to fit the page height
    if (imgHeight > availableHeight) {
        imgHeight = availableHeight;
        imgWidth = imgHeight * canvasAspectRatio;
    }
    
    // Center the image on the page
    const x = (pageDimensions.width - imgWidth) / 2;
    const y = margin;

    pdf.addImage(imgData, 'PNG', x, y, imgWidth, imgHeight);
    pdf.save(filename);

  } catch (error) {
    console.error("Error while exporting to PDF:", error);
    alert('Ocorreu um erro inesperado ao gerar o arquivo PDF. Verifique o console para mais detalhes.');
  }
};
