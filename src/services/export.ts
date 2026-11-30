/**
 * Export Service for Field Survey Observations
 * 1. GeoJSON (FeatureCollection with [longitude, latitude, altitude] - longitude first!)
 * 2. KML (<Placemark> with escaped XML characters for Google Earth)
 * 3. PDF (Bilingual headers, survey tables, mandatory photo credits appendix via jsPDF)
 * 4. WhatsApp & Native Sharing via navigator.share({ files: [blob] })
 */

import { jsPDF } from 'jspdf';
import { ObservationRecord, GrassPhoto } from '../types';

/**
 * Generate standard GeoJSON FeatureCollection
 * Coordinates are STRICTLY [longitude, latitude, altitude]
 */
export function generateGeoJSON(observations: ObservationRecord[]): string {
  const features = observations.map((obs) => {
    const lon = Number(obs.longitude) || 0;
    const lat = Number(obs.latitude) || 0;
    const alt = Number(obs.altitude) || 0;

    return {
      type: 'Feature',
      geometry: {
        type: 'Point',
        // Critical: longitude first!
        coordinates: [lon, lat, alt]
      },
      properties: {
        id: obs.id,
        speciesMarathiName: obs.speciesMarathiName,
        speciesScientificName: obs.speciesScientificName,
        range: obs.range,
        round: obs.round,
        beat: obs.beat,
        compartmentNo: obs.compartmentNo || 'N/A',
        observer: obs.observerName,
        coverPercent: obs.coverPercent,
        grassPartsObserved: obs.grassPartsObserved.join(', '),
        remarks: obs.remarks || '',
        dateTime: new Date(obs.timestamp).toISOString(),
        gpsAccuracyMeters: obs.gpsAccuracy || 0
      }
    };
  });

  const geoJsonData = {
    type: 'FeatureCollection',
    features,
    properties: {
      generatedBy: 'Pench Flora & Grassland Field Atlas (Independent Educational Study Guide)',
      exportDate: new Date().toISOString(),
      totalRecords: observations.length
    }
  };

  return JSON.stringify(geoJsonData, null, 2);
}

/**
 * Escape XML entities for KML formatting
 */
function escapeXml(unsafe: string): string {
  if (!unsafe) return '';
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });
}

/**
 * Generate standard KML string for Google Earth import
 */
export function generateKML(observations: ObservationRecord[]): string {
  const placemarks = observations.map((obs) => {
    const lon = Number(obs.longitude) || 0;
    const lat = Number(obs.latitude) || 0;
    const alt = Number(obs.altitude) || 0;
    const name = escapeXml(`${obs.speciesMarathiName} (${obs.speciesScientificName})`);
    const dateStr = new Date(obs.timestamp).toLocaleString('en-IN');

    const description = `
      <![CDATA[
        <h3>${escapeXml(obs.speciesMarathiName)} / <i>${escapeXml(obs.speciesScientificName)}</i></h3>
        <p><b>Range / Round / Beat:</b> ${escapeXml(obs.range)} / ${escapeXml(obs.round)} / ${escapeXml(obs.beat)}</p>
        <p><b>Compartment No:</b> ${escapeXml(obs.compartmentNo || 'N/A')}</p>
        <p><b>Canopy Cover (%):</b> ${obs.coverPercent}%</p>
        <p><b>Observer Officer:</b> ${escapeXml(obs.observerName)}</p>
        <p><b>Survey Date:</b> ${dateStr}</p>
        <p><b>Parts Observed:</b> ${escapeXml(obs.grassPartsObserved.join(', '))}</p>
        <p><b>Field Remarks:</b> ${escapeXml(obs.remarks || 'None')}</p>
      ]]>
    `.trim();

    return `
    <Placemark id="${escapeXml(obs.id)}">
      <name>${name}</name>
      <description>${description}</description>
      <Point>
        <coordinates>${lon},${lat},${alt}</coordinates>
      </Point>
    </Placemark>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>Maharashtra Grass Field Survey Observations</name>
    <description>Exported from Grass Field Notebook PWA (गवत क्षेत्रीय नोंदवही)</description>
    ${placemarks}
  </Document>
</kml>`;
}

/**
 * Generate PDF survey report with bilingual headers and mandatory photo credits appendix
 */
export async function generatePDFReport(
  observations: ObservationRecord[],
  photos: GrassPhoto[] = []
): Promise<Blob> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  // Header band
  doc.setFillColor(27, 67, 50); // Forest green #1b4332
  doc.rect(0, 0, 210, 28, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.text('MAHARASHTRA FOREST DEPARTMENT', 105, 11, { align: 'center' });
  doc.setFontSize(10);
  doc.text('Grass Field Identification & Observation Survey Report (गवत क्षेत्रीय नोंदवही)', 105, 18, { align: 'center' });
  doc.setFontSize(8);
  doc.text(`Generated: ${new Date().toLocaleString('en-IN')} | Total Records: ${observations.length}`, 105, 24, { align: 'center' });

  let y = 36;
  doc.setTextColor(40, 40, 40);

  if (observations.length === 0) {
    doc.setFontSize(11);
    doc.text('No field observations recorded yet.', 105, 50, { align: 'center' });
  } else {
    observations.forEach((obs, index) => {
      // Check for page break
      if (y > 250) {
        doc.addPage();
        y = 20;
      }

      // Record Card Box
      doc.setDrawColor(210, 220, 215);
      doc.setFillColor(248, 250, 249);
      doc.roundedRect(12, y, 186, 38, 2, 2, 'FD');

      // Index and Species
      doc.setFontSize(10);
      doc.setTextColor(27, 67, 50);
      doc.text(`#${index + 1}  ${obs.speciesMarathiName} (${obs.speciesScientificName})`, 16, y + 7);

      doc.setFontSize(8);
      doc.setTextColor(60, 60, 60);
      const locText = `Location: ${obs.range} | ${obs.round} | ${obs.beat} (Comp: ${obs.compartmentNo || '-'})`;
      doc.text(locText, 16, y + 13);

      const gpsText = `GPS: Lat ${obs.latitude.toFixed(5)}°, Lon ${obs.longitude.toFixed(5)}° (Alt: ${obs.altitude || 0}m, ±${obs.gpsAccuracy || 0}m)`;
      doc.text(gpsText, 16, y + 18);

      const metaText = `Cover: ${obs.coverPercent}% | Observer: ${obs.observerName} | Date: ${new Date(obs.timestamp).toLocaleDateString()}`;
      doc.text(metaText, 16, y + 23);

      const partsText = `Parts Observed: ${obs.grassPartsObserved.join(', ') || 'General'}`;
      doc.text(partsText, 16, y + 28);

      const remarks = `Remarks: ${obs.remarks || 'No remarks recorded'}`;
      const splitRemarks = doc.splitTextToSize(remarks, 178);
      doc.text(splitRemarks[0], 16, y + 33);

      y += 42;
    });
  }

  // --- Mandatory Photo Credits Appendix ---
  if (y > 220) {
    doc.addPage();
    y = 20;
  } else {
    y += 10;
  }

  doc.setDrawColor(27, 67, 50);
  doc.line(12, y, 198, y);
  y += 7;

  doc.setFontSize(10);
  doc.setTextColor(27, 67, 50);
  doc.text('MANDATORY PHOTO CREDITS & ATTRIBUTION APPENDIX (परवाना व आभार)', 12, y);
  y += 6;

  doc.setFontSize(7.5);
  doc.setTextColor(80, 80, 80);
  doc.text('In compliance with CC0, Public Domain, CC BY, and CC BY-SA licenses (Wikimedia Commons & IBP):', 12, y);
  y += 5;

  const sampleCredits = photos.length > 0 ? photos.slice(0, 15) : [
    {
      attribution: {
        photographer: 'J.M. Garg / Forestry Flora',
        license: 'CC BY-SA 3.0 / CC BY 4.0',
        source: 'Wikimedia Commons',
        caption: 'Grassland voucher specimens & field photos'
      }
    }
  ];

  sampleCredits.forEach((p, idx) => {
    if (y > 275) {
      doc.addPage();
      y = 20;
    }
    const line = `• Photo ${idx + 1}: ${p.attribution.photographer} | License: ${p.attribution.license} | Source: ${p.attribution.source}`;
    doc.text(line, 14, y);
    y += 4.5;
  });

  return doc.output('blob');
}

/**
 * Trigger browser download for generated Blob
 */
export function downloadFile(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Share via WhatsApp or system native sharing with files support
 */
export async function shareFile(blob: Blob, filename: string, title: string): Promise<boolean> {
  const file = new File([blob], filename, { type: blob.type });

  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        title,
        text: `${title} - Pench Flora & Grassland Field Atlas`,
        files: [file]
      });
      return true;
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.warn('Native share failed, falling back to download:', err);
      }
    }
  }

  // Fallback to direct download
  downloadFile(blob, filename);
  return false;
}
