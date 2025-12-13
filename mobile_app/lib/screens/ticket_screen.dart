import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:qr_flutter/qr_flutter.dart';
import 'package:intl/intl.dart';
import 'dart:convert';
import 'package:share_plus/share_plus.dart';

class TicketScreen extends StatelessWidget {
  final Map<String, dynamic> bookingDetails;

  const TicketScreen({super.key, required this.bookingDetails});

  @override
  Widget build(BuildContext context) {
    // Construct QR Payload (Secure Token)
    // "valid_from": "2025-10-24T16:00:00Z"
    // "valid_until": "2025-10-24T18:00:00Z"
    final qrPayload = {
      "booking_id": bookingDetails['bookingId'] ?? 'UNKNOWN',
      "user_name": bookingDetails['bookingFor'] ?? 'User', // Needs to be passed or fetched
      "vehicle_no": bookingDetails['vehicleNumber'] ?? 'UNKNOWN',
      "valid_from": bookingDetails['startTime'] ?? DateTime.now().toIso8601String(),
      "valid_until": bookingDetails['endTime'] ?? DateTime.now().add(const Duration(hours: 2)).toIso8601String(),
      "payment_status": "PAID"
    };

    final qrData = json.encode(qrPayload);

    return Scaffold(
      backgroundColor: const Color(0xFFF5F7FA),
      appBar: AppBar(
        title: Text('Parking Ticket', style: GoogleFonts.inter(color: Colors.black, fontWeight: FontWeight.bold)),
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.close, color: Colors.black),
          onPressed: () => Navigator.popUntil(context, (route) => route.isFirst),
        ),
        centerTitle: true,
        actions: [
            IconButton(
                icon: const Icon(Icons.share, color: Colors.black),
                onPressed: () {
                    Share.share('Here is my Parking Ticket for ${qrPayload["vehicle_no"]}. \nToken: $qrData');
                },
            )
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          children: [
            Container(
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(20),
                boxShadow: [BoxShadow(color: Colors.black.withOpacity(0.05), blurRadius: 20, offset: const Offset(0, 10))],
              ),
              child: Column(
                children: [
                  Text(
                    'Access Token',
                    style: GoogleFonts.inter(color: Colors.grey[600], fontSize: 14, letterSpacing: 1.2),
                  ),
                  const SizedBox(height: 20),
                  QrImageView(
                    data: qrData,
                    version: QrVersions.auto,
                    size: 250.0,
                    backgroundColor: Colors.white,
                  ),
                  const SizedBox(height: 20),
                  Text(
                    'Scan at Entry/Exit',
                    style: GoogleFonts.inter(color: Colors.grey[400], fontSize: 12),
                  ),
                  const Divider(height: 40),
                  _buildDetailRow('Booking ID', qrPayload['booking_id'].toString().substring(0, 8).toUpperCase()),
                  const SizedBox(height: 15),
                  _buildDetailRow('Vehicle', qrPayload['vehicle_no']),
                  const SizedBox(height: 15),
                  _buildDetailRow('Date', DateFormat('dd MMM yyyy').format(DateTime.parse(qrPayload['valid_from']))),
                  const SizedBox(height: 15),
                  _buildDetailRow('Time', '${DateFormat('hh:mm a').format(DateTime.parse(qrPayload['valid_from']))} - ${DateFormat('hh:mm a').format(DateTime.parse(qrPayload['valid_until']))}'),
                ],
              ),
            ),
             const SizedBox(height: 30),
             SizedBox(
                 width: double.infinity,
                 height: 55,
                 child: ElevatedButton.icon(
                     icon: const Icon(Icons.home),
                     label: const Text('Back to Home'),
                     style: ElevatedButton.styleFrom(
                         backgroundColor: const Color(0xFF3182CE),
                         foregroundColor: Colors.white,
                         shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(15))
                     ),
                     onPressed: () => Navigator.popUntil(context, (route) => route.isFirst),
                 ),
             )
          ],
        ),
      ),
    );
  }

  Widget _buildDetailRow(String label, String value) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(label, style: GoogleFonts.inter(color: Colors.grey[600], fontSize: 15)),
        Text(value, style: GoogleFonts.inter(color: Colors.black, fontWeight: FontWeight.bold, fontSize: 16)),
      ],
    );
  }
}
