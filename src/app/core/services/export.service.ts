import { SaleReceipt } from '../../api/sales-client';
import { cents, decimal } from '../../shared/utils/money';
import { Injectable } from '@angular/core';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export interface ExportPDFData {
    idSale: string;
    saleDate?: string;
    cliente: { name: string; documentType: string; documentNumber: string } | null;
    metodoPago: string;
    items: Array<{
        productName: string;
        lotCode: string;
        quantity: number;
        unitPrice: string | number;
        subtotal: string | number;
    }>;
    subtotal: string | number;
    descuento: string | number;
    igv: string | number;
    total: string | number;
}

export function printableReceipt(sale: SaleReceipt, documentType = 'Documento'): ExportPDFData {
    const hasDocument = !!sale.customerDocument && !['—', '-', 'N/A'].includes(sale.customerDocument);
    return {
        idSale: sale.saleNumber, saleDate: sale.saleDate,
        cliente: hasDocument ? { name: sale.customerName, documentType, documentNumber: sale.customerDocument } : null,
        metodoPago: sale.paymentMethod,
        items: sale.detalles.map(line => ({ productName: line.productName, lotCode: line.lotCode,
            quantity: Number(line.quantity), unitPrice: line.unitCost, subtotal: line.subtotal })),
        subtotal: sale.subtotal, descuento: sale.discount, igv: sale.igv, total: sale.total
    };
}

@Injectable({
    providedIn: 'root',
})
export class ExportService {

    generarPDFConPestana(data: ExportPDFData, pestanaAbierta: Window | null): void {
        try {
            const doc = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4'
            });

            const primaryColor: [number, number, number] = [23, 91, 73];
            const textColor: [number, number, number] = [55, 65, 81];

            doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(20);
            doc.text('VIRGEN DE COCHARCAS', 14, 20);

            doc.setFontSize(9);
            doc.setTextColor(107, 114, 128);
            doc.setFont('helvetica', 'normal');
            doc.text('Av. Tamburco - Abancay, Perú', 14, 25);
            doc.text('RUC: 20621160309', 14, 29);
            doc.text('Contacto: franco@bvc.com', 14, 33);

            doc.setDrawColor(243, 244, 246);
            doc.setFillColor(249, 250, 251);
            doc.roundedRect(120, 12, 76, 23, 3, 3, 'FD');

            doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(11);
            doc.text('COMPROBANTE INTERNO DE VENTA', 123, 18);

            doc.setTextColor(55, 65, 81);
            doc.setFontSize(10);
            doc.text(`N°: ${data.idSale}`, 123, 24);
            doc.setFont('helvetica', 'normal');
            doc.text(`Fecha: ${data.saleDate || new Date().toLocaleDateString('es-PE')}`, 123, 29);

            doc.setDrawColor(229, 231, 235);
            doc.line(14, 40, 196, 40);

            doc.setFont('helvetica', 'bold');
            doc.setFontSize(10);
            doc.setTextColor(textColor[0], textColor[1], textColor[2]);
            doc.text('DATOS DEL ADQUIRENTE', 14, 47);

            doc.setFont('helvetica', 'normal');
            doc.setFontSize(9);
            if (data.cliente) {
                doc.text(`Cliente: ${data.cliente.name}`, 14, 53);
                doc.text(`${data.cliente.documentType}: ${data.cliente.documentNumber}`, 14, 58);
            } else {
                doc.text('Cliente: PÚBLICO EN GENERAL', 14, 53);
                doc.text('Documento: S/D', 14, 58);
            }
            doc.text(`Método de pago: ${data.metodoPago}`, 120, 53);

            const headers = [['PRODUCTO', 'LOTE', 'CANT.', 'P. UNIT', 'SUBTOTAL']];
            const tableRows = data.items.map(item => [
                item.productName,
                item.lotCode,
                `${item.quantity} u.`,
                `S/ ${decimal(cents(item.unitPrice))}`,
                `S/ ${decimal(cents(item.subtotal))}`
            ]);

            autoTable(doc, {
                startY: 65,
                head: headers,
                body: tableRows,
                theme: 'grid',
                headStyles: {
                    fillColor: primaryColor,
                    textColor: [255, 255, 255],
                    fontSize: 9,
                    fontStyle: 'bold',
                    halign: 'left'
                },
                bodyStyles: {
                    fontSize: 8.5,
                    textColor: textColor
                },
                columnStyles: {
                    2: { halign: 'center' },
                    3: { halign: 'right' },
                    4: { halign: 'right' }
                },
                margin: { left: 14, right: 14 }
            });

            const lastAutoTable = (doc as any).lastAutoTable;
            const finalY = lastAutoTable && lastAutoTable.finalY ? lastAutoTable.finalY + 10 : 120;

            doc.setFont('helvetica', 'normal');
            doc.setFontSize(9);
            doc.setTextColor(107, 114, 128);

            doc.text('Subtotal:', 140, finalY);
            doc.text('Descuento:', 140, finalY + 5);
            doc.text('IGV (18%):', 140, finalY + 10);

            doc.setFont('helvetica', 'bold');
            doc.setTextColor(textColor[0], textColor[1], textColor[2]);
            doc.text('TOTAL:', 140, finalY + 16);

            doc.setFont('helvetica', 'normal');
            doc.text(`S/ ${decimal(cents(data.subtotal))}`, 195, finalY, { align: 'right' });
            doc.text(`S/ ${decimal(cents(data.descuento))}`, 195, finalY + 5, { align: 'right' });
            doc.text(`S/ ${decimal(cents(data.igv))}`, 195, finalY + 10, { align: 'right' });

            doc.setFont('helvetica', 'bold');
            doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
            doc.setFontSize(11);
            doc.text(`S/ ${decimal(cents(data.total))}`, 195, finalY + 16, { align: 'right' });

            doc.setFont('helvetica', 'italic');
            doc.setFontSize(8);
            doc.setTextColor(156, 163, 175);
            doc.text('Comprobante interno de la operación.', 14, finalY + 30);
            doc.text('Gracias por su preferencia.', 14, finalY + 34);

            const pdfBlob = doc.output('blob');
            const blobURL = URL.createObjectURL(pdfBlob);

            if (pestanaAbierta) {
                pestanaAbierta.location.href = blobURL;
            } else {
                window.open(blobURL, '_blank');
            }

        } catch (pdfError) {
            console.error('Error generando el PDF en el servicio:', pdfError);
            if (pestanaAbierta) pestanaAbierta.close();
        }
    }

}