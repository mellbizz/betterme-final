import jsPDF from 'jspdf';
import { Room, CalculationSummary, ClientDetails } from '../types';
import { calculateRoomArea, calculateProjectTotal, formatArea } from './calculations';

export const exportToPDF = (rooms: Room[], clientDetails: ClientDetails) => {
  const pdf = new jsPDF();
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const primaryUnit = rooms[0]?.unit || 'ft';
  
  // Header
  pdf.setFontSize(18);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Wall Surface Area Calculation Report', pageWidth / 2, 20, { align: 'center' });
  
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  pdf.text(`Generated on: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`, pageWidth / 2, 28, { align: 'center' });
  
  let yPosition = 40;
  
  // Client Details Section
  if (clientDetails.name || clientDetails.projectName) {
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text('CLIENT INFORMATION', 20, yPosition);
    yPosition += 8;
    
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    
    if (clientDetails.projectName) {
      pdf.text(`Project: ${clientDetails.projectName}`, 20, yPosition);
      yPosition += 5;
    }
    if (clientDetails.name) {
      pdf.text(`Client: ${clientDetails.name}`, 20, yPosition);
      yPosition += 5;
    }
    if (clientDetails.address) {
      pdf.text(`Address: ${clientDetails.address}`, 20, yPosition);
      yPosition += 5;
    }
    if (clientDetails.phone) {
      pdf.text(`Phone: ${clientDetails.phone}`, 20, yPosition);
      yPosition += 5;
    }
    if (clientDetails.email) {
      pdf.text(`Email: ${clientDetails.email}`, 20, yPosition);
      yPosition += 5;
    }
    if (clientDetails.date) {
      pdf.text(`Date: ${new Date(clientDetails.date).toLocaleDateString()}`, 20, yPosition);
      yPosition += 5;
    }
    
    yPosition += 10;
  }
  
  // Project Summary Table
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text('PROJECT SUMMARY', 20, yPosition);
  yPosition += 10;
  
  // Summary table headers
  const summaryHeaders = ['Room Name', `Wall Area (sq ${primaryUnit})`, `Openings (sq ${primaryUnit})`, `Ceiling (sq ${primaryUnit})`, `Net Area (sq ${primaryUnit})`];
  const colWidths = [50, 30, 30, 30, 30];
  const startX = 20;
  
  // Draw summary table header
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'bold');
  pdf.setFillColor(240, 240, 240);
  pdf.rect(startX, yPosition, 170, 8, 'F');
  
  let currentX = startX;
  summaryHeaders.forEach((header, index) => {
    pdf.text(header, currentX + 2, yPosition + 5);
    currentX += colWidths[index];
  });
  yPosition += 8;
  
  // Draw summary table rows
  pdf.setFont('helvetica', 'normal');
  rooms.forEach((room, index) => {
    const summary = calculateRoomArea(room);
    
    // Alternate row colors
    if (index % 2 === 0) {
      pdf.setFillColor(250, 250, 250);
      pdf.rect(startX, yPosition, 170, 8, 'F');
    }
    
    currentX = startX;
    const rowData = [
      room.name,
      `${formatArea(summary.totalWallArea)}`,
      `${formatArea(summary.totalOpeningsArea)}`,
      `${formatArea(summary.ceilingArea)}`,
      `${formatArea(summary.netArea)}`
    ];
    
    rowData.forEach((data, colIndex) => {
      pdf.text(data, currentX + 2, yPosition + 5);
      currentX += colWidths[colIndex];
    });
    yPosition += 8;
  });
  
  // Total row
  const projectTotal = calculateProjectTotal(rooms);
  pdf.setFont('helvetica', 'bold');
  pdf.setFillColor(220, 240, 220);
  pdf.rect(startX, yPosition, 170, 8, 'F');
  
  currentX = startX;
  const totalRowData = ['TOTAL PROJECT', '', '', '', `${formatArea(projectTotal)}`];
  totalRowData.forEach((data, colIndex) => {
    pdf.text(data, currentX + 2, yPosition + 5);
    currentX += colWidths[colIndex];
  });
  yPosition += 20;
  
  // Detailed breakdown for each room
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text('DETAILED BREAKDOWN', 20, yPosition);
  yPosition += 15;
  
  rooms.forEach((room, roomIndex) => {
    // Check if we need a new page
    if (yPosition > pageHeight - 60) {
      pdf.addPage();
      yPosition = 20;
    }
    
    const summary = calculateRoomArea(room);
    
    // Room header
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.setFillColor(230, 240, 255);
    pdf.rect(20, yPosition, 170, 10, 'F');
    pdf.text(`${room.name}`, 22, yPosition + 6);
    yPosition += 15;
    
    // Walls table
    if (room.walls.length > 0) {
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'bold');
      pdf.text('WALLS', 25, yPosition);
      yPosition += 8;
      
      // Walls table header
      pdf.setFillColor(245, 245, 245);
      pdf.rect(25, yPosition, 140, 6, 'F');
      pdf.text('Wall #', 27, yPosition + 4);
      pdf.text(`Height (${room.unit})`, 50, yPosition + 4);
      pdf.text(`Width (${room.unit})`, 75, yPosition + 4);
      pdf.text('Qty', 95, yPosition + 4);
      pdf.text(`Area (sq ${room.unit})`, 115, yPosition + 4);
      yPosition += 6;
      
      // Walls data
      pdf.setFont('helvetica', 'normal');
      room.walls.forEach((wall, wallIndex) => {
        const area = wall.height * wall.width * (wall.quantity || 1);
        pdf.text(`Wall ${wallIndex + 1}`, 27, yPosition + 4);
        pdf.text(`${wall.height}`, 50, yPosition + 4);
        pdf.text(`${wall.width}`, 75, yPosition + 4);
        pdf.text(`${wall.quantity || 1}`, 95, yPosition + 4);
        pdf.text(`${formatArea(area)}`, 115, yPosition + 4);
        yPosition += 6;
      });
      
      // Walls subtotal
      pdf.setFont('helvetica', 'bold');
      pdf.setFillColor(240, 248, 255);
      pdf.rect(25, yPosition, 140, 6, 'F');
      pdf.text('Total Wall Area:', 85, yPosition + 4);
      pdf.text(`${formatArea(summary.totalWallArea)} sq ${room.unit}`, 115, yPosition + 4);
      yPosition += 10;
    }
    
    // Openings table
    if (room.openings.length > 0) {
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'bold');
      pdf.text('OPENINGS (DOORS & WINDOWS)', 25, yPosition);
      yPosition += 8;
      
      // Openings table header
      pdf.setFillColor(245, 245, 245);
      pdf.rect(25, yPosition, 140, 6, 'F');
      pdf.text('Type', 27, yPosition + 4);
      pdf.text(`Height (${room.unit})`, 55, yPosition + 4);
      pdf.text(`Width (${room.unit})`, 85, yPosition + 4);
      pdf.text(`Area (sq ${room.unit})`, 115, yPosition + 4);
      yPosition += 6;
      
      // Openings data
      pdf.setFont('helvetica', 'normal');
      room.openings.forEach((opening, openingIndex) => {
        const area = opening.height * opening.width;
        pdf.text(`${opening.type.charAt(0).toUpperCase() + opening.type.slice(1)} ${openingIndex + 1}`, 27, yPosition + 4);
        pdf.text(`${opening.height}`, 55, yPosition + 4);
        pdf.text(`${opening.width}`, 85, yPosition + 4);
        pdf.text(`${formatArea(area)}`, 115, yPosition + 4);
        yPosition += 6;
      });
      
      // Openings subtotal
      pdf.setFont('helvetica', 'bold');
      pdf.setFillColor(255, 248, 240);
      pdf.rect(25, yPosition, 140, 6, 'F');
      pdf.text('Total Openings Area:', 85, yPosition + 4);
      pdf.text(`${formatArea(summary.totalOpeningsArea)} sq ${room.unit}`, 115, yPosition + 4);
      yPosition += 10;
    }
    
    // Ceiling section
    if (room.ceiling?.includeCeiling && summary.ceilingArea > 0) {
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'bold');
      pdf.text('CEILING', 25, yPosition);
      yPosition += 8;
      
      // Ceiling table
      pdf.setFillColor(245, 245, 245);
      pdf.rect(25, yPosition, 140, 6, 'F');
      pdf.text(`Length (${room.unit})`, 27, yPosition + 4);
      pdf.text(`Width (${room.unit})`, 55, yPosition + 4);
      pdf.text(`Area (sq ${room.unit})`, 85, yPosition + 4);
      yPosition += 6;
      
      pdf.setFont('helvetica', 'normal');
      pdf.text(`${room.ceiling.length}`, 27, yPosition + 4);
      pdf.text(`${room.ceiling.width}`, 55, yPosition + 4);
      pdf.text(`${formatArea(summary.ceilingArea)}`, 85, yPosition + 4);
      yPosition += 10;
    }
    
    // Room calculation summary
    pdf.setFontSize(11);
    pdf.setFont('helvetica', 'bold');
    pdf.setFillColor(240, 255, 240);
    pdf.rect(25, yPosition, 140, 15, 'F');
    
    pdf.text('ROOM CALCULATION:', 27, yPosition + 5);
    pdf.text(`${formatArea(summary.totalWallArea)} - ${formatArea(summary.totalOpeningsArea)} + ${formatArea(summary.ceilingArea)} = ${formatArea(summary.netArea)} sq ${room.unit}`, 27, yPosition + 11);
    pdf.text(`(Wall Area - Openings + Ceiling = Net Area in sq ${room.unit})`, 27, yPosition + 17);
    yPosition += 25;
    
    // Add space between rooms
    if (roomIndex < rooms.length - 1) {
      yPosition += 10;
    }
  });
  
  // Footer
  pdf.setFontSize(8);
  pdf.setFont('helvetica', 'italic');
  pdf.text('Generated by Wall Surface Area Calculator - Professional tool for gypsum board and wallpaper contractors', pageWidth / 2, pageHeight - 10, { align: 'center' });
  
  pdf.save('wall-area-calculation-report.pdf');
};

export const exportToCSV = (rooms: Room[], clientDetails: ClientDetails) => {
  const primaryUnit = rooms[0]?.unit || 'ft';
  const headers = ['Room Name', `Wall Area (sq ${primaryUnit})`, `Openings Area (sq ${primaryUnit})`, `Ceiling Area (sq ${primaryUnit})`, `Net Area (sq ${primaryUnit})`];
  const rows = rooms.map(room => {
    const summary = calculateRoomArea(room);
    return [
      room.name,
      formatArea(summary.totalWallArea),
      formatArea(summary.totalOpeningsArea),
      formatArea(summary.ceilingArea),
      formatArea(summary.netArea)
    ];
  });
  
  const projectTotal = calculateProjectTotal(rooms);
  rows.push(['TOTAL PROJECT', '', '', '', formatArea(projectTotal)]);
  
  const csvContent = [headers, ...rows]
    .map(row => row.join(','))
    .join('\n');
  
  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'wall-area-calculation.csv';
  link.click();
  window.URL.revokeObjectURL(url);
};