import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:razorpay_flutter/razorpay_flutter.dart';
import '../services/auth_service.dart';
import '../services/api_service.dart';
import 'ticket_screen.dart';

class PaymentScreen extends StatefulWidget {
  final dynamic parking;
  final String slotName;
  final int price;
  final String vehicleType;
  final String? bookingFor;
  final String? guestVehicle;
  final DateTime? startTime;
  final DateTime? endTime;

  const PaymentScreen({
    super.key,
    required this.parking,
    required this.slotName,
    required this.price,
    required this.vehicleType,
    this.bookingFor,
    this.guestVehicle,
    this.startTime,
    this.endTime,
  });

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
    if (widget.guestVehicle != null && widget.guestVehicle!.isNotEmpty) {
      _vehicleController.text = widget.guestVehicle!;
    }
    _razorpay = Razorpay();
    _razorpay.on(Razorpay.EVENT_PAYMENT_SUCCESS, _handlePaymentSuccess);
    _razorpay.on(Razorpay.EVENT_PAYMENT_ERROR, _handlePaymentError);
    _razorpay.on(Razorpay.EVENT_EXTERNAL_WALLET, _handleExternalWallet);
  }
// ...
  Future<void> _startPaymentFlow() async {
    print('Starting Payment Flow...');
    setState(() {
      _isProcessing = true;
    });

    try {
      // 1. Fetch Real User ID
      final userId = await AuthService.getUserId();
      if (userId == null) {
          _showError('User not logged in');
           setState(() => _isProcessing = false);
          return;
      }

      // 2. Initiate Booking
      print('Initiating Booking API Call...');
      final initResult = await ApiService.initiateBooking(
        userId, 
        widget.parking['_id'] ?? 'mock_parking_id',
        _vehicleController.text,
        widget.vehicleType,
        bookingFor: widget.bookingFor,
        startTime: widget.startTime?.toIso8601String(),
        endTime: widget.endTime?.toIso8601String(),
      );
      print('Booking Initiated: $initResult');

      _currentBookingId = initResult['bookingId'];

      // 3. BYPASS RAZORPAY (Dev Mode)
      print('DEV MODE: Bypassing Razorpay. Proceeding directly to Ticket.');
      
      // Mock Success Response
      final mockResponse = PaymentSuccessResponse(
          'pay_bypass_${DateTime.now().millisecondsSinceEpoch}',
          initResult['orderId'], 
          'mock_signature_bypass',
          null
      );
      
      _handlePaymentSuccess(mockResponse);

      /*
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
      */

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
      backgroundColor: const Color(0xFFF5F7FA), // Light Background
      appBar: AppBar(
        title: Text('Checkout', style: GoogleFonts.inter(color: const Color(0xFF1A202C), fontWeight: FontWeight.bold)),
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios, color: Color(0xFF1A202C)),
          onPressed: () => Navigator.pop(context),
        ),
        centerTitle: true,
      ),
      body: Padding(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Booking Summary',
              style: GoogleFonts.inter(
                fontSize: 20,
                color: const Color(0xFF1A202C),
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
                    color: Colors.grey.withOpacity(0.1),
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
                  backgroundColor: const Color(0xFF3182CE), // Primary Blue
                  foregroundColor: Colors.white,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(15),
                  ),
                  elevation: 0,
                ),
                child: _isProcessing
                    ? const CircularProgressIndicator(color: Colors.white)
                    : Text(
                        'Pay Now',
                        style: GoogleFonts.inter(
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
          style: GoogleFonts.inter(
            color: Colors.grey[600],
            fontSize: 16,
          ),
        ),
        Text(
          value,
          style: GoogleFonts.inter(
            color: const Color(0xFF1A202C),
            fontSize: 16,
            fontWeight: isBold ? FontWeight.bold : FontWeight.normal,
          ),
        ),
      ],
    );
  }
}
