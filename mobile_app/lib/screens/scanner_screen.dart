import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:mobile_scanner/mobile_scanner.dart';
import '../services/api_service.dart';

class ScannerScreen extends StatefulWidget {
  const ScannerScreen({super.key});

  @override
  State<ScannerScreen> createState() => _ScannerScreenState();
}

class _ScannerScreenState extends State<ScannerScreen> {
  bool _isProcessing = false;
  final TextEditingController _manualController = TextEditingController();
  MobileScannerController cameraController = MobileScannerController();

  @override
  void dispose() {
    cameraController.dispose();
    _manualController.dispose();
    super.dispose();
  }

  Future<void> _processEntry(String qrData) async {
    if (_isProcessing) return;

    setState(() {
      _isProcessing = true;
    });

    try {
      final result = await ApiService.scanEntry(qrData);

      if (mounted) {
        _showSuccessDialog(result);
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Scan Failed: $e')),
        );
      }
    } finally {
      if (mounted) {
        setState(() {
          _isProcessing = false;
        });
      }
    }
  }

  void _showSuccessDialog(Map<String, dynamic> result) {
    final isExit = result['type'] == 'EXIT';
    final title = isExit ? 'Exit Allowed' : 'Entry Allowed';
    final icon = isExit ? Icons.logout : Icons.login;
    final color = isExit ? Colors.orange : Colors.green;

    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(icon, color: color, size: 64),
            const SizedBox(height: 16),
            Text(
              title,
              style: GoogleFonts.poppins(
                fontSize: 20,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 8),
            if (!isExit) ...[
              Text(
                'Slot: ${result['slot']}',
                style: GoogleFonts.poppins(fontSize: 18, color: Colors.blue),
              ),
              Text(
                'Vehicle: ${result['vehicleNumber']}',
                style: GoogleFonts.poppins(color: Colors.grey),
              ),
            ] else ...[
              Text(
                'Duration: ${result['duration']}',
                style: GoogleFonts.poppins(fontSize: 18, color: Colors.black),
              ),
              Text(
                'Paid: ₹${result['amountPaid']}',
                style: GoogleFonts.poppins(color: Colors.green, fontWeight: FontWeight.bold),
              ),
            ],
          ],
        ),
        actions: [
          TextButton(
            onPressed: () {
              Navigator.of(context).pop(); // Close Dialog
              Navigator.of(context).pop(); // Close Scanner
            },
            child: Text('Done', style: GoogleFonts.poppins()),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text('Scan Entry', style: GoogleFonts.poppins(color: Colors.black)),
        backgroundColor: Colors.white,
        elevation: 0,
        iconTheme: const IconThemeData(color: Colors.black),
      ),
      body: Column(
        children: [
          // Scanner Area
          Expanded(
            flex: 2,
            child: Container(
              color: Colors.black,
              child: MobileScanner(
                controller: cameraController,
                onDetect: (capture) {
                  final List<Barcode> barcodes = capture.barcodes;
                  for (final barcode in barcodes) {
                    if (barcode.rawValue != null) {
                      _processEntry(barcode.rawValue!);
                      break; // Process first code
                    }
                  }
                },
              ),
            ),
          ),
          // Manual Entry Area
          Expanded(
            flex: 1,
            child: Container(
              padding: const EdgeInsets.all(24),
              color: Colors.white,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Text(
                    'Or enter Booking ID manually:',
                    style: GoogleFonts.poppins(color: Colors.grey[600]),
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: _manualController,
                    decoration: InputDecoration(
                      hintText: 'e.g. BK-12345',
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(12),
                      ),
                      suffixIcon: IconButton(
                        icon: const Icon(Icons.arrow_forward),
                        onPressed: () => _processEntry(_manualController.text),
                      ),
                    ),
                  ),
                  const SizedBox(height: 16),
                  if (_isProcessing)
                    const Center(child: CircularProgressIndicator())
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
