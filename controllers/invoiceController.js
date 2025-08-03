import Booking from '../models/Booking.js';
import fs from 'fs';
import path from 'path';
import cloudinary from '../config/cloudinary.js';
import * as pdf from 'html-pdf-node';
import nodemailer from 'nodemailer';
import AWS from 'aws-sdk';

function renderInvoiceHTML(booking, packageDetails, addons, totals) {
  const perPersonRate = Number(String(packageDetails.offerPrice).replace(/,/g, '')) || 0;
  const totalPackageAmount = perPersonRate * booking.participants;
  const addonsTotal = addons && addons.length > 0 ? addons.reduce((sum, a) => sum + Number(a.total), 0) : 0;
  const subtotal = totalPackageAmount + addonsTotal;
  const gst = Math.round(subtotal * 0.05);
  const totalWithGst = subtotal + gst;
  const advancePaid = Math.round((Number(booking.advance) || 0) * 100) / 100;
  const balanceDue = Math.max(Math.round((totalWithGst - advancePaid) * 100) / 100, 0);
  const isFullyPaid = advancePaid >= totalWithGst - 0.01;
  return `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>TrippyIndia - Travel Invoice</title>
    <style>
    
      body {
        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        color: #111;
      }
      .invoice-container {
        width: 100%;
        max-width: 800px;
        margin: 32px auto;
        background: #fff;
        border-radius: 18px;
        box-shadow: 0 20px 40px rgba(0,0,0,0.08);
        overflow: hidden;
        display: flex;
        flex-direction: column;
        min-height: 1100px;
      }
      .invoice-header {
        background: #222;
        color: #fff;
        border-radius: 18px 18px 0 0;
        padding: 32px 32px 16px 32px;
        display: flex;
        align-items: center;
      }
      .invoice-header img { height: 60px; margin-right: 24px; }
      .invoice-meta { margin-left: auto; text-align: right; }
      .invoice-meta h2 { color: #FE5E00; margin: 0 0 8px 0; font-size: 2em; }
      .invoice-meta p { color: #fff; margin: 2px 0; font-size: 1em; }
      .section-break { height: 5px; background: #FE5E00; border: none; margin: 0; }
      .invoice-body {
        flex: 1 0 auto;
        padding: 24px;
      }
      .billing-info { display: flex; justify-content: space-between; margin-bottom: 30px; }
      .billing-section { width: 48%; }
      .billing-section h3 {
        color: #111;
        font-size: 1.1em;
        border-bottom: 2px solid #FE5E00;
        padding-bottom: 6px;
        margin-bottom: 10px;
        font-weight: bold;
        letter-spacing: 0.5px;
      }
      .billing-section p { margin: 6px 0; color: #222; }
      .items-table {
        table-layout: fixed;
        width: 100%;
        border-collapse: collapse;
        margin: 30px 0 0 0;
        border-radius: 10px;
        overflow: hidden;
      }
      .items-table thead { background: #FE5E00; color: #fff; }
      .items-table th, .items-table td {
        word-break: break-word;
        padding: 14px;
        text-align: left;
        border-bottom: 1px solid #eee;
        font-size: 1em;
      }
      .items-table th {
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        font-size: 0.95em;
        white-space: nowrap;
      }
      .items-table th.desc { width: 28%; }
      .items-table th.dur { width: 16%; }
      .items-table th.qty { width: 12%; }
      .items-table th.rate { width: 14%; }
      .items-table th.amt { width: 14%; }
      .items-table th.date { width: 16%; }
      .items-table tbody tr.package-item { background: #f8f8f8; }
      .items-table tbody tr.addon-item { background: #fff7ed; }
      .items-table .price { font-weight: 600; color: #111; }
      .totals-section {
        background: #f8f9fa;
        padding: 25px;
        border-radius: 10px;
        margin-top: 20px;
      }
      .totals-row {
        display: flex;
        justify-content: space-between;
        margin: 10px 0;
        padding: 8px 0;
        color: #111;
      }
      .totals-row.total {
        font-size: 1.3em;
        font-weight: 700;
        color: #FE5E00;
        border-top: 2px solid #FE5E00;
        padding-top: 15px;
        margin-top: 15px;
      }
      .totals-row span { color: #111; }
      .totals-row .price { color: #111; }
      .payment-terms {
        margin-top: 30px;
        padding: 20px;
        background: #f4f4f4;
        border-radius: 10px;
        border-left: 5px solid #FE5E00;
      }
      .payment-terms h3 { color: #111; margin-bottom: 10px; }
      .payment-terms ul { list-style: none; padding-left: 0; }
      .payment-terms li { margin: 8px 0; padding-left: 20px; position: relative; color: #222; }
      .payment-terms li::before { content: '✓'; position: absolute; left: 0; color: #27ae60; font-weight: bold; }
      .footer {
        flex-shrink: 0;
        background: #222;
        color: #fff;
        text-align: center;
        padding: 20px;
        font-size: 1em;
      }
      .contact-section {
        margin-top: 30px;
        padding: 24px;
        background: #fff;
        border-radius: 10px;
        border: 2px solid #FE5E00;
        color: #111;
      }
      .contact-section h3 { color: #FE5E00; margin-bottom: 10px; }
      .contact-section p { margin: 6px 0; }
      @media (max-width: 768px) {
        .invoice-header, .billing-info { flex-direction: column; text-align: center; }
        .invoice-meta { margin-left: 0; text-align: center; }
        .billing-section { width: 100%; }
      }
      @media print {
        html, body {
          width: 210mm;
          height: 297mm;
          margin: 0;
          padding: 0;
          overflow: hidden;
        }
        .invoice-container, .items-table, .totals-section, .billing-info, .invoice-header, .payment-terms, .contact-section, .footer {
          page-break-inside: avoid;
          break-inside: avoid;
        }
        * {
          box-sizing: border-box;
        }
      }
    </style>
  </head>
  <body>
    <div class="invoice-container">
      <!-- Header -->
      <div class="invoice-header">
        <img src="https://res.cloudinary.com/dwy4ywisc/image/upload/v1750328064/White_Horizontal_ittf5w.png" alt="Trippy India Logo" />
        <div class="invoice-meta">
          <h2>INVOICE</h2>
          <p><strong>Invoice #:</strong> ${booking.bookingId}</p>
          <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
          <p><strong>Due Date:</strong> - </p>
        </div>
      </div>
      <hr class="section-break" />
      <div class="invoice-body">
        <div class="billing-info">
          <div class="billing-section">
            <h3>Bill To:</h3>
            <p><strong>${booking.customer.name}</strong></p>
            <p>${booking.customer.location || ''}</p>
            <p>Phone: ${booking.customer.phone}</p>
            <p>Email: ${booking.customer.email}</p>
          </div>
          <div class="billing-section">
            <h3>From:</h3>
            <p><strong>Trippy India</strong></p>
            <p>Doon Divine Phase 3 Dhurankhas, near IT park, Doon IT Park, Kulhan, Dehradun, Uttarakhand 248001, India</p>
            <p>Phone: +91 9258951305</p>
            <p>Email: info@trippyindia.com</p>
          </div>
        </div>
        <table class="items-table">
          <thead>
            <tr>
              <th class="desc" style="width:28%;">Description</th>
              <th class="dur" style="width:16%;">Duration</th>
              <th class="qty" style="width:12%;">Quantity</th>
              <th class="rate" style="width:14%;">Rate</th>
              <th class="amt" style="width:14%;">Amount</th>
              <th class="date" style="width:16%;">Travel Date</th>
            </tr>
          </thead>
          <tbody>
            <tr class="package-item">
              <td><strong>${packageDetails.name}</strong></td>
              <td>${packageDetails.duration || '-'}</td>
              <td>${booking.participants}</td>
              <td class="price">₹${perPersonRate} per person</td>
              <td class="price">₹${totalPackageAmount}</td>
              <td>${new Date(booking.travelDate).toLocaleDateString()}</td>
            </tr>
            ${addons && addons.length > 0 ? addons.map(a => `
              <tr class="addon-item">
                <td><strong>${a.name}</strong></td>
                <td>-</td>
                <td>${a.quantity}</td>
                <td class="price">₹${a.price}</td>
                <td class="price">₹${a.total}</td>
                <td></td>
              </tr>
            `).join('') : `<tr><td colspan="6">No Addons</td></tr>`}
          </tbody>
        </table>
        <hr class="section-break" />
        <div class="totals-section">
          <div class="totals-row subtotal"><span>Subtotal:</span><span class="price">₹${subtotal}</span></div>
          <div class="totals-row"><span>GST (5%):</span><span class="price">₹${gst}</span></div>
          <div class="totals-row total"><span>Total Amount:</span><span>₹${totalWithGst}</span></div>
          ${isFullyPaid
            ? `<div class="totals-row"><span>Paid:</span><span class="price">₹${totalWithGst.toFixed(2)}</span></div><div class="totals-row"><span>Balance Due:</span><span class="price">₹0</span></div>`
            : `<div class="totals-row"><span>Advance Paid:</span><span class="price">₹${advancePaid.toFixed(2)}</span></div><div class="totals-row"><span>Balance Due:</span><span class="price">₹${balanceDue.toFixed(2)}</span></div>`
          }
        </div>
       
       
      </div>
      <div class="footer">
        <p>&copy; 2024 Scenic Gateways Adventure Pvt. Ltd. All rights reserved.</p>
      </div>
    </div>
  </body>
  </html>
  `;
}

/**
 * @desc Generate and get invoice for a booking
 * @route GET /api/invoices/:bookingId
 */
export const generateAndUploadInvoice = async (bookingId) => {
  const booking = await Booking.findOne({ bookingId }).populate('customer').populate('package');
  if (!booking) throw new Error('Booking not found');
  if (booking.status !== 'Confirmed' || booking.paymentStatus !== 'Paid') {
    throw new Error('Invoice can only be generated for confirmed and paid bookings');
  }

  const tempDir = path.join(process.cwd(), 'temp');
  if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

  const packageDetails = booking.package || { name: 'Custom Package', description: '', duration: '-' };
  const addons = booking.addons || [];
  const baseAmount = booking.amount;
  const gst = Math.round(baseAmount * 0.05);
  const totalWithGst = baseAmount + gst;
  const totals = { baseAmount, gst, totalWithGst };

  const html = renderInvoiceHTML(booking, packageDetails, addons, totals);
  const invoicePath = path.join(tempDir, `invoice-${bookingId}.pdf`);

  // Generate PDF from HTML using html-pdf-node
  let file = { content: html };
  let pdfBuffer = await pdf.generatePdf(file, {
    format: 'A4',
    printBackground: true,
    margin: { top: '10mm', bottom: '10mm', left: '10mm', right: '10mm' },
    scale: 0.9
  });
  fs.writeFileSync(invoicePath, pdfBuffer);

  // Upload to S3
  const s3 = new AWS.S3();
  const BUCKET_NAME = 'trippy-india-uploads';
  const s3Key = `invoices/invoice-${bookingId}.pdf`;
  const s3Result = await s3.upload({
    Bucket: BUCKET_NAME,
    Key: s3Key,
    Body: fs.createReadStream(invoicePath),
    ContentType: 'application/pdf',
  }).promise();
  booking.invoiceUrl = s3Result.Location;
  await booking.save();
  fs.unlinkSync(invoicePath);
  return s3Result.Location;
};

export const sendInvoiceEmail = async (bookingId, invoiceUrl) => {
  const booking = await Booking.findOne({ bookingId }).populate('customer package');
  if (!booking || !booking.customer?.email) {
    console.log('No valid customer email for:', bookingId);
    return;
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });

  const mailOptions = {
    
    from: `Trippy India <${process.env.SMTP_USER}>`,
    to: booking.customer.email,
    cc: process.env.ADMIN_EMAIL || undefined,
    subject: `Your Trippy India Booking Invoice (${booking.bookingId})`,
    html: `
    <div style="font-family: 'Segoe UI', sans-serif; max-width: 640px; margin: auto; padding: 32px; background: #ffffff; border-radius: 10px; box-shadow: 0 4px 20px rgba(0,0,0,0.1); color: #333;">
      <div style="text-align: center;">
        <img src="https://res.cloudinary.com/dayjs5sjj/image/upload/v1740217336/Trippy/mmbsqcsaumsyzwvszfrz.png" alt="Trippy India Logo" style="width: 160px; margin-bottom: 24px;" />
        <h2 style="color: #ff6600; margin: 0;">Thank you for booking with Trippy India!</h2>
      </div>
  
      <p style="margin-top: 24px;">Hi <strong>${booking.customer.name}</strong>,</p>
      <p>Your booking (<strong>${booking.bookingId}</strong>) has been <strong>confirmed</strong>. Please find your travel summary below:</p>
  
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 15px;">
        <tr><td style="padding: 8px; font-weight: 600;">Package</td><td style="padding: 8px;">${booking.package ? booking.package.name : 'Custom Package'}</td></tr>
        <tr style="background: #fafafa;"><td style="padding: 8px; font-weight: 600;">Travel Date</td><td style="padding: 8px;">${new Date(booking.travelDate).toLocaleDateString()}</td></tr>
        <tr><td style="padding: 8px; font-weight: 600;">Participants</td><td style="padding: 8px;">${booking.participants}</td></tr>
        <tr style="background: #fafafa;"><td style="padding: 8px; font-weight: 600;">Base Amount</td><td style="padding: 8px;">₹${booking.amount}</td></tr>
        <tr><td style="padding: 8px; font-weight: 600;">GST (5%)</td><td style="padding: 8px;">₹${Math.round(booking.amount * 0.05)}</td></tr>
        <tr style="background: #fafafa;"><td style="padding: 8px; font-weight: 600;">Total (Incl. GST)</td><td style="padding: 8px;">₹${Math.round(booking.amount * 1.05)}</td></tr>
        <tr><td style="padding: 8px; font-weight: 600;">Advance Paid</td><td style="padding: 8px;">₹${booking.advance}</td></tr>
        <tr style="background: #fafafa;"><td style="padding: 8px; font-weight: 600;">Balance Due</td><td style="padding: 8px;">₹${Math.round(booking.amount * 1.05) - booking.advance}</td></tr>
      </table>
  
      <h3 style="margin-top: 32px; color: #333;">Add-ons</h3>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 15px;">
        <tr style="background: #f0f0f0;">
          <th style="padding: 10px; text-align: left;">Name</th>
          <th style="padding: 10px; text-align: left;">Qty</th>
          <th style="padding: 10px; text-align: left;">Price</th>
          <th style="padding: 10px; text-align: left;">Total</th>
        </tr>
        ${booking.addons && booking.addons.length > 0 ? booking.addons.map(a => `
          <tr>
            <td style="padding: 10px;">${a.name}</td>
            <td style="padding: 10px;">${a.quantity}</td>
            <td style="padding: 10px;">₹${a.price}</td>
            <td style="padding: 10px;">₹${a.total}</td>
          </tr>`).join('') : `<tr><td colspan="4" style="padding: 10px;">No Add-ons Selected</td></tr>`}
      </table>
  
      <div style="text-align: center;">
        <a href="${invoiceUrl}" style="display: inline-block; background: #ff6600; color: white; text-decoration: none; padding: 12px 24px; font-weight: bold; border-radius: 6px; margin-top: 16px;">
          Download Invoice (PDF)
        </a>
      </div>
  
      <p style="font-size: 13px; margin-top: 40px; color: #888; text-align: center;">
        For any queries, contact us at 
        <a href="mailto:support@trippyindia.com" style="color: #ff6600;">support@trippyindia.com</a> 
        or call +91-9258951305 , +91-7999817080<br>
        Powered by <strong>Scenic Gateways Adventure Pvt. Ltd.</strong>
      </p>
    </div>
    `
  };
  
  try {
    console.log('Attempting to send invoice email to:', booking.customer.email);
    let info = await transporter.sendMail(mailOptions);
    console.log('Invoice email sent:', info);
  } catch (err) {
    console.error('Error sending invoice email:', err);
  }
};


export const generateInvoice = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const url = await generateAndUploadInvoice(bookingId);
    await sendInvoiceEmail(bookingId, url);
    res.json({
      success: true,
      message: 'Invoice generated and emailed successfully',
      data: { invoiceUrl: url, bookingId }
    });
  } catch (error) {
    console.error('Error generating invoice:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getInvoiceUrl = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const booking = await Booking.findOne({ bookingId });
    if (!booking || !booking.invoiceUrl) {
      return res.status(404).json({
        success: false,
        message: booking ? 'Invoice not generated yet' : 'Booking not found'
      });
    }
    res.json({
      success: true,
      data: { invoiceUrl: booking.invoiceUrl, bookingId: booking.bookingId }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving invoice URL',
      error: error.message
    });
  }
}; 
