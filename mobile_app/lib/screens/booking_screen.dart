import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../services/api_service.dart';
import 'payment_screen.dart';

class BookingScreen extends StatefulWidget {
  final dynamic parking;

  const BookingScreen({super.key, required this.parking});

  @override
  State<BookingScreen> createState() => _BookingScreenState();
}

class _BookingScreenState extends State<BookingScreen> with SingleTickerProviderStateMixin {
  // Mock Data: Slots 2, 5, 8 are booked
  final List<int> _bookedSlots = [2, 5, 8, 10, 11, 12, 15]; // More booked for "Full" effect
  String _vehicleType = 'car';
  int? _dynamicPrice;
  bool _isPeak = false;

  late final AnimationController _shakeController;
  late final Animation<double> _shakeAnimation;
  bool _isZoomed = false;
  int? _selectedSlot;

  @override
  void initState() {
    super.initState();
    _shakeController = AnimationController(
      duration: const Duration(milliseconds: 500),
      vsync: this,
    );
    _shakeAnimation = Tween<double>(begin: 0, end: 10)
        .chain(CurveTween(curve: Curves.elasticIn))
        .animate(_shakeController);

    // Zoom In Animation on Load
    WidgetsBinding.instance.addPostFrameCallback((_) {
      setState(() {
        _isZoomed = true;
      });
    });
    _fetchPrice();
  }

  Future<void> _fetchPrice() async {
    try {
      final result = await ApiService.checkPrice(widget.parking['_id'], _vehicleType);
      setState(() {
        _dynamicPrice = result['finalPrice'];
        _isPeak = result['isPeak'];
      });
    } catch (e) {
      print('Error fetching price: $e');
    }
  }

  @override
  void dispose() {
    _shakeController.dispose();
    super.dispose();
  }

  void _handleSlotTap(int index) {
    if (_bookedSlots.contains(index)) {
      _shakeController.forward(from: 0);
    } else {
      setState(() {
        if (_selectedSlot == index) {
          _selectedSlot = null;
        } else {
          _selectedSlot = index;
        }
      });
    }
  }

  String _getSlotName(int index) {
    final row = String.fromCharCode(65 + (index ~/ 4)); // A, B, C...
    final col = (index % 4) + 1;
    return '$row-$col';
  }

  int _getPrice() {
    if (_dynamicPrice != null) return _dynamicPrice!;
    if (widget.parking['price'] != null) {
      return widget.parking['price'][_vehicleType] ?? 50;
    }
    return widget.parking['base_price'] ?? 50;
  }

  @override
  Widget build(BuildContext context) {
    final bool isFull = _bookedSlots.length > 15; // Mock logic for "Full"

    return Scaffold(
      backgroundColor: const Color(0xFFF5F7FA), // Light Background
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios, color: Color(0xFF1A202C)),
          onPressed: () => Navigator.pop(context),
        ),
        title: Text(
          widget.parking['name'],
          style: GoogleFonts.inter(color: const Color(0xFF1A202C), fontWeight: FontWeight.bold),
        ),
        centerTitle: true,
      ),
      body: Column(
        children: [
          // AI Analytics Card (Top)
          _buildAIAnalyticsCard(isFull),

          Expanded(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  _buildVehicleSelector(),
                  const SizedBox(height: 20),
                  _buildLegend(),
                  const SizedBox(height: 30),
                  _buildSlotGrid(),
                  const SizedBox(height: 30),
                  _buildBookForFriend(),
                ],
              ),
            ),
          ),
          _buildBottomBar(),
        ],
      ),
    );
  }

  Widget _buildAIAnalyticsCard(bool isFull) {
    return Container(
      margin: const EdgeInsets.all(20),
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(20),
        boxShadow: [
          BoxShadow(
            color: Colors.grey.withOpacity(0.1),
            blurRadius: 15,
            offset: const Offset(0, 5),
          ),
        ],
      ),
      child: Column(
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'AI Analytics',
                    style: GoogleFonts.inter(
                      color: const Color(0xFF3182CE),
                      fontSize: 14,
                      fontWeight: FontWeight.bold,
                      letterSpacing: 1.5,
                    ),
                  ),
                  const SizedBox(height: 5),
                  Text(
                    isFull ? 'Parking Full' : 'High Demand',
                    style: GoogleFonts.inter(
                      color: isFull ? Colors.redAccent : const Color(0xFF1A202C),
                      fontSize: 24,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ],
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                decoration: BoxDecoration(
                  color: const Color(0xFFEBF8FF),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Column(
                  children: [
                    Text(
                      'Current Rate',
                      style: GoogleFonts.inter(color: const Color(0xFF3182CE), fontSize: 10),
                    ),
                    Text(
                      '₹${_getPrice()}/hr',
                      style: GoogleFonts.inter(
                        color: const Color(0xFF1A202C),
                        fontSize: 18,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 20),
          // Clean AI Suggestion
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: Colors.amber.withOpacity(0.1),
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: Colors.amber.withOpacity(0.5)),
            ),
            child: Row(
              children: [
                const Icon(Icons.lightbulb_outline, color: Colors.amber),
                const SizedBox(width: 10),
                Expanded(
                  child: Text(
                    '5 Slots likely to open in 15 mins',
                    style: GoogleFonts.inter(
                      color: Colors.amber[800],
                      fontWeight: FontWeight.bold,
                      fontSize: 14,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildVehicleSelector() {
    return Row(
      children: [
        Expanded(child: _buildVehicleOption('Car', Icons.directions_car, 'car')),
        const SizedBox(width: 15),
        Expanded(child: _buildVehicleOption('Bike', Icons.two_wheeler, 'bike')),
      ],
    );
  }

  Widget _buildVehicleOption(String label, IconData icon, String type) {
    final isSelected = _vehicleType == type;
    return GestureDetector(
      onTap: () {
        setState(() => _vehicleType = type);
        _fetchPrice();
      },
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        padding: const EdgeInsets.symmetric(vertical: 15),
        decoration: BoxDecoration(
          color: isSelected ? const Color(0xFFEBF8FF) : Colors.white,
          borderRadius: BorderRadius.circular(15),
          border: Border.all(
            color: isSelected ? const Color(0xFF3182CE) : Colors.grey.withOpacity(0.2),
          ),
          boxShadow: [
             if(!isSelected)
             BoxShadow(
                color: Colors.grey.withOpacity(0.05),
                blurRadius: 5,
             )
          ]
        ),
        child: Column(
          children: [
            Icon(
              icon,
              color: isSelected ? const Color(0xFF3182CE) : Colors.grey,
              size: 28,
            ),
            const SizedBox(height: 5),
            Text(
              label,
              style: GoogleFonts.inter(
                color: isSelected ? const Color(0xFF3182CE) : Colors.grey,
                fontWeight: FontWeight.bold,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildLegend() {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceEvenly,
      children: [
        _buildLegendItem('Available', Colors.green, false),
        _buildLegendItem('Occupied', Colors.redAccent, true),
        _buildLegendItem('Selected', const Color(0xFF3182CE), false, isSelected: true),
      ],
    );
  }

  Widget _buildLegendItem(String label, Color color, bool isBooked, {bool isSelected = false}) {
    return Row(
      children: [
        Container(
          width: 16,
          height: 16,
          decoration: BoxDecoration(
            color: isSelected ? color : (isBooked ? color.withOpacity(0.1) : Colors.white),
            border: Border.all(color: color),
            borderRadius: BorderRadius.circular(4),
          ),
          child: isBooked
              ? Icon(Icons.close, size: 12, color: color)
              : (isSelected ? const Icon(Icons.check, size: 12, color: Colors.white) : null),
        ),
        const SizedBox(width: 8),
        Text(label, style: GoogleFonts.inter(color: Colors.grey[700], fontSize: 12)),
      ],
    );
  }

  Widget _buildSlotGrid() {
    return AnimatedScale(
      scale: _isZoomed ? 1.0 : 0.8,
      duration: const Duration(milliseconds: 500),
      curve: Curves.easeOutBack,
      child: GridView.builder(
        shrinkWrap: true,
        physics: const NeverScrollableScrollPhysics(),
        gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
          crossAxisCount: 4,
          childAspectRatio: 1.0,
          crossAxisSpacing: 15,
          mainAxisSpacing: 15,
        ),
        itemCount: 20,
        itemBuilder: (context, index) {
          final isBooked = _bookedSlots.contains(index);
          final isSelected = _selectedSlot == index;

          return GestureDetector(
            onTap: () => _handleSlotTap(index),
            child: AnimatedBuilder(
              animation: _shakeAnimation,
              builder: (context, child) {
                final offset = isBooked && _shakeController.isAnimating
                    ? _shakeAnimation.value * ((index % 2 == 0) ? 1 : -1)
                    : 0.0;
                return Transform.translate(
                  offset: Offset(offset, 0),
                  child: Container(
                    decoration: BoxDecoration(
                      color: isSelected
                          ? const Color(0xFF3182CE)
                          : (isBooked ? Colors.red[50] : Colors.white),
                      border: Border.all(
                        color: isSelected
                            ? const Color(0xFF3182CE)
                            : (isBooked ? Colors.red[200]! : Colors.green[200]!),
                        width: 1.5,
                      ),
                      borderRadius: BorderRadius.circular(12),
                      boxShadow: isSelected
                          ? [
                              BoxShadow(
                                color: const Color(0xFF3182CE).withOpacity(0.3),
                                blurRadius: 10,
                                spreadRadius: 2,
                              )
                            ]
                          : [],
                    ),
                    child: Center(
                      child: isBooked
                          ? Icon(Icons.close, color: Colors.red[300], size: 20)
                          : isSelected
                              ? const Icon(Icons.check, color: Colors.white, size: 24)
                              : Text(
                                  'P${index + 1}',
                                  style: GoogleFonts.inter(
                                    color: Colors.green[700],
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                    ),
                  ),
                );
              },
            ),
          );
        },
      ),
    );
  }

  bool _bookForFriend = false;
  final TextEditingController _friendNameController = TextEditingController();

  Widget _buildBookForFriend() {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(15),
        boxShadow: [
          BoxShadow(
            color: Colors.grey.withOpacity(0.1),
            blurRadius: 10,
          ),
        ],
      ),
      child: Column(
        children: [
          SwitchListTile(
            title: Text(
              'Book for a Friend',
              style: GoogleFonts.inter(color: const Color(0xFF1A202C), fontWeight: FontWeight.bold),
            ),
            subtitle: Text(
              'Reserve a spot for someone else',
              style: GoogleFonts.inter(color: Colors.grey, fontSize: 12),
            ),
            value: _bookForFriend,
            onChanged: (value) => setState(() => _bookForFriend = value),
            activeColor: const Color(0xFF3182CE),
            contentPadding: EdgeInsets.zero,
          ),
          if (_bookForFriend)
            Padding(
              padding: const EdgeInsets.only(top: 10),
              child: TextField(
                controller: _friendNameController,
                style: GoogleFonts.inter(color: Colors.black),
                decoration: InputDecoration(
                  hintText: "Enter Friend's Name",
                  hintStyle: GoogleFonts.inter(color: Colors.grey),
                  filled: true,
                  fillColor: Colors.grey[100],
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(10),
                    borderSide: BorderSide.none,
                  ),
                  prefixIcon: const Icon(Icons.person_add, color: Color(0xFF3182CE)),
                ),
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildBottomBar() {
    final price = _getPrice();
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: const BorderRadius.vertical(top: Radius.circular(30)),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.05),
            blurRadius: 20,
            offset: const Offset(0, -5),
          ),
        ],
      ),
      child: SafeArea(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'Total Amount',
                  style: GoogleFonts.inter(color: Colors.grey[600], fontSize: 16),
                ),
                Text(
                  '₹$price',
                  style: GoogleFonts.inter(
                    color: const Color(0xFF1A202C),
                    fontSize: 24,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 20),
            SizedBox(
              width: double.infinity,
              height: 55,
              child: ElevatedButton(
                onPressed: _selectedSlot != null
                    ? () {
                        Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (context) => PaymentScreen(
                              parking: widget.parking,
                              slotName: _getSlotName(_selectedSlot!),
                              price: price,
                              vehicleType: _vehicleType,
                              bookingFor: _bookForFriend ? _friendNameController.text : null,
                            ),
                          ),
                        );
                      }
                    : null,
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFF3182CE),
                  foregroundColor: Colors.white,
                  disabledBackgroundColor: Colors.grey[300],
                  padding: EdgeInsets.zero,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(15),
                  ),
                  elevation: 0,
                ),
                child: Container(
                  alignment: Alignment.center,
                  child: Text(
                    'Book Now',
                    style: GoogleFonts.inter(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
