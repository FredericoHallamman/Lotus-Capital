/**
 * Converts an array of objects to a CSV string and triggers a download.
 * @param filename The name of the file to be downloaded.
 * @param rows An array of objects to be converted to CSV.
 */
export const exportToCsv = (filename: string, rows: object[]) => {
  if (!rows || rows.length === 0) {
    alert("Não há dados para exportar.");
    return;
  }

  const separator = ',';
  const keys = Object.keys(rows[0]);
  
  const csvContent =
    keys.join(separator) +
    '\n' +
    rows.map(row => {
      return keys.map(k => {
        // FIX: Explicitly type `cell` as `any` to allow the `instanceof` check, as the operator cannot be used on primitive types which `cell` could be.
        let cell: any = row[k as keyof typeof row] === null || row[k as keyof typeof row] === undefined ? '' : row[k as keyof typeof row];
        cell = cell instanceof Date 
          ? cell.toLocaleString()
          : cell.toString().replace(/"/g, '""');
        if (cell.search(/("|,|\n)/g) >= 0) {
          cell = `"${cell}"`;
        }
        return cell;
      }).join(separator);
    }).join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  
  const link = document.createElement("a");
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
};