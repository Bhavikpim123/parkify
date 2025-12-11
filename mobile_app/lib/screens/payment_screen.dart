import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:razorpay_flutter/razorpay_flutter.dart';
import '../services/api_service.dart';
import 'ticket_screen.dart';

class PaymentScreen extends StatefulWidget {
  final dynamic parking;
  final String slotName;
  final int price;
  final String vehicleType;

  const PaymentScreen({
    super.key,
    required this.parking,
    required this.slotName,
    required this.price,

    required this.vehicleType,
    this.bookingFor,
  });

  final String? bookingFor;

  @override
  State<PaymentScreen> createState() => _PaymentScreenState();
}

class _PaymentScreenState extends State<PaymentScreen> {
  bool _isProcessing = false;
  final TextEditingController _vehicleController = TextEditingController(text: 'MH-12-AB-1234');
  late Razorpay _razorpay;
  String? _currentBookingId;

  @override
  void initState() {
    super.initState();
    _razorpay = Razorpay();
    _razorpay.on(Razorpay.EVENT_PAYMENT_SUCCESS, _handlePaymentSuccess);
    _razorpay.on(Razorpay.EVENT_PAYMENT_ERROR, _handlePaymentError);
    _razorpay.on(Razorpay.EVENT_EXTERNAL_WALLET, _handleExternalWallet);
  }

  @override
  void dispose() {
    _razorpay.clear();
    super.dispose();
  }

  Future<void> _startPaymentFlow() async {
    print('Starting Payment Flow...');
    setState(() {
      _isProcessing = true;
    });

    try {
      // 1. Initiate Booking
      print('Initiating Booking API Call...');
      final initResult = await ApiService.initiateBooking(
        'user_123', // Mock User ID
        widget.parking['_id'] ?? 'mock_parking_id',
        _vehicleController.text,

        widget.vehicleType,
        bookingFor: widget.bookingFor,
      );
      print('Booking Initiated: $initResult');

      _currentBookingId = initResult['bookingId'];

      // 2. Open Razorpay
      var options = {
        'key': initResult['key'],
        'amount': initResult['amount'],
        'name': 'Parkify',
        'description': 'Parking at ${widget.parking['name']}',
        'order_id': initResult['orderId'],
        'prefill': {
          'contact': '9876543210',
          'email': 'test@parkify.com'
        },
        'external': {
          'wallets': ['paytm']
        }
      };

      print('Opening Razorpay with options: $options');
      _razorpay.open(options);

    } catch (e) {
      print('CRITICAL ERROR in Payment Flow: $e');
      _showError('Initialization Failed: $e');
      setState(() {
        _isProcessing = false;
      });
    }
  }

  void _handlePaymentSuccess(PaymentSuccessResponse response) async {
    print('Razorpay Success: ${response.paymentId}');
    try {
      // 3. Verify Payment
      print('Verifying Payment with Backend...');
      final verifyResult = await ApiService.verifyPayment(
        response.orderId!,
        response.paymentId!,
        response.signature!,
        _currentBookingId!,
      );
      print('Payment Verified: $verifyResult');

      if (mounted) {
        Navigator.pushReplacement(
          context,
          MaterialPageRoute(
            builder: (context) => TicketScreen(bookingDetails: verifyResult),
          ),
        );
      }
    } catch (e) {
      print('Verification Error: $e');
      _showError('Verification Failed: $e');
    } finally {
      if (mounted) {
        setState(() {
          _isProcessing = false;
        });
      }
    }
  }

  void _handlePaymentError(PaymentFailureResponse response) {
    print('Razorpay Error: ${response.code} - ${response.message}');
    _showError('Payment Failed: ${response.message}');
    setState(() {
      _isProcessing = false;
    });
  }

  void _handleExternalWallet(ExternalWalletResponse response) {
    print('Razorpay External Wallet: ${response.walletName}');
    _showError('External Wallet Selected: ${response.walletName}');
    setState(() {
      _isProcessing = false;
    });
  }

  void _showError(String message) {
    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(message)),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.grey[100],
      appBar: AppBar(
        title: Text('Checkout', style: GoogleFonts.poppins(color: Colors.black)),
        backgroundColor: Colors.white,
        elevation: 0,
        iconTheme: const IconThemeData(color: Colors.black),
      ),
      body: Padding(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Booking Summary',
              style: GoogleFonts.poppins(
                fontSize: 20,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 24),
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(16),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withOpacity(0.05),
                    blurRadius: 10,
                    offset: const Offset(0, 5),
                  ),
                ],
              ),
              child: Column(
                children: [
                  _buildSummaryRow('Parking', widget.parking['name']),
                  const Divider(height: 32),
                  _buildSummaryRow('Slot', widget.slotName),
                  const Divider(height: 32),
                  _buildSummaryRow('Vehicle', _vehicleController.text), // Editable in real app
                  const Divider(height: 32),
                  _buildSummaryRow('Total Amount', '₹${widget.price}', isBold: true),
                ],
              ),
            ),
            const Spacer(),
            SizedBox(
              width: double.infinity,
              height: 56,
              child: ElevatedButton(
                onPressed: _isProcessing ? null : _startPaymentFlow,
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFF003366),
                  foregroundColor: Colors.white,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                ),
                child: _isProcessing
                    ? const CircularProgressIndicator(color: Colors.white)
                    : Text(
                        'Pay Now',
                        style: GoogleFonts.poppins(
                          fontSize: 18,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSummaryRow(String label, String value, {bool isBold = false}) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(
          label,
          style: GoogleFonts.poppins(
            color: Colors.grey[600],
            fontSize: 16,
          ),
        ),
        Text(
          value,
          style: GoogleFonts.poppins(
            color: Colors.black,
            fontSize: 16,
            fontWeight: isBold ? FontWeight.bold : FontWeight.normal,
          ),
        ),
      ],
    );
  }
}
